const semanticThemePathPattern = /^themes\.[^.]+\.semantic\.(.+)$/;
const componentTokenPathPattern = /^componentTokens\.(.+)$/;

export function normalizeLogicalTokenPath(path: string): string {
  const semanticMatch = path.match(semanticThemePathPattern);
  if (semanticMatch) {
    return semanticMatch[1];
  }

  const componentMatch = path.match(componentTokenPathPattern);
  if (componentMatch) {
    return componentMatch[1];
  }

  return path;
}
