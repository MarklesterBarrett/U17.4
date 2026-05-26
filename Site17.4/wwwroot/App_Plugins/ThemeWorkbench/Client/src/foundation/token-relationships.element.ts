import { css, html, LitElement, nothing, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type { TokenRelationshipModel, TokenRelationshipNode } from "../shared/token-types";

export class TokenRelationshipsElement extends LitElement {
  static properties = {
    heading: { type: String },
    model: { attribute: false },
    emptyMessage: { type: String }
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

    .graph {
      display: grid;
      gap: 1rem;
    }

    .root-wrap {
      display: flex;
      justify-content: center;
    }

    .root-wrap::after {
      content: "";
      width: 1px;
      height: 1rem;
      margin: 0 auto;
      background: #d8dbe1;
      display: block;
    }

    .root-stack {
      display: grid;
      justify-items: center;
      gap: 0;
    }

    .groups {
      display: grid;
      gap: 0.9rem;
    }

    .group {
      display: grid;
      gap: 0.65rem;
    }

    .group-title {
      display: inline-flex;
      align-items: center;
      width: fit-content;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      background: #f3f5f8;
      color: #435066;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      text-transform: uppercase;
    }

    .tree,
    .subtree,
    .list-tree {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .tree {
      display: grid;
      gap: 0.75rem;
    }

    .subtree {
      display: grid;
      gap: 0.75rem;
      margin-top: 0.75rem;
      margin-left: 1rem;
      padding-left: 1rem;
      border-left: 1px solid #d8dbe1;
    }

    .node {
      display: grid;
      gap: 0.75rem;
    }

    .node-card {
      display: grid;
      gap: 0.25rem;
      padding: 0.8rem 0.9rem;
      border: 1px solid #e4e8ee;
      border-radius: 0.75rem;
      background: #fff;
    }

    .node-card--root {
      min-width: min(100%, 18rem);
      background: #f8fafc;
      border-color: #d8dbe1;
    }

    .node-title {
      color: #172033;
      font-size: 0.95rem;
      font-weight: 700;
      line-height: 1.35;
      overflow-wrap: anywhere;
    }

    .node-meta {
      color: #5f6876;
      font-size: 0.82rem;
      line-height: 1.35;
    }

    .list {
      display: grid;
      gap: 0.75rem;
    }

    .list-title {
      margin: 0;
      font-size: 0.88rem;
      font-weight: 700;
      color: #172033;
    }

    .list-tree {
      display: grid;
      gap: 0.85rem;
    }

    .list-node {
      display: grid;
      gap: 0.35rem;
    }

    .list-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem 0.5rem;
      color: #172033;
      line-height: 1.4;
    }

    .list-path {
      color: #5f6876;
      font-size: 0.82rem;
      overflow-wrap: anywhere;
    }

    @media (min-width: 900px) {
      .graph {
        grid-template-columns: minmax(0, 1.35fr) minmax(16rem, 0.95fr);
        align-items: start;
      }

      .list {
        padding-left: 1rem;
        border-left: 1px solid #eceef2;
      }
    }
  `;

  declare heading: string;
  declare model?: TokenRelationshipModel;
  declare emptyMessage: string;

  constructor() {
    super();
    this.heading = "Relationships";
    this.model = undefined;
    this.emptyMessage = "No references found.";
  }

  render() {
    return html`
      <section class="section" aria-label=${this.heading}>
        <div class="section-header">
          <h4 class="section-title">${this.heading}</h4>
          <p class="section-copy">
            ${this.model?.totalCount
        ? `Reference graph for ${this.model.rootLabel}.`
        : this.emptyMessage}
          </p>
        </div>
        ${this.model?.totalCount ? this.renderGraph(this.model) : nothing}
      </section>
    `;
  }

  private renderGraph(model: TokenRelationshipModel) {
    return html`
      <div class="graph">
        <div>
          <div class="root-stack">
            <div class="root-wrap">
              ${this.renderNodeCard(model.rootLabel, model.rootCategory, "Source")}
            </div>
          </div>
          <div class="groups">
            ${model.groups.map(
      (group) => html`
                <div class="group">
                  <div class="group-title">${group.label}</div>
                  <ul class="tree">
                    ${group.nodes.map((node) => this.renderNode(node))}
                  </ul>
                </div>
              `,
    )}
          </div>
        </div>
        <div class="list">
          <p class="list-title">Reference list</p>
          <ul class="list-tree">
            ${model.groups.map(
      (group) => html`
                <li class="list-node">
                  <div class="group-title">${group.label}</div>
                  <ul class="subtree">
                    ${group.nodes.map((node) => this.renderListNode(node))}
                  </ul>
                </li>
              `,
    )}
          </ul>
        </div>
      </div>
    `;
  }

  private renderNode(node: TokenRelationshipNode): TemplateResult {
    return html`
      <li class="node">
        ${this.renderNodeCard(node.label, node.category, node.dependencyState)}
        ${node.children.length > 0
        ? html`
              <ul class="subtree">
                ${node.children.map((child) => this.renderNode(child))}
              </ul>
            `
        : nothing}
      </li>
    `;
  }

  private renderListNode(node: TokenRelationshipNode): TemplateResult {
    return html`
      <li class="list-node">
        <div class="list-row">
          <strong>${node.label}</strong>
          <span>${node.category}</span>
          <span>${node.dependencyState}</span>
        </div>
        <div class="list-path">${node.path}</div>
        ${node.children.length > 0
        ? html`
              <ul class="subtree">
                ${node.children.map((child) => this.renderListNode(child))}
              </ul>
            `
        : nothing}
      </li>
    `;
  }

  private renderNodeCard(label: string, category: string, state: string): TemplateResult {
    return html`
      <div class=${`node-card ${state === "Source" ? "node-card--root" : ""}`}>
        <div class="node-title">${label}</div>
        <div class="node-meta">${category} · ${state}</div>
      </div>
    `;
  }
}

customElements.define("theme-token-relationships", TokenRelationshipsElement);
