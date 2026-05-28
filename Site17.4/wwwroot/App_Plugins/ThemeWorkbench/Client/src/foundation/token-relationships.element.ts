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
      border-top: 1px solid #eceef2;
      outline: none;
    }

    .section-header {
      display: grid;
      gap: 0.35rem;
    }

    .section-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      color: #172033;
    }

    .section-copy {
      margin: 0;
      color: #5f6876;
      line-height: 1.5;
    }

    .group-stack {
      display: grid;
      gap: 0.65rem;
    }

    .group {
      display: grid;
      gap: 0.35rem;
    }

    .group-title {
      color: #435066;
      font-size: 0.84rem;
      font-weight: 700;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.45rem;
    }

    .relationship-item {
      display: block;
    }

    .relationship-label,
    .relationship-button {
      color: #172033;
      font-weight: 600;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-button {
      display: inline-flex;
      align-items: baseline;
      gap: 0.35rem;
      padding: 0;
      border: 0;
      background: transparent;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .relationship-button:hover {
      text-decoration: underline;
    }

    .relationship-button:focus-visible {
      outline: 2px solid #0b63ce;
      outline-offset: 2px;
      border-radius: 0.2rem;
    }

    .relationship-arrow {
      color: #5f6876;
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
    this.emptyMessage = "No references found.";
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
    return html`
      <section class="section" aria-label=${this.heading} tabindex="-1">
        <div class="section-header">
          <h4 class="section-title">${this.heading}</h4>
          <p class="section-copy">
            ${this.model?.totalCount
              ? `This token is still used by ${this.model.totalCount} semantic token${this.model.totalCount === 1 ? "" : "s"}.`
              : this.emptyMessage}
          </p>
        </div>
        ${this.model?.totalCount ? this.renderSections(this.model) : nothing}
      </section>
    `;
  }

  private renderSections(model: TokenRelationshipModel) {
    return html`${this.renderGroupStack(model.directGroups)}`;
  }

  private renderGroupStack(groups: TokenRelationshipGroup[]) {
    const showGroupTitle = groups.length > 1;

    return html`
      <div class="group-stack">
        ${groups.map((group) => html`
          <div class="group">
            ${showGroupTitle ? html`<div class="group-title">${group.label}</div>` : nothing}
            <ul class="relationship-list">
              ${group.nodes.map((node) => this.renderRelationshipItem(node))}
            </ul>
          </div>
        `)}
      </div>
    `;
  }

  private renderRelationshipItem(node: TokenRelationshipNode) {
    if (this.interactive) {
      return html`
        <li class="relationship-item">
          <button
            class="relationship-button"
            type="button"
            aria-label=${`Open ${node.path}`}
            @click=${() => this.openRelationship(node.path)}
            @keydown=${(event: KeyboardEvent) => this.onRelationshipKeyDown(event, node.path)}>
            <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
            <span>${node.path}</span>
          </button>
        </li>
      `;
    }

    return html`
      <li class="relationship-item">
        <div class="relationship-label">
          <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
          <span> ${node.path}</span>
        </div>
      </li>
    `;
  }

  private onRelationshipKeyDown(event: KeyboardEvent, path: string) {
    if (event.key !== " " && event.key !== "Spacebar") {
      return;
    }

    event.preventDefault();
    this.openRelationship(path);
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
}

customElements.define("theme-token-relationships", TokenRelationshipsElement);
