import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type {
  DeleteCheck,
  TokenRelationshipGroup,
  TokenRelationshipModel,
  TokenRelationshipNode,
  UnifiedTokenListItem
} from "../shared/token-types";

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

    .body--blocked {
      gap: 0.9rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    .used-by {
      display: grid;
      gap: 0.6rem;
    }

    .used-by-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #172033;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.3rem;
    }

    .relationship-item {
      color: #172033;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-arrow {
      color: #5f6876;
      margin-right: 0.35rem;
    }
  `;

  declare open: boolean;
  declare item?: UnifiedTokenListItem;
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
      this.updateComplete.then(() => this.focusCancelAction());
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

  private onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || this.isChecking) {
      return;
    }

    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "UUI-BUTTON" || target.closest("uui-button"))) {
      return;
    }

    event.preventDefault();
    if (this.check?.canDelete) {
      this.confirmDelete();
      return;
    }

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
    const label = this.item?.label ?? this.check?.label ?? this.item?.path ?? this.check?.tokenPath ?? "token";
    if (this.check && !this.check.canDelete) {
      return `Cannot delete "${label}"`;
    }

    return `Delete "${label}"?`;
  }

  private get hasRelationships(): boolean {
    return (this.relationshipModel?.totalCount ?? 0) > 0 || this.dependents.length > 0;
  }

  private renderBody() {
    const relationshipCount = this.getRelationshipCount();

    if (this.isChecking) {
      return html`
        <div class="body">
          <p>Checking usage.</p>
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
          <p>This token will be permanently removed from the theme.</p>
        </div>
      `;
    }

    if (this.hasRelationships) {
      return html`
        <div class="body body--blocked">
          <p>${this.getBlockedSummaryCopy(relationshipCount)}</p>
          ${this.renderUsedBy()}
          <p>${this.getBlockedGuidanceCopy(relationshipCount)}</p>
        </div>
      `;
    }

    return html`
      <div class="body">
        <p>${this.check.message ?? "This token cannot be deleted."}</p>
      </div>
    `;
  }

  render() {
    if (!this.open) {
      return nothing;
    }

    return html`
      <dialog @cancel=${(event: Event) => this.onCancel(event)} @keydown=${(event: KeyboardEvent) => this.onKeyDown(event)}>
        <uui-dialog-layout headline=${this.headline}>
          ${this.errorMessage
        ? html`<uui-alert color="danger">${this.errorMessage}</uui-alert>`
        : nothing}
          ${this.renderBody()}
          <uui-button id="delete-dialog-cancel" slot="actions" label="Cancel" look="secondary" @click=${() => this.close()}>
            Cancel
          </uui-button>
          ${this.check?.canDelete
        ? html`
                <uui-button
                  slot="actions"
                  look="primary"
                  color="danger"
                  label=${this.isDeleting ? "Deleting" : "Delete"}
                  ?disabled=${this.deleteDisabled}
                  @click=${() => this.confirmDelete()}>
                  ${this.isDeleting ? "Deleting..." : "Delete"}
                </uui-button>
              `
        : nothing}
        </uui-dialog-layout>
      </dialog>
    `;
  }

  private renderUsedBy() {
    const nodes = this.getRelationshipNodes();
    if (nodes.length === 0) {
      return nothing;
    }

    return html`
      <section class="used-by" aria-label="Used by">
        <ul class="relationship-list">
          ${nodes.map((node) => this.renderRelationshipItem(node))}
        </ul>
      </section>
    `;
  }

  private renderRelationshipItem(node: TokenRelationshipNode) {
    return html`
      <li class="relationship-item">
        <span class="relationship-arrow" aria-hidden="true">&#8594;</span> ${node.path}
      </li>
    `;
  }

  private getRelationshipCount(): number {
    return this.getRelationshipNodes().length;
  }

  private getBlockedSummaryCopy(count: number): string {
    if (count === 1) {
      return "This token is used by another token.";
    }

    return `This token is used by ${count} tokens:`;
  }

  private getBlockedGuidanceCopy(count: number): string {
    if (count === 1) {
      return "Remove or update the reference before deleting this token.";
    }

    return "Remove or update these references before deleting this token.";
  }

  private getGroupedRelationships(): TokenRelationshipGroup[] {
    const groupMap = new Map<TokenRelationshipGroup["key"], TokenRelationshipGroup>();
    const addNode = (group: TokenRelationshipGroup, node: TokenRelationshipNode) => {
      const existingGroup = groupMap.get(group.key) ?? {
        key: group.key,
        label: group.label,
        nodes: []
      };

      if (!existingGroup.nodes.some((existingNode) => existingNode.path === node.path)) {
        existingGroup.nodes.push(node);
      }

      groupMap.set(group.key, existingGroup);
    };

    for (const group of this.relationshipModel?.directGroups ?? []) {
      for (const node of group.nodes) {
        addNode(group, node);
      }
    }

    for (const group of this.relationshipModel?.indirectGroups ?? []) {
      for (const node of group.nodes) {
        addNode(group, node);
      }
    }

    if (groupMap.size === 0 && this.dependents.length > 0) {
      groupMap.set("semantic", {
        key: "semantic",
        label: "Semantic tokens",
        nodes: this.dependents.map((path) => ({ path, label: path, category: "Semantic token" }))
      });
    }

    return [...groupMap.values()].map((group) => ({
      ...group,
      nodes: [...group.nodes].sort((left, right) =>
        left.path.localeCompare(right.path, undefined, { sensitivity: "base", numeric: true }),
      )
    }));
  }

  private getRelationshipNodes(): TokenRelationshipNode[] {
    return this.getGroupedRelationships().flatMap((group) => group.nodes);
  }

  private focusCancelAction() {
    const cancelButton = this.renderRoot.querySelector<HTMLElement>("#delete-dialog-cancel");
    cancelButton?.focus();
  }
}

customElements.define("theme-primitive-delete-dialog", PrimitiveDeleteDialogElement);
