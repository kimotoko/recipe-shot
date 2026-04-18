import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

const unauthorizedResponse = () =>
  new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Protected"',
    },
  });

const parseBasicAuth = (
  authorization: string,
): { user: string; pass: string } | null => {
  if (!authorization.startsWith("Basic ")) {
    return null;
  }

  const encoded = authorization.slice(6).trim();
  if (!encoded) {
    return null;
  }

  try {
    const decoded = atob(encoded);
    const separatorIndex = decoded.indexOf(":");
    if (separatorIndex < 0) {
      return null;
    }

    return {
      user: decoded.slice(0, separatorIndex),
      pass: decoded.slice(separatorIndex + 1),
    };
  } catch {
    return null;
  }
};

export async function middleware(request: NextRequest) {
  const expectedUser = process.env.BASIC_AUTH_USER;
  const expectedPass = process.env.BASIC_AUTH_PASS;

  if (!expectedUser || !expectedPass) {
    return unauthorizedResponse();
  }

  const authorization = request.headers.get("authorization");
  if (!authorization) {
    return unauthorizedResponse();
  }

  const credentials = parseBasicAuth(authorization);
  if (!credentials) {
    return unauthorizedResponse();
  }

  if (credentials.user !== expectedUser || credentials.pass !== expectedPass) {
    return unauthorizedResponse();
  }

  return updateSupabaseSession(request);
}

export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
