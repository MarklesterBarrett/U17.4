import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitiveErrorAlert } from "./primitive-alert";

export const primitiveEditorShellStyles = css`
  :host {
    display: block;
    min-height: 0;
  }

  :host {
    --theme-workbench-dialog-offset: var(--umb-header-offset, 0px);
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    justify-content: flex-end;
    align-items: stretch;
    background: rgba(23, 32, 51, 0.38);
  }

  .frame {
    display: flex;
    flex: 0 1 auto;
    height: calc(100dvh - var(--theme-workbench-dialog-offset));
    max-height: calc(100dvh - var(--theme-workbench-dialog-offset));
    min-height: 0;
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(500px, calc(100vw - 32px));
    height: 100%;
    max-height: 100%;
    min-height: 0;
    background: #fff;
    border-left: 1px solid #d8dbe1;
  }

  .panel--embedded {
    width: 100%;
    border-left: 0;
  }

  #header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: var(--umb-header-layout-height);
    background-color: var(--uui-color-surface);
    border-bottom: 1px solid var(--uui-color-border);
    box-sizing: border-box;
    z-index: 1;
  }

  #headline {
    display: block;
    margin: 0 var(--uui-size-layout-1);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  #main {
    display: block;
    flex: 1 1 0%;
    min-height: 0;
    overflow-y: auto;
    padding: 0;
    box-sizing: border-box;
  }

  :host([main-no-padding]) #main {
    padding: 0;
  }

  umb-footer-layout {
    flex: 0 0 auto;
    background: #fff;
    border-top: 1px solid #d8dbe1;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  umb-body-layout,
  uui-box {
    display: block;
    min-height: 0;
  }

  uui-box {
    width: 100%;
  }
`;

interface PrimitiveEditorShellOptions {
  title: string;
  errorMessage: string;
  isSaving: boolean;
  body: TemplateResult;
  onClose: () => void;
  onSave: () => void;
}

export function renderPrimitiveEditorShell(options: PrimitiveEditorShellOptions) {
  return html`
    <div
      class="overlay"
      @click=${options.onClose}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          options.onClose();
        }
      }}>
      <div class="frame" @click=${(event: Event) => event.stopPropagation()}>
        ${renderPrimitiveEditorPanel(options)}
      </div>
    </div>
  `;
}

export function renderPrimitiveEditorPanel(options: PrimitiveEditorShellOptions, embedded = false) {
  return html`
    <div class=${embedded ? "panel panel--embedded" : "panel"}>
      <div id="header">
        <h3 id="headline">${options.title}</h3>
      </div>
      <div id="main" class="token-dialog-main">
        <umb-body-layout>
          <uui-box>
            ${renderPrimitiveErrorAlert(options.errorMessage)}
            ${options.body}
          </uui-box>
        </umb-body-layout>
      </div>
      <umb-footer-layout>
        <uui-button
          slot="actions"
          label="Cancel"
          type="button"
          look="default"
          color="default"
          ?disabled=${options.isSaving}
          @click=${options.onClose}>
          Cancel
        </uui-button>
        <uui-button
          slot="actions"
          .label=${options.isSaving ? "Saving..." : "Save"}
          type="button"
          look="primary"
          color="positive"
          ?disabled=${options.isSaving}
          @click=${options.onSave}>
          ${options.isSaving ? "Saving..." : "Save"}
        </uui-button>
      </umb-footer-layout>
    </div>
  `;
}
