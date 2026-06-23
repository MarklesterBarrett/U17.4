export type PrimitiveType = "color" | "fontWeight" | "fontFamily" | "number" | "duration" | "dimension" | "shadow" | "border" | "typography";
export type SemanticTokenType = PrimitiveType;

export interface StructuredValueWithUnit {
  value: string;
  unit: string;
}

export interface ShadowValueModel {
  offsetX: StructuredValueWithUnit;
  offsetY: StructuredValueWithUnit;
  blur: StructuredValueWithUnit;
  spread: StructuredValueWithUnit;
  color: string;
}

export interface BorderValueModel {
  width: StructuredValueWithUnit;
  style: "solid" | "dashed" | "dotted" | "double" | "none";
  color: string;
}

export interface TypographyValueModel {
  fontFamily: string;
  fontSize: StructuredValueWithUnit;
  fontStyle: "normal" | "italic";
  fontWeight: string;
  letterSpacing: StructuredValueWithUnit;
  lineHeight: string;
  textTransform: "none" | "uppercase" | "lowercase" | "capitalize";
}

export interface DeleteCheck {
  canDelete: boolean;
  tokenPath: string;
  label: string;
  dependents: string[];
  message?: string;
}

export type DtcgImportStrategy = "importAsIs" | "convertReferencesToSemantic";

export interface DtcgImportTypeCount {
  type: string;
  count: number;
}

export interface DtcgImportIssue {
  tokenName: string;
  reason: string;
}

export interface DtcgImportPreviewResult {
  totalTokenCount: number;
  typeCounts: DtcgImportTypeCount[];
  detectedReferenceCount: number;
  supportedTokenCount: number;
  unsupportedTokenCount: number;
  detectedFormat: string;
  canImport: boolean;
  validationMessage: string;
}

export interface DtcgImportResult {
  importedPrimitiveCount: number;
  importedSemanticCount: number;
  skippedCount: number;
  unresolvedReferenceCount: number;
  duplicateConflictCount: number;
  skippedTokens: DtcgImportIssue[];
  unresolvedReferences: DtcgImportIssue[];
  conflicts: DtcgImportIssue[];
}

export interface DtcgImportResponse {
  state: ThemeWorkbenchState;
  summary: DtcgImportResult;
}

export interface SemanticTokenItem {
  id: string;
  type: SemanticTokenType;
  label: string;
  path: string;
  value: string;
  resolvedValue: string;
  usageCount: number;
  dependencies: string[];
}

export interface UnifiedTokenListItem {
  id: string;
  kind: "primitive" | "semantic";
  tokenType: string;
  tokenTypeLabel: string;
  label: string;
  path: string;
  value: string;
  resolvedValue: string;
  usageCount: number;
  dependencies: string[];
  primitive?: TokenListItem;
  semantic?: SemanticTokenItem;
}

export interface TokenListItem {
  id: string;
  type: PrimitiveType;
  label: string;
  path: string;
  value: string;
  unit?: string;
  shadow?: ShadowValueModel;
  border?: BorderValueModel;
  typography?: TypographyValueModel;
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
  directCount: number;
  indirectCount: number;
  totalCount: number;
  directGroups: TokenRelationshipGroup[];
  indirectGroups: TokenRelationshipGroup[];
}

export interface ThemeWorkbenchState {
  id: string;
  name: string;
  status: string;
  activeThemeKey: string;
  updatedDateUtc: string;
  foundationPrimitives: TokenListItem[];
  semanticTokens: SemanticTokenItem[];
  tokenOrder: string[];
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
  shadow?: ShadowValueModel;
  border?: BorderValueModel;
  typography?: TypographyValueModel;
  description?: string;
}

export interface SemanticTokenEditorModel {
  id?: string;
  type: SemanticTokenType;
  label: string;
  path: string;
  originalPath?: string;
  sourcePath: string;
}

export interface WorkbenchNotice {
  tone: "positive" | "danger" | "default";
  message: string;
}

export type WorkbenchTab =
  | "tokens"
  | "preview"
  | "json"
  | "developer";
