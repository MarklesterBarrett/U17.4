import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type { DeleteCheck, TokenListItem, TokenRelationshipModel } from "../shared/token-types";
import "./token-relationships.element";

export class PrimitiveDeleteDialogElement extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    item: { attribute: false },
    check: { attribute: false },
    dependents: { attribute: false },
    relationshipModel: { attribute: false },
    errorMessage: { type: String },
    isChecking: { type: Boolean },
    isDeleting: { type: Boolean }
  };

  static styles = css`
    :host {
      display: contents;
    }

    dialog {
      width: min(52rem, calc(100vw - 2rem));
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

    uui-dialog-layout {
      display: block;
    }

    .body {
      display: grid;
      gap: 0.75rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    strong {
      font-weight: 700;
    }

    .dependency-list {
      margin: 0;
      padding-left: 1.25rem;
      display: grid;
      gap: 0.35rem;
    }

    code {
      font-family: var(--uui-font-family-monospace, monospace);
      font-size: 0.95em;
    }
  `;

  declare open: boolean;
  declare item?: TokenListItem;
  declare check?: DeleteCheck;
  declare dependents: string[];
  declare relationshipModel?: TokenRelationshipModel;
  declare errorMessage: string;
  declare isChecking: boolean;
  declare isDeleting: boolean;

  constructor() {
    super();
    this.open = false;
    this.item = undefined;
    this.check = undefined;
    this.dependents = [];
    this.relationshipModel = undefined;
    this.errorMessage = "";
    this.isChecking = false;
    this.isDeleting = false;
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
    if (this.isDeleting) {
      return;
    }

    this.dispatchEvent(new CustomEvent("close-delete-dialog"));
  }

  private onCancel(event: Event) {
    event.preventDefault();
    this.close();
  }

  private confirmDelete() {
    if (this.deleteDisabled) {
      return;
    }

    this.dispatchEvent(new CustomEvent("confirm-delete"));
  }

  private get deleteDisabled(): boolean {
    return this.isChecking || this.isDeleting || !this.check?.canDelete;
  }

  private get headline(): string {
    const label = this.item?.label ?? this.check?.label ?? "primitive";
    if (this.check && !this.check.canDelete) {
      return `Cannot delete ${label}`;
    }

    return `Delete "${label}"?`;
  }

  private renderBody() {
    const label = this.item?.label ?? this.check?.label ?? "this primitive";

    if (this.isChecking) {
      return html`
        <div class="body">
          <p>Checking references for <strong>"${label}"</strong>.</p>
          <uui-loader-bar></uui-loader-bar>
        </div>
      `;
    }

    if (!this.check) {
      return html`
        <div class="body">
          <p>Delete details are unavailable right now.</p>
        </div>
      `;
    }

    if (this.check.canDelete) {
      return html`
        <div class="body">
          <p>This primitive will be permanently removed from the theme.</p>
          <theme-token-relationships
            heading="Used by"
            .model=${this.relationshipModel}
            emptyMessage="No references found.">
          </theme-token-relationships>
        </div>
      `;
    }

    if ((this.relationshipModel?.totalCount ?? 0) > 0 || this.dependents.length > 0) {
      return html`
        <div class="body">
          <p>
            Delete is blocked because this primitive is still referenced. Reassign or remove these dependencies first.
          </p>
          <theme-token-relationships
            heading="Used by"
            .model=${this.relationshipModel}
            emptyMessage="No references found.">
          </theme-token-relationships>
        </div>
      `;
    }

    return html`
      <div class="body">
        <p>${this.check.message ?? "This primitive cannot be deleted."}</p>
      </div>
    `;
  }

  render() {
    if (!this.open) {
      return nothing;
    }

    return html`
      <dialog @cancel=${(event: Event) => this.onCancel(event)}>
        <uui-dialog-layout headline=${this.headline}>
          ${this.errorMessage
            ? html`<uui-alert color="danger">${this.errorMessage}</uui-alert>`
            : nothing}
          ${this.renderBody()}
          <uui-button slot="actions" look="secondary" @click=${() => this.close()}>Cancel</uui-button>
          <uui-button
            slot="actions"
            look="primary"
            color="danger"
            label=${this.isDeleting ? "Deleting" : "Delete"}
            ?disabled=${this.deleteDisabled}
            @click=${() => this.confirmDelete()}>
            ${this.isDeleting ? "Deleting..." : "Delete"}
          </uui-button>
        </uui-dialog-layout>
      </dialog>
    `;
  }
}

customElements.define("theme-primitive-delete-dialog", PrimitiveDeleteDialogElement);
