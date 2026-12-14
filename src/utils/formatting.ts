const currencyFormatter = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatMoney(amountPence: number): string {
  return currencyFormatter.format(amountPence / 100);
}

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T12:00:00`));
}

export function splitDescriptionParts(description: string): string[] {
  const parts = description.split(",").map((part) => part.trim()).filter(Boolean);
  return parts.length ? parts : [description];
}
