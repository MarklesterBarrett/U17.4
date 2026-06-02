import { toFriendlyLabel } from "./token-formatters";
import { normalizeLogicalTokenPath } from "./token-paths";
import type {
  TokenListItem,
  TokenRelationshipGroup,
  TokenRelationshipModel,
  TokenRelationshipNode
} from "./token-types";

export function buildTokenRelationshipModel(
  tokenPath: string,
  items: TokenListItem[],
  dependencyGraph: Record<string, string[]>,
  tokenJson?: string,
): TokenRelationshipModel {
  const labelMap = buildTokenLabelMap(tokenJson);
  const primitivePaths = new Set(items.map((item) => item.path));
  const directPaths = getDirectDependants(tokenPath, dependencyGraph)
    .filter((path) => !primitivePaths.has(path));
  const directGroups = groupPaths(directPaths, labelMap);

  return {
    rootPath: tokenPath,
    rootLabel: labelMap.get(tokenPath) ?? toFriendlyLabel(tokenPath),
    rootCategory: "Semantic token",
    directCount: directPaths.length,
    indirectCount: 0,
    totalCount: directPaths.length,
    directGroups,
    indirectGroups: []
  };
}

function groupPaths(
  paths: string[],
  labelMap: Map<string, string>,
): TokenRelationshipGroup[] {
  if (paths.length === 0) {
    return [];
  }

  const nodes: TokenRelationshipNode[] = paths.map((path) => ({
    path,
    label: labelMap.get(path) ?? toFriendlyLabel(path),
    category: "Semantic token"
  }));

  return [
    { key: "semantic", label: "Semantic tokens", nodes }
  ];
}

function getDirectDependants(tokenPath: string, dependencyGraph: Record<string, string[]>): string[] {
  return Object.entries(dependencyGraph ?? {})
    .filter(([, dependencies]) => dependencies.includes(tokenPath))
    .map(([path]) => path)
    .sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base", numeric: true }));
}

function buildTokenLabelMap(tokenJson?: string): Map<string, string> {
  if (!tokenJson) {
    return new Map();
  }

  try {
    const root = JSON.parse(tokenJson) as Record<string, unknown>;
    const result = new Map<string, string>();
    walk(root, "");
    return result;

    function walk(node: Record<string, unknown>, path: string) {
      for (const [key, value] of Object.entries(node)) {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
          continue;
        }

        const nextPath = normalizeLogicalTokenPath(path ? `${path}.${key}` : key);
        if ("$type" in value && "$value" in value) {
          const label = (value as {
            $extensions?: { themeWorkbench?: { label?: string } };
          }).$extensions?.themeWorkbench?.label;
          result.set(nextPath, label || toFriendlyLabel(nextPath));
          continue;
        }

        walk(value as Record<string, unknown>, nextPath);
      }
    }
  } catch {
    return new Map();
  }
}
