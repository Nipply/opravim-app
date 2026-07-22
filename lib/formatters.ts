export function formatEuroPrice(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return `${value} €`;
  }

  return `${numberValue.toFixed(2).replace(".", ",")} €`;
}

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

export function formatDate(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("sl-SI", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).format(date);
}