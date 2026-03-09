const FRACTION_PATTERN = /^\s*(-?\d+)\s*\/\s*(\d+)\s*$/;
const NUMBER_PATTERN = /-?\d+(?:\.\d+)?/;

const parseFraction = (text: string): number | null => {
  const matched = text.match(FRACTION_PATTERN);
  if (!matched) {
    return null;
  }

  const numerator = Number(matched[1]);
  const denominator = Number(matched[2]);
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return null;
  }

  return numerator / denominator;
};

export const parseAmountValue = (value: unknown): number | null => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const fraction = parseFraction(trimmed);
  if (fraction !== null) {
    return fraction;
  }

  const direct = Number(trimmed);
  if (Number.isFinite(direct)) {
    return direct;
  }

  const matched = trimmed.match(NUMBER_PATTERN);
  if (!matched) {
    return null;
  }

  const parsed = Number(matched[0]);
  return Number.isFinite(parsed) ? parsed : null;
};

export const parseServings = (value: unknown): number | null => {
  const parsed = parseAmountValue(value);
  if (parsed === null || parsed <= 0) {
    return null;
  }
  return parsed;
};
