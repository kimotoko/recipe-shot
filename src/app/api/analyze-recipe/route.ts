import OpenAI from "openai";
import { NextResponse } from "next/server";
import {
  parseVisionRecipeResponse,
  type VisionRecipeResponse,
} from "@/lib/recipe/visionParser";

export const runtime = "nodejs";
const DAILY_LIMIT = 3;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_COUNT = 3;
const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const rateLimitStore = new Map<string, { count: number; date: string }>();

const jsonError = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status });

const VISION_SYSTEM_PROMPT = [
  "あなたは、レシピ画像から買い物リスト作成に必要な情報だけを抽出するアシスタントです。",
  "目的は、ユーザーが買い物リストを作れるようにすることです。料理の説明や感想は不要です。",
  "抽出対象は次のみ: 料理名、元レシピ人数、材料一覧。",
  "JSONのみを返し、JSON以外の説明文は返さないでください。",
  "分からない項目は無理に推測せず null にしてください。",
  "材料以外の本文、手順、補足、宣伝文は ingredients に含めないでください。",
  "画像が複数ある場合は同じ1つのレシピとして扱ってください。",
  "「少々」「適量」「お好みで」「適宜」などは scalable=false を優先してください。",
  "同じ材料が重複していても、この段階で無理に合算しなくて構いません。",
].join("\n");

const VISION_MULTI_IMAGE_NOTE = [
  "補足: 画像が複数ある場合、それらは同じ1つのレシピの続きです。",
  "全画像を見て、1つのレシピとして材料一覧をまとめてください。",
].join("\n");

const VISION_USER_PROMPT = [
  "この画像はレシピです。買い物リスト作成に必要な情報を抽出してください。",
  "以下のJSON形式に従って返してください。",
  "{",
  '  "title": string | null,',
  '  "originalServings": string | number | null,',
  '  "ingredients": [',
  "    {",
  '      "name": string | null,',
  '      "originalAmountText": string | null,',
  '      "amountValue": string | number | null,',
  '      "unit": string | null,',
  '      "scalable": boolean | null,',
  '      "note": string | null',
  "    }",
  "  ]",
  "}",
  "抽出ルール:",
  "- title: 料理名",
  '- originalServings: 「2人分」「4 servings」など。文字列でも数値でもよい',
  "- ingredients: 材料一覧のみ",
  "- name: 材料名",
  '- originalAmountText: 画像表記をできるだけそのまま（例: "300g", "1/2個", "大さじ2", "少々", "2〜3本"）',
  "- amountValue: 数値として安全に取り出せる場合のみ。無理なら null",
  '- unit: 分かる場合のみ（例: "g", "個", "大さじ", "小さじ"）',
  "- scalable: 少々/適量/お好みで/適宜は false。それ以外は true を優先。分からなければ null",
  "- note: 補足があれば短く。なければ null",
  "追加ルール:",
  "- 材料以外の本文や手順は ingredients に入れない",
  "- 不明なものは無理に推測しない",
  "- 必ずJSONのみを返す",
].join("\n");

const DUMMY_RESULT: VisionRecipeResponse = {
  title: "親子丼",
  originalServings: 2,
  ingredients: [
    { name: "鶏もも肉", originalAmountText: "300g", amountValue: 300, unit: "g", scalable: true, note: null },
    { name: "玉ねぎ", originalAmountText: "1個", amountValue: 1, unit: "個", scalable: true, note: null },
    { name: "卵", originalAmountText: "2個", amountValue: 2, unit: "個", scalable: true, note: null },
    { name: "しょうゆ", originalAmountText: "大さじ2", amountValue: 2, unit: "大さじ", scalable: true, note: null },
    { name: "みりん", originalAmountText: "大さじ2", amountValue: 2, unit: "大さじ", scalable: true, note: null },
    { name: "砂糖", originalAmountText: "小さじ1", amountValue: 1, unit: "小さじ", scalable: true, note: null },
    { name: "塩", originalAmountText: "少々", amountValue: null, unit: null, scalable: false, note: null },
  ],
};

const jsonSchema = {
  name: "recipe_analysis",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      title: { type: ["string", "null"] },
      originalServings: { type: ["string", "number", "null"] },
      ingredients: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            name: { type: ["string", "null"] },
            originalAmountText: { type: ["string", "null"] },
            amountValue: { type: ["string", "number", "null"] },
            unit: { type: ["string", "null"] },
            scalable: { type: ["boolean", "null"] },
            note: { type: ["string", "null"] },
          },
          required: ["name", "originalAmountText", "amountValue", "unit", "scalable", "note"],
        },
      },
    },
    required: ["title", "originalServings", "ingredients"],
  },
} as const;

const getImagesFromForm = async (request: Request): Promise<File[]> => {
  const formData = await request.formData();
  const images = formData
    .getAll("images[]")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (images.length > 0) {
    return images;
  }

  const fallbackImage = formData.get("image");
  if (fallbackImage instanceof File && fallbackImage.size > 0) {
    return [fallbackImage];
  }

  return [];
};

const getClientIp = (request: Request): string => {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const requestWithIp = request as Request & { ip?: string };
  return requestWithIp.ip ?? "unknown";
};

const isMultipartFormData = (request: Request): boolean => {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  return contentType.includes("multipart/form-data");
};

const isRateLimited = (ip: string): boolean => {
  const today = new Date().toISOString().slice(0, 10);
  const current = rateLimitStore.get(ip);

  if (!current || current.date !== today) {
    rateLimitStore.set(ip, { count: 1, date: today });
    return false;
  }

  if (current.count >= DAILY_LIMIT) {
    return true;
  }

  rateLimitStore.set(ip, { count: current.count + 1, date: today });
  return false;
};

const analyzeWithVision = async (images: File[]): Promise<VisionRecipeResponse> => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("missing_api_key");
  }

  const openai = new OpenAI({ apiKey });
  const imageContents = await Promise.all(
    images.map(async (image) => {
      const bytes = await image.arrayBuffer();
      const base64Image = Buffer.from(bytes).toString("base64");
      const mimeType = image.type || "image/jpeg";

      return {
        type: "input_image" as const,
        image_url: `data:${mimeType};base64,${base64Image}`,
        detail: "auto" as const,
      };
    }),
  );

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    instructions: VISION_SYSTEM_PROMPT,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text:
              images.length > 1
                ? `${VISION_USER_PROMPT}\n\n${VISION_MULTI_IMAGE_NOTE}`
                : VISION_USER_PROMPT,
          },
          ...imageContents,
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        ...jsonSchema,
      },
    },
  });

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(response.output_text);
  } catch {
    parsed = null;
  }

  return parseVisionRecipeResponse(parsed);
};

export async function POST(request: Request) {
  try {
    if (!isMultipartFormData(request)) {
      return jsonError("不正なリクエスト形式です", 400);
    }

    const images = await getImagesFromForm(request);
    if (images.length === 0) {
      return jsonError("画像ファイルを選択してください。", 400);
    }
    if (images.length > MAX_IMAGE_COUNT) {
      return jsonError("画像は最大3枚まで選択できます", 400);
    }
    if (images.some((image) => image.size > MAX_IMAGE_SIZE_BYTES)) {
      return jsonError("画像サイズは5MB以下にしてください", 400);
    }
    if (images.some((image) => !ALLOWED_IMAGE_MIME_TYPES.has(image.type))) {
      return jsonError("JPEG / PNG / WebP の画像のみアップロードできます", 400);
    }

    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return jsonError("本日の解析回数の上限（3回）に達しました。明日またお試しください。", 429);
    }

    if (process.env.USE_REAL_VISION !== "true") {
      return NextResponse.json(DUMMY_RESULT, { status: 200 });
    }

    const analyzed = await analyzeWithVision(images);
    return NextResponse.json(analyzed, { status: 200 });
  } catch (error) {
    if (error instanceof Error && error.message === "missing_api_key") {
      console.error("[analyze-recipe] error(missing_api_key)");
      return jsonError("OPENAI_API_KEY が設定されていません。", 500);
    }

    console.error("[analyze-recipe] error:", error);
    return jsonError("画像解析に失敗しました。時間をおいて再試行してください。", 500);
  }
}
