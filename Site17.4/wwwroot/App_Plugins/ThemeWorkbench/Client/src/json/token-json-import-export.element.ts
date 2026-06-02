import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";

export class TokenJsonImportExportElement extends LitElement {
  static properties = {
    json: { type: String }
  };

  static styles = css`
    :host {
      display: block;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .file-input {
      display: block;
      margin-bottom: 1rem;
    }
  `;

  declare json: string;

  constructor() {
    super();
    this.json = "{}";
  }

  private onInput(event: Event) {
    const element = event.target as HTMLTextAreaElement;
    this.json = element.value;
    this.dispatchEvent(new CustomEvent("json-change", { detail: this.json }));
  }

  private async onFileChange(event: Event) {
    const element = event.target as HTMLInputElement;
    const file = element.files?.[0];
    if (!file) {
      return;
    }

    this.json = await file.text();
    this.dispatchEvent(new CustomEvent("json-change", { detail: this.json }));
  }

  render() {
    return html`
      <div class="actions">
        <uui-button label="Import JSON" look="secondary" @click=${() => this.dispatchEvent(new CustomEvent("import-json"))}>
          Import JSON
        </uui-button>
        <uui-button label="Export JSON" look="secondary" @click=${() => this.dispatchEvent(new CustomEvent("export-json"))}>
          Export JSON
        </uui-button>
      </div>
      <input class="file-input" type="file" accept="application/json" @change=${this.onFileChange} />
      <uui-textarea .value=${this.json} rows="20" @input=${this.onInput}></uui-textarea>
    `;
  }
}

customElements.define("token-json-import-export", TokenJsonImportExportElement);
