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