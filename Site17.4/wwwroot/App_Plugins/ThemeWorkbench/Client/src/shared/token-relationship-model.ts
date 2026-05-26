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
  const itemMap = new Map(items.map((item) => [item.path, item]));
  const groups = createEmptyGroups();
  const visited = new Set<string>([tokenPath]);
  const directDependants = getDirectDependants(tokenPath, dependencyGraph);

  for (const dependantPath of directDependants) {
    const node = buildNode(dependantPath, 1, visited, dependencyGraph, labelMap, itemMap);
    const group = groups.find((entry) => entry.key === getGroupKey(dependantPath, itemMap));
    if (group) {
      group.nodes.push(node);
    }
  }

  const populatedGroups = groups.filter((group) => group.nodes.length > 0);

  return {
    rootPath: tokenPath,
    rootLabel: labelMap.get(tokenPath) ?? toFriendlyLabel(tokenPath),
    rootCategory: getCategoryLabel(tokenPath, itemMap),
    totalCount: countNodes(populatedGroups),
    groups: populatedGroups
  };
}

function buildNode(
  path: string,
  depth: number,
  visited: Set<string>,
  dependencyGraph: Record<string, string[]>,
  labelMap: Map<string, string>,
  itemMap: Map<string, TokenListItem>,
): TokenRelationshipNode {
  const nextVisited = new Set(visited);
  nextVisited.add(path);

  const children = getDirectDependants(path, dependencyGraph)
    .filter((childPath) => !nextVisited.has(childPath))
    .map((childPath) => buildNode(childPath, depth + 1, nextVisited, dependencyGraph, labelMap, itemMap));

  return {
    path,
    label: labelMap.get(path) ?? toFriendlyLabel(path),
    category: getCategoryLabel(path, itemMap),
    dependencyState: depth === 1 ? "Direct" : "Indirect",
    children
  };
}

function createEmptyGroups(): TokenRelationshipGroup[] {
  return [
    { key: "semantic", label: "Semantic tokens", nodes: [] },
    { key: "component", label: "Components", nodes: [] },
    { key: "primitive", label: "Other primitives", nodes: [] }
  ];
}

function getDirectDependants(tokenPath: string, dependencyGraph: Record<string, string[]>): string[] {
  return Object.entries(dependencyGraph ?? {})
    .filter(([, dependencies]) => dependencies.includes(tokenPath))
    .map(([path]) => path)
    .sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base", numeric: true }));
}

function getGroupKey(
  path: string,
  itemMap: Map<string, TokenListItem>,
): "semantic" | "component" | "primitive" {
  if (path.startsWith("semantic.")) {
    return "semantic";
  }

  if (itemMap.has(path) || path.startsWith("color.") || path.startsWith("font-weight.") || path.startsWith("font-family.") || path.startsWith("number.") || path.startsWith("duration.") || path.startsWith("dimension.")) {
    return "primitive";
  }

  return "component";
}

function getCategoryLabel(path: string, itemMap: Map<string, TokenListItem>): string {
  if (path.startsWith("semantic.")) {
    return "Semantic token";
  }

  if (itemMap.has(path) || path.startsWith("color.") || path.startsWith("font-weight.") || path.startsWith("font-family.") || path.startsWith("number.") || path.startsWith("duration.") || path.startsWith("dimension.")) {
    return "Primitive";
  }

  return "Component token";
}

function countNodes(groups: TokenRelationshipGroup[]): number {
  return groups.reduce((total, group) => total + group.nodes.reduce((sum, node) => sum + countNode(node), 0), 0);
}

function countNode(node: TokenRelationshipNode): number {
  return 1 + node.children.reduce((sum, child) => sum + countNode(child), 0);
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
