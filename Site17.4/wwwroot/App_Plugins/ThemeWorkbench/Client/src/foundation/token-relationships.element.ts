import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type { TokenRelationshipGroup, TokenRelationshipModel, TokenRelationshipNode } from "../shared/token-types";

export class TokenRelationshipsElement extends LitElement {
  static properties = {
    heading: { type: String },
    model: { attribute: false },
    emptyMessage: { type: String },
    autofocusSection: { type: Boolean },
    interactive: { type: Boolean }
  };

  static styles = css`
    :host {
      display: block;
    }

    .section {
      display: grid;
      gap: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--uui-color-border, #eceef2);
      outline: none;
    }

    .section-header {
      display: grid;
      gap: 0.35rem;
    }

    .section-title {
      display: block;
      color: var(--theme-workbench-text-color, #1b264f);
    }

    .section-copy {
      margin: 0;
      color: var(--uui-color-text-alt, #5f6876);
      line-height: 1.5;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.45rem;
    }

    .relationship-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .relationship-label,
    .relationship-button {
      color: #172033;
      font-weight: 600;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-button {
      --uui-button-padding-left-factor: 0;
      --uui-button-padding-right-factor: 0;
      --uui-button-height: auto;
      --uui-button-font-weight: 600;
      --uui-button-color: var(--theme-workbench-text-color, #1b264f);
      --uui-button-color-hover: var(--theme-workbench-text-color, #1b264f);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: transparent;
      --uui-button-background-color-focus: transparent;
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .relationship-arrow {
      color: var(--uui-color-text-alt, #5f6876);
      flex: 0 0 auto;
    }
  `;

  declare heading: string;
  declare model?: TokenRelationshipModel;
  declare emptyMessage: string;
  declare autofocusSection: boolean;
  declare interactive: boolean;

  constructor() {
    super();
    this.heading = "Relationships";
    this.model = undefined;
    this.emptyMessage = "No other tokens";
    this.autofocusSection = false;
    this.interactive = false;
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (!this.autofocusSection) {
      return;
    }

    if (changedProperties.has("autofocusSection")) {
      this.updateComplete.then(() => this.focusSection());
    }
  }

  render() {
    const totalCount = this.model?.totalCount ?? 0;

    return html`
      <section class="section" aria-label=${this.heading} tabindex="-1">
        <div class="section-header">
          <uui-label class="section-title">
            ${totalCount === 0
              ? this.heading
              : totalCount === 1
                ? `${this.heading} another token:`
                : `${this.heading} ${totalCount} tokens:`}
          </uui-label>
          ${totalCount === 0
            ? html`<p class="section-copy">${this.emptyMessage}</p>`
            : nothing}
        </div>
        ${totalCount > 0 ? this.renderSections(this.model!) : nothing}
      </section>
    `;
  }

  private renderSections(model: TokenRelationshipModel) {
    return html`
      <ul class="relationship-list">
        ${this.getRelationshipNodes(model.directGroups).map((node) => this.renderRelationshipItem(node))}
      </ul>
    `;
  }

  private renderRelationshipItem(node: TokenRelationshipNode) {
    if (this.interactive) {
      return html`
        <li class="relationship-item">
          <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
          <uui-button
            class="relationship-button"
            look="placeholder"
            compact
            aria-label=${`Open ${node.path}`}
            @click=${() => this.openRelationship(node.path)}>${node.path}</uui-button>
        </li>
      `;
    }

    return html`
      <li class="relationship-item">
        <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
        <div class="relationship-label">${node.path}</div>
      </li>
    `;
  }

  private openRelationship(path: string) {
    this.dispatchEvent(new CustomEvent<{ path: string }>("open-related-token", {
      bubbles: true,
      composed: true,
      detail: { path }
    }));
  }

  private focusSection() {
    const section = this.renderRoot.querySelector<HTMLElement>(".section");
    section?.scrollIntoView({ block: "nearest" });
    section?.focus();
  }

  private getRelationshipNodes(groups: TokenRelationshipGroup[]): TokenRelationshipNode[] {
    return groups.flatMap((group) => group.nodes);
  }
}

customElements.define("theme-token-relationships", TokenRelationshipsElement);
