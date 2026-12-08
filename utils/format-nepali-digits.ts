const digits = "०१२३४५६७८९";

export function formatNepaliDigits(value: number) {
  return String(value).replace(/\d/g, digit => digits[Number(digit)]);
}
