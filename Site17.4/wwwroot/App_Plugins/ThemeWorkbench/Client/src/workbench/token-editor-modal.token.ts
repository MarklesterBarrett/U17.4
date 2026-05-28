import { UmbModalToken } from "@umbraco-cms/backoffice/modal";

export interface ThemeWorkbenchTokenEditorModalData {
  path: string;
}

export interface ThemeWorkbenchTokenEditorModalValue {
  didSave: boolean;
  message?: string;
}

export const THEME_WORKBENCH_TOKEN_EDITOR_MODAL = new UmbModalToken<
  ThemeWorkbenchTokenEditorModalData,
  ThemeWorkbenchTokenEditorModalValue
>("Site17.ThemeWorkbench.TokenEditorModal", {
  modal: {
    type: "sidebar",
    size: "large"
  }
});
