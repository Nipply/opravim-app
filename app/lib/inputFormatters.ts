export function normalizeDecimalInput(value: string) {
  const normalizedValue = value.replace(",", ".");

  const cleanedValue = normalizedValue
    .replace(/[^0-9.]/g, "")
    .replace(/(\..*)\./g, "$1");

  const [wholePart, decimalPart] = cleanedValue.split(".");

  if (decimalPart !== undefined) {
    return `${wholePart}.${decimalPart.slice(0, 2)}`;
  }

  return wholePart;
}