export type PrimitiveType = "color" | "fontWeight" | "fontFamily" | "number" | "duration" | "dimension";

export interface DeleteCheck {
  canDelete: boolean;
  tokenPath: string;
  label: string;
  dependents: string[];
  message?: string;
}

export interface SemanticColorItem {
  label: string;
  path: string;
  value: string;
  resolvedValue: string;
  dependencies: string[];
}

export interface TokenListItem {
  id: string;
  type: PrimitiveType;
  label: string;
  path: string;
  value: string;
  unit?: string;
  description?: string;
  generatedCssVariable: string;
  resolvedValue: string;
  usageCount: number;
  dependencies: string[];
}

export interface TokenRelationshipNode {
  path: string;
  label: string;
  category: string;
  dependencyState: "Direct" | "Indirect";
  children: TokenRelationshipNode[];
}

export interface TokenRelationshipGroup {
  key: "semantic" | "component" | "primitive";
  label: string;
  nodes: TokenRelationshipNode[];
}

export interface TokenRelationshipModel {
  rootPath: string;
  rootLabel: string;
  rootCategory: string;
  totalCount: number;
  groups: TokenRelationshipGroup[];
}

export interface ThemeWorkbenchState {
  id: string;
  name: string;
  status: string;
  activeThemeKey: string;
  updatedDateUtc: string;
  foundationPrimitives: TokenListItem[];
  semanticTokens: SemanticColorItem[];
  tokenJson: string;
  draftCss: string;
  publishedCss: string;
  dependencyGraph: Record<string, string[]>;
  validationMessages: string[];
}

export interface TokenEditorModel {
  id?: string;
  type: PrimitiveType;
  label: string;
  path: string;
  originalPath?: string;
  value: string;
  unit?: string;
  description?: string;
}

export interface WorkbenchNotice {
  tone: "positive" | "danger" | "default";
  message: string;
}

export type WorkbenchTab =
  | "foundation"
  | "semantic"
  | "preview"
  | "json"
  | "developer";
