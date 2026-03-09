type ScaleAmountParams = {
  amountValue: number | null;
  originalServings: number;
  targetServings: number;
  scalable: boolean;
};

const roundScaledAmount = (value: number): number => {
  const rounded = Math.round(value * 100) / 100;

  if (Math.abs(rounded - Math.round(rounded)) < 0.000001) {
    return Math.round(rounded);
  }

  return rounded;
};

export const scaleAmount = ({
  amountValue,
  originalServings,
  targetServings,
  scalable,
}: ScaleAmountParams): number | null => {
  if (amountValue === null) {
    return null;
  }

  if (!scalable) {
    return amountValue;
  }

  if (originalServings <= 0) {
    return amountValue;
  }

  const scaled = (amountValue * targetServings) / originalServings;
  return roundScaledAmount(scaled);
};
