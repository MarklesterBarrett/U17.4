import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";

export class PrimitiveRenameDialogElement extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    dependents: { attribute: false },
    path: { type: String },
    isSaving: { type: Boolean }
  };

  static styles = css`
    :host {
      display: contents;
    }

    dialog {
      width: min(36rem, calc(100vw - 2rem));
      max-width: 100%;
      max-height: calc(100vh - 2rem);
      padding: 0;
      border: 0;
      border-radius: 0.75rem;
      overflow: hidden;
      box-shadow: 0 1.5rem 3rem rgba(23, 32, 51, 0.24);
    }

    dialog::backdrop {
      background: rgba(23, 32, 51, 0.48);
    }

    .body {
      display: grid;
      gap: 0.75rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    ul {
      margin: 0;
      padding-left: 1.25rem;
      display: grid;
      gap: 0.35rem;
    }
  `;

  declare open: boolean;
  declare dependents: string[];
  declare path: string;
  declare isSaving: boolean;

  constructor() {
    super();
    this.open = false;
    this.dependents = [];
    this.path = "";
    this.isSaving = false;
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (!changedProperties.has("open")) {
      return;
    }

    const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog");
    if (!dialog) {
      return;
    }

    if (this.open && !dialog.open) {
      dialog.showModal();
      return;
    }

    if (!this.open && dialog.open) {
      dialog.close();
    }
  }

  private close() {
    if (this.isSaving) {
      return;
    }

    this.dispatchEvent(new CustomEvent("close-rename-dialog"));
  }

  render() {
    if (!this.open) {
      return nothing;
    }

    return html`
      <dialog @cancel=${(event: Event) => {
        event.preventDefault();
        this.close();
      }}>
        <uui-dialog-layout headline="Rename primitive?">
          <div class="body">
            <p>This primitive is used by:</p>
            <ul>
              ${this.dependents.map((dependent) => html`<li>${dependent}</li>`)}
            </ul>
            <p>Renaming it will update those references to use <strong>${this.path}</strong>.</p>
          </div>
          <uui-button
            slot="actions"
            label="Cancel"
            look="secondary"
            ?disabled=${this.isSaving}
            @click=${() => this.close()}>
            Cancel
          </uui-button>
          <uui-button
            slot="actions"
            .label=${this.isSaving ? "Saving rename" : "Rename and update references"}
            look="primary"
            color="positive"
            ?disabled=${this.isSaving}
            @click=${() => this.dispatchEvent(new CustomEvent("confirm-rename"))}>
            ${this.isSaving ? "Saving..." : "Rename and update references"}
          </uui-button>
        </uui-dialog-layout>
      </dialog>
    `;
  }
}

customElements.define("theme-primitive-rename-dialog", PrimitiveRenameDialogElement);
