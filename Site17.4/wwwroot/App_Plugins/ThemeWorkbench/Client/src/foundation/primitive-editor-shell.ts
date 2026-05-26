import { css, html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { renderPrimitiveErrorAlert } from "./primitive-alert";

export const primitiveEditorShellStyles = css`
  :host {
    display: block;
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    justify-items: end;
    background: rgba(23, 32, 51, 0.38);
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(100%, 46rem);
    height: 100%;
    background: #fff;
    border-left: 1px solid #d8dbe1;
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
    overflow-y: auto;
    padding: 0;
    box-sizing: border-box;
  }

  :host([main-no-padding]) #main {
    padding: 0;
  }

  umb-footer-layout {
    background: #fff;
    border-top: 1px solid #d8dbe1;
  }

  umb-body-layout,
  uui-box {
    display: block;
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
    <div class="overlay" @click=${options.onClose}>
      <div class="panel" @click=${(event: Event) => event.stopPropagation()}>
        <div id="header">
          <h3 id="headline">${options.title}</h3>
        </div>
        <div id="main">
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
    </div>
  `;
}
