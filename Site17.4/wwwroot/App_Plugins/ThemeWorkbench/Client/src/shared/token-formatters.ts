export function toFriendlyLabel(path: string): string {
  return path
    .split(".")
    .map((segment) =>
      segment
        .replace(/([A-Z])/g, " $1")
        .replace(/^\w/, (value) => value.toUpperCase()),
    )
    .join(" ");
}

export function cssDeclarationsFromRootCss(rootCss: string): string {
  return rootCss
    .replace(":root", "")
    .replace(/[{}]/g, "")
    .trim();
}

export function formatDate(dateUtc: string): string {
  return new Date(dateUtc).toLocaleString();
}
