import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type { PrimitiveType, TokenListItem, UnifiedTokenListItem } from "../shared/token-types";
import { renderBorderPreview } from "../foundation/primitive-preview/border-preview";
import { renderColorPreview } from "../foundation/primitive-preview/color-preview";
import { renderDimensionPreview } from "../foundation/primitive-preview/dimension-preview";
import { renderDurationPreview } from "../foundation/primitive-preview/duration-preview";
import { renderFontFamilyPreview } from "../foundation/primitive-preview/font-family-preview";
import { renderFontWeightPreview } from "../foundation/primitive-preview/font-weight-preview";
import { renderNumberPreview } from "../foundation/primitive-preview/number-preview";
import { renderShadowPreview } from "../foundation/primitive-preview/shadow-preview";
import { renderTypographyPreview } from "../foundation/primitive-preview/typography-preview";

const PRIMITIVE_TOKEN_ICON = "/App_Plugins/ThemeWorkbench/assets/token-kind-primitive.svg";
const SEMANTIC_TOKEN_ICON = "/App_Plugins/ThemeWorkbench/assets/token-kind-semantic.svg";

type TokenListSortColumn = "name" | "type" | "value" | "relationships";
type TokenListSortDirection = "asc" | "desc";
type TokenKindFilter = "all" | "primitive" | "semantic";
type TokenCategoryFilter = "all" | PrimitiveType;

export class TokenListElement extends LitElement {
  static properties = {
    items: { attribute: false },
    isLoading: { type: Boolean },
    errorMessage: { type: String },
    searchTerm: { state: true },
    kindFilter: { state: true },
    categoryFilter: { state: true },
    sortColumn: { state: true },
    sortDirection: { state: true },
    hasActiveSort: { state: true },
    createMenuOpen: { state: true },
    createMenuFocusIndex: { state: true }
  };

  static styles = css`
    :host {
      display: block;
    }

    .stack {
      display: grid;
      gap: 1rem;
    }

    .toolbar {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) 9rem 12rem;
      gap: 1rem;
      align-items: center;
    }

    .create-wrap {
      position: relative;
      justify-self: start;
      z-index: 20;
    }

    .create-button {
      min-width: 8rem;
    }

    .create-button__content {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .create-button__chevron {
      width: 0.875rem;
      height: 0.875rem;
      display: inline-flex;
      flex: 0 0 auto;
    }

    .create-button__chevron svg {
      transform: rotate(-90deg);
      transform-origin: 50% 50%;
      transition: transform 100ms cubic-bezier(0.1, 0, 0.9, 1);
      width: 100%;
      height: 100%;
    }

    .create-button[aria-expanded="true"] .create-button__chevron svg {
      transform: rotate(0deg);
    }

    .create-menu {
      position: absolute;
      top: calc(100% + 0.35rem);
      left: 0;
      z-index: 1000;
      min-width: 12rem;
      padding: 0.35rem;
      border: 1px solid #d8d7d9;
      border-radius: 0.375rem;
      background: #fff;
      box-shadow: 0 8px 20px rgba(23, 32, 51, 0.08);
    }

    .create-menu button {
      width: 100%;
      padding: 0.6rem 0.75rem;
      border: 0;
      border-radius: 0.25rem;
      background: transparent;
      color: #172033;
      text-align: left;
      cursor: pointer;
      font: inherit;
    }

    .create-menu button:hover,
    .create-menu button:focus-visible {
      background: #f6f7f9;
      outline: none;
    }

    .filter-group {
      display: inline-grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      align-items: stretch;
      width: 100%;
      border: 1px solid #d8d7d9;
      border-radius: 0.25rem;
      background: #fff;
      overflow: hidden;
    }

    .control {
      min-width: 0;
    }

    .collection-box {
      overflow: hidden;
      --uui-box-default-padding: 0;
    }

    uui-input,
    uui-select {
      height: 100%;
      width: 100%;
      --uui-color-border-standalone: transparent;
      --uui-select-border-color: transparent;
      --uui-input-border-color: transparent;
      --uui-color-border-emphasis: transparent;
    }

    uui-input::part(input),
    uui-select::part(select) {
      border: 0;
      border-radius: 0;
      background: #fff;
      min-height: 2.5rem;
      box-shadow: none;
    }

    .table-wrap {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    th,
    td {
      padding: 0 1rem;
      border-top: 1px solid #eceef2;
      vertical-align: middle;
      text-align: left;
      font-size: 1rem;
      height: 52px;
    }

    tbody tr:first-child td {
      border-top: 0;
    }

    tbody tr {
      cursor: pointer;
    }

    tbody tr:hover td,
    tbody tr:focus-within td {
      background: #fbfcfd;
    }

    tbody tr:focus-visible {
      outline: 2px solid var(--uui-color-interactive-emphasis, #2152a3);
      outline-offset: -2px;
    }

    th {
      color: #172033;
      background: #f6f7f9;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      white-space: nowrap;
      padding: 0 15px;
    }

    th.preview-column {
      width: 4.25rem;
    }

    th.name-column {
      width: 24%;
    }

    th.type-column {
      width: 13rem;
    }

    th.value-column {
      width: auto;
    }

    th.usage-column {
      width: 9.5rem;
    }

    th.actions-column {
      width: 4.75rem;
      text-align: right;
    }

    .sort-button {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 15px 3px;
      border: 0;
      background: none;
      color: #060606;
      font-size: 14px;
      font-weight: 700;
      font-family: arial, sans-serif;
      cursor: pointer;
      width: 100%;
      justify-content: space-between;
    }

    .sort-indicator {
      color: #060606;
      width: 20px;
      height: 20px;
      flex: 0 0 auto;
    }

    .preview-cell,
    .name-cell,
    .type-cell,
    .value-cell,
    .usage-cell {
      min-width: 0;
    }

    .token-name {
      display: grid;
      gap: 0;
    }

    .token-name__path {
      color: #060606;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 19px;
      overflow-wrap: anywhere;
    }

    .type-inline {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }

    .type-icon {
      width: 1rem;
      height: 1rem;
      flex: 0 0 auto;
      display: block;
    }

    .type-copy {
      color: #172033;
      font-size: 0.875rem;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .value-wrap {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
      width: 100%;
    }

    .preview-wrap {
      flex: 0 0 auto;
      width: 2.8125rem;
      height: 2.8125rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .value-copy {
      flex: 1 1 auto;
      min-width: 0;
    }

    .value-text {
      display: block;
      min-width: 0;
      color: #060606;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 21px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: normal;
    }

    .reference {
      color: #5f6876;
    }

    .primitive-preview {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .primitive-preview--color {
      width: 36px;
      height: 36px;
      border-radius: 9999px;
      border: 1px solid #c9ced8;
      background: var(--swatch, transparent);
    }

    .primitive-preview--stack {
      display: grid;
      align-content: center;
      justify-items: center;
      gap: 0.1rem;
      color: #172033;
      text-align: center;
      line-height: 1.15;
    }

    .primitive-preview__sample {
      font-size: 1.5rem;
      line-height: 1.15;
    }

    .primitive-preview__sample--number {
      font-size: 1rem;
      font-weight: 700;
    }

    .primitive-preview--duration {
      gap: 0.3rem;
      color: #172033;
      justify-content: flex-start;
      font-size: 0.9rem;
      line-height: 1.15;
      white-space: nowrap;
    }

    .primitive-preview__glyph {
      width: 2.5rem;
      height: 2.5rem;
      color: #5f6876;
    }

    .primitive-preview--dimension,
    .primitive-preview--shadow,
    .primitive-preview--border,
    .primitive-preview--typography {
      justify-content: center;
    }

    .primitive-preview__shadow-tile,
    .primitive-preview__border-tile {
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: #ffffff;
      box-sizing: border-box;
    }

    .primitive-preview__shadow-tile {
      border: 1px solid #d8dbe1;
    }

    .primitive-preview__typography-sample {
      font-size: 1.4rem;
      line-height: 1.15;
      color: #172033;
    }

    .semantic-indicator {
      color: #5f6876;
      font-size: 1rem;
      line-height: 1;
    }

    .usage-wrap {
      display: inline-flex;
      align-items: center;
      min-width: 0;
    }

    .relationship-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 1.75rem;
      padding: 0.2rem 0.65rem;
      border: 1px solid transparent;
      border-radius: 999px;
      background: #f3f5f8;
      color: #435066;
      font-size: 0.78rem;
      font-weight: 700;
      line-height: 1.2;
      white-space: nowrap;
    }

    button.relationship-chip {
      cursor: pointer;
      font: inherit;
    }

    button.relationship-chip:hover,
    button.relationship-chip:focus-visible {
      border-color: #c9d2df;
      background: #edf2f8;
      color: #172033;
      outline: none;
    }

    .action-bar {
      display: flex;
      align-items: center;
      justify-content: end;
      gap: 0.125rem;
      width: 100%;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    tbody tr:hover .action-bar,
    tbody tr:focus-within .action-bar {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    .action-button {
      --uui-button-padding-left-factor: 0.5;
      --uui-button-padding-right-factor: 0.5;
      min-width: 2rem;
    }

    .action-icon {
      width: 1rem;
      height: 1rem;
      display: inline-block;
    }

    .actions {
      display: flex;
      justify-content: end;
      align-items: center;
      min-width: 4.75rem;
    }

    .state {
      display: grid;
      gap: 0.75rem;
      padding: 1.5rem;
      justify-items: start;
    }

    .state-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      color: #172033;
    }

    .state-copy {
      margin: 0;
      color: #5f6876;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 900px) {
      .toolbar {
        grid-template-columns: 1fr;
      }

      .filter-group {
        width: 100%;
      }

      th,
      td {
        padding: 0.65rem 0.75rem;
      }
    }
  `;

  declare items: UnifiedTokenListItem[];
  declare isLoading: boolean;
  declare errorMessage: string;
  declare searchTerm: string;
  declare kindFilter: TokenKindFilter;
  declare categoryFilter: TokenCategoryFilter;
  declare sortColumn: TokenListSortColumn;
  declare sortDirection: TokenListSortDirection;
  declare hasActiveSort: boolean;
  declare createMenuOpen: boolean;
  declare createMenuFocusIndex: number;

  constructor() {
    super();
    this.items = [];
    this.isLoading = false;
    this.errorMessage = "";
    this.searchTerm = "";
    this.kindFilter = "all";
    this.categoryFilter = "all";
    this.sortColumn = "name";
    this.sortDirection = "asc";
    this.hasActiveSort = false;
    this.createMenuOpen = false;
    this.createMenuFocusIndex = -1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.onDocumentPointerDown);
  }

  override disconnectedCallback(): void {
    document.removeEventListener("pointerdown", this.onDocumentPointerDown);
    super.disconnectedCallback();
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has("createMenuOpen") && this.createMenuOpen) {
      this.updateComplete.then(() => this.focusCreateMenuItem(this.createMenuFocusIndex >= 0 ? this.createMenuFocusIndex : 0));
    }
  }

  private emit(name: string, detail?: unknown) {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  private openEdit(item: UnifiedTokenListItem) {
    this.emit("edit-token", item);
  }

  private openDelete(event: Event, item: UnifiedTokenListItem) {
    event.stopPropagation();
    if (item.kind === "primitive" && item.primitive) {
      this.emit("delete-primitive", item.primitive);
    }
  }

  private openRelationships(event: Event, item: UnifiedTokenListItem) {
    event.stopPropagation();
    this.emit("open-token-relationships", {
      item,
      origin: event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    });
  }

  private onRowKeyDown(event: KeyboardEvent, item: UnifiedTokenListItem) {
    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    this.openEdit(item);
  }

  private onSearchInput(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
  }

  private onTypeFilterChange(event: Event) {
    this.kindFilter = (event.target as HTMLInputElement).value as TokenKindFilter;
  }

  private onCategoryFilterChange(event: Event) {
    this.categoryFilter = (event.target as HTMLInputElement).value as TokenCategoryFilter;
  }

  private clearSearch() {
    this.searchTerm = "";
    this.kindFilter = "all";
    this.categoryFilter = "all";
  }

  private toggleSort(column: TokenListSortColumn) {
    if (this.sortColumn === column) {
      this.sortDirection = this.hasActiveSort && this.sortDirection === "asc" ? "desc" : "asc";
      this.hasActiveSort = true;
      return;
    }

    this.sortColumn = column;
    this.sortDirection = "asc";
    this.hasActiveSort = true;
  }

  private toggleCreateMenu() {
    if (this.createMenuOpen) {
      this.closeCreateMenu();
      return;
    }

    this.openCreateMenu(0);
  }

  private closeCreateMenu() {
    this.createMenuOpen = false;
    this.createMenuFocusIndex = -1;
  }

  private openCreateMenu(focusIndex = 0) {
    this.createMenuOpen = true;
    this.createMenuFocusIndex = focusIndex;
  }

  private createPrimitive() {
    this.closeCreateMenu();
    this.emit("add-primitive");
    this.focusCreateButton();
  }

  private createSemantic() {
    this.closeCreateMenu();
    this.emit("add-semantic");
    this.focusCreateButton();
  }

  private get filteredItems(): UnifiedTokenListItem[] {
    const query = this.searchTerm.trim().toLowerCase();

    return this.items.filter((item) => {
      if (this.kindFilter === "primitive" && item.kind !== "primitive") {
        return false;
      }

      if (this.kindFilter === "semantic" && item.kind !== "semantic") {
        return false;
      }

      if (this.categoryFilter !== "all" && item.tokenType !== this.categoryFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [
        item.label,
        item.path,
        item.kind,
        item.tokenTypeLabel,
        item.value,
        item.resolvedValue,
        item.dependencies.join(" ")
      ].join(" ").toLowerCase();

      return haystack.includes(query);
    });
  }

  private get visibleItems(): UnifiedTokenListItem[] {
    const items = [...this.filteredItems];
    if (this.hasActiveSort) {
      items.sort((left, right) => this.compareItems(left, right));
    }
    return items;
  }

  private compareItems(left: UnifiedTokenListItem, right: UnifiedTokenListItem): number {
    const direction = this.sortDirection === "asc" ? 1 : -1;

    switch (this.sortColumn) {
      case "type":
        return direction * compareText(left.tokenTypeLabel, right.tokenTypeLabel, left.path, right.path);
      case "value":
        return direction * compareText(getDisplayValue(left), getDisplayValue(right), left.path, right.path);
      case "relationships":
        return direction * compareUsage(left, right);
      case "name":
      default:
        return direction * compareText(left.path, right.path, left.label, right.label);
    }
  }

  private renderPreview(item: UnifiedTokenListItem) {
    if (item.kind === "semantic") {
      if (isHexColor(item.resolvedValue)) {
        return renderColorPreview(item.resolvedValue);
      }

      return html`<span class="semantic-indicator" aria-hidden="true">&#8599;</span>`;
    }

    const primitive = item.primitive;
    if (!primitive) {
      return nothing;
    }

    if (primitive.type === "fontWeight") {
      return renderFontWeightPreview(primitive.value);
    }

    if (primitive.type === "fontFamily") {
      return renderFontFamilyPreview(primitive.value);
    }

    if (primitive.type === "number") {
      return renderNumberPreview(primitive.value);
    }

    if (primitive.type === "duration") {
      return renderDurationPreview(primitive.value, primitive.unit);
    }

    if (primitive.type === "dimension") {
      return renderDimensionPreview();
    }

    if (primitive.type === "shadow") {
      return renderShadowPreview(primitive.shadow);
    }

    if (primitive.type === "border") {
      return renderBorderPreview(primitive.border, primitive.resolvedValue);
    }

    if (primitive.type === "typography") {
      return renderTypographyPreview(primitive.typography, primitive.resolvedValue);
    }

    return renderColorPreview(primitive.value);
  }

  private renderType(item: UnifiedTokenListItem) {
    const iconSource = item.kind === "primitive" ? PRIMITIVE_TOKEN_ICON : SEMANTIC_TOKEN_ICON;
    const kindLabel = item.kind === "primitive" ? "Primitive token" : "Semantic token";

    return html`
      <div class="type-inline" title=${`${kindLabel}: ${item.tokenTypeLabel}`}>
        <img class="type-icon" src=${iconSource} alt="" aria-hidden="true" />
        <span class="type-copy">${item.tokenTypeLabel}</span>
      </div>
    `;
  }

  private renderStatus(item: UnifiedTokenListItem) {
    const usageCount = item.usageCount ?? 0;

    if (usageCount === 0) {
      return html`
        <div class="usage-wrap">
          <span class="relationship-chip">Unused</span>
        </div>
      `;
    }

    return html`
      <div class="usage-wrap">
        <button
          class="relationship-chip"
          type="button"
          title=${`Show tokens that use ${item.path}`}
          aria-label=${`Show ${usageCount} token${usageCount === 1 ? "" : "s"} using ${item.path}`}
          @click=${(event: Event) => this.openRelationships(event, item)}
          @keydown=${(event: KeyboardEvent) => event.stopPropagation()}>
          Used by ${usageCount}
        </button>
      </div>
    `;
  }

  private renderActions(item: UnifiedTokenListItem) {
    if (item.kind !== "primitive") {
      return html`<div class="actions"></div>`;
    }

    return html`
      <uui-action-bar class="action-bar">
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Edit token"
          title="Edit"
          aria-label="Edit token"
          @click=${(event: Event) => {
            event.stopPropagation();
            this.openEdit(item);
          }}
          @keydown=${(event: KeyboardEvent) => event.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-edit" aria-hidden="true"></uui-icon>
        </uui-button>
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Delete token"
          title="Delete"
          aria-label="Delete token"
          @click=${(event: Event) => this.openDelete(event, item)}
          @keydown=${(event: KeyboardEvent) => event.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-remove" aria-hidden="true"></uui-icon>
        </uui-button>
      </uui-action-bar>
    `;
  }

  private renderSortHeader(label: string, column: TokenListSortColumn, className: string) {
    const isActive = this.hasActiveSort && this.sortColumn === column;
    const ariaSort = isActive
      ? this.sortDirection === "asc"
        ? "ascending"
        : "descending"
      : "none";

    return html`
      <th class=${className} scope="col" aria-sort=${ariaSort}>
        <button class="sort-button" type="button" @click=${() => this.toggleSort(column)}>
          <span>${label}</span>
          <span class="sort-indicator" aria-hidden="true">${renderSortArrow(isActive ? this.sortDirection : null)}</span>
          <span class="sr-only">Sort by ${label}. Current order ${ariaSort}.</span>
        </button>
      </th>
    `;
  }

  private renderToolbar() {
    const kindOptions = [
      { name: "All", value: "all", selected: this.kindFilter === "all" },
      { name: "Primitive", value: "primitive", selected: this.kindFilter === "primitive" },
      { name: "Semantic", value: "semantic", selected: this.kindFilter === "semantic" }
    ];

    const categoryOptions = [
      { name: "All", value: "all", selected: this.categoryFilter === "all" },
      { name: "Color", value: "color", selected: this.categoryFilter === "color" },
      { name: "Typography", value: "typography", selected: this.categoryFilter === "typography" },
      { name: "Shadow", value: "shadow", selected: this.categoryFilter === "shadow" },
      { name: "Border", value: "border", selected: this.categoryFilter === "border" },
      { name: "Dimension", value: "dimension", selected: this.categoryFilter === "dimension" },
      { name: "Duration", value: "duration", selected: this.categoryFilter === "duration" },
      { name: "Number", value: "number", selected: this.categoryFilter === "number" },
      { name: "Font Family", value: "fontFamily", selected: this.categoryFilter === "fontFamily" },
      { name: "Font Weight", value: "fontWeight", selected: this.categoryFilter === "fontWeight" }
    ];

    return html`
      <div class="toolbar">
        <div class="create-wrap">
          <uui-button
            id="token-create-button"
            class="create-button"
            look="outline"
            aria-haspopup="menu"
            aria-expanded=${this.createMenuOpen ? "true" : "false"}
            aria-controls="token-create-menu"
            @click=${() => this.toggleCreateMenu()}
            @keydown=${(event: KeyboardEvent) => this.onCreateButtonKeyDown(event)}>
            <span class="create-button__content">
              <span>Create</span>
              <span class="create-button__chevron" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m4 9 8 8 8-8"></path>
                </svg>
              </span>
            </span>
          </uui-button>
          ${this.createMenuOpen ? html`
            <div
              id="token-create-menu"
              class="create-menu"
              role="menu"
              aria-labelledby="token-create-button"
              @keydown=${(event: KeyboardEvent) => this.onCreateMenuKeyDown(event)}>
              <button
                type="button"
                role="menuitem"
                tabindex=${this.createMenuFocusIndex === 0 ? "0" : "-1"}
                @click=${() => this.createPrimitive()}>
                Primitive token
              </button>
              <button
                type="button"
                role="menuitem"
                tabindex=${this.createMenuFocusIndex === 1 ? "0" : "-1"}
                @click=${() => this.createSemantic()}>
                Semantic token
              </button>
            </div>
          ` : nothing}
        </div>
        <div class="filter-group">
          <div class="control">
            <uui-input
              id="token-search"
              type="search"
              label="Filter tokens"
              placeholder="Type to filter..."
              .value=${this.searchTerm}
              @input=${(event: Event) => this.onSearchInput(event)}>
            </uui-input>
          </div>
        </div>
        <div class="control">
          <uui-select
            id="token-kind-filter"
            label="Filter by token type"
            .options=${kindOptions}
            @change=${(event: Event) => this.onTypeFilterChange(event)}>
          </uui-select>
        </div>
        <div class="control">
          <uui-select
            id="token-category-filter"
            label="Filter by category"
            .options=${categoryOptions}
            @change=${(event: Event) => this.onCategoryFilterChange(event)}>
          </uui-select>
        </div>
      </div>
    `;
  }

  private renderEmptyState() {
    return html`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No tokens yet.</p>
          <p class="state-copy">Create a primitive token or add a semantic token.</p>
        </div>
      </uui-box>
    `;
  }

  private renderNoResultsState() {
    return html`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No tokens match your search.</p>
          <uui-button look="secondary" @click=${() => this.clearSearch()}>
            Clear search
          </uui-button>
        </div>
      </uui-box>
    `;
  }

  private renderErrorState() {
    return html`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">Could not load tokens.</p>
          <uui-button look="secondary" @click=${() => this.emit("retry-load")}>
            Retry
          </uui-button>
        </div>
      </uui-box>
    `;
  }

  private renderLoadingState() {
    return html`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-copy">Loading tokens...</p>
        </div>
      </uui-box>
    `;
  }

  private renderTable() {
    return html`
      <uui-box class="collection-box">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th class="preview-column" scope="col"><span class="sr-only">Preview</span></th>
                ${this.renderSortHeader("Name", "name", "name-column")}
                ${this.renderSortHeader("Type", "type", "type-column")}
                ${this.renderSortHeader("Value", "value", "value-column")}
                ${this.renderSortHeader("Relationships", "relationships", "usage-column")}
                <th class="actions-column" scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${this.visibleItems.map((item) => html`
                <tr
                  tabindex="0"
                  @click=${() => this.openEdit(item)}
                  @keydown=${(event: KeyboardEvent) => this.onRowKeyDown(event, item)}>
                  <td class="preview-cell">
                    <div class="preview-wrap">${this.renderPreview(item)}</div>
                  </td>
                  <td class="name-cell">
                    <div class="token-name">
                      <div class="token-name__path">${item.path}</div>
                    </div>
                  </td>
                  <td class="type-cell">${this.renderType(item)}</td>
                  <td class="value-cell">
                    <div class="value-wrap">
                      <div class="value-copy">
                        <span class="value-text">${renderValueText(item)}</span>
                      </div>
                    </div>
                  </td>
                  <td class="usage-cell">${this.renderStatus(item)}</td>
                  <td><div class="actions">${this.renderActions(item)}</div></td>
                </tr>
              `)}
            </tbody>
          </table>
        </div>
      </uui-box>
    `;
  }

  render() {
    return html`
      <div class="stack">
        ${this.renderToolbar()}
        ${this.isLoading
          ? this.renderLoadingState()
          : this.errorMessage
            ? this.renderErrorState()
            : this.items.length === 0
              ? this.renderEmptyState()
              : this.visibleItems.length === 0
                ? this.renderNoResultsState()
                : this.renderTable()}
      </div>
    `;
  }

  private onCreateButtonKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.openCreateMenu(0);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.openCreateMenu(1);
    }
  }

  private onCreateMenuKeyDown(event: KeyboardEvent) {
    if (!this.createMenuOpen) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      this.closeCreateMenu();
      this.focusCreateButton();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      this.moveCreateMenuFocus(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.moveCreateMenuFocus(-1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      this.focusCreateMenuItem(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      this.focusCreateMenuItem(1);
    }
  }

  private moveCreateMenuFocus(delta: number) {
    const itemCount = 2;
    const nextIndex = this.createMenuFocusIndex < 0
      ? 0
      : (this.createMenuFocusIndex + delta + itemCount) % itemCount;
    this.focusCreateMenuItem(nextIndex);
  }

  private focusCreateMenuItem(index: number) {
    this.createMenuFocusIndex = index;
    const menuItems = this.getCreateMenuItems();
    const nextItem = menuItems[index];
    nextItem?.focus();
  }

  private focusCreateButton() {
    const button = this.renderRoot.querySelector<HTMLElement>("#token-create-button");
    button?.focus();
  }

  private getCreateMenuItems(): HTMLButtonElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLButtonElement>(".create-menu button[role='menuitem']"));
  }

  private onDocumentPointerDown = (event: PointerEvent) => {
    if (!this.createMenuOpen) {
      return;
    }

    const path = event.composedPath();
    const clickedInside = path.some((node) => node === this || (node instanceof Element && !!node.closest?.(".create-wrap")));
    if (!clickedInside) {
      this.closeCreateMenu();
    }
  };
}

customElements.define("theme-token-list", TokenListElement);

function renderValueText(item: UnifiedTokenListItem) {
  if (item.kind === "semantic") {
    return html`<span class="reference">&#8594;</span> ${formatReferenceValue(item.value)}`;
  }

  return getDisplayValue(item);
}

function formatReferenceValue(value: string): string {
  const match = value.match(/^\{([^}]+)\}$/);
  return match ? match[1] : value;
}

function getDisplayValue(item: UnifiedTokenListItem): string {
  if (item.kind === "semantic") {
    return formatReferenceValue(item.value);
  }

  const primitive = item.primitive;
  if (!primitive) {
    return item.value;
  }

  if (primitive.type === "shadow") {
    return primitive.value;
  }

  if (primitive.type === "border") {
    return primitive.resolvedValue || primitive.value;
  }

  if (primitive.type === "typography") {
    return primitive.value;
  }

  return (primitive.type === "duration" || primitive.type === "dimension") && primitive.unit
    ? `${primitive.value}${primitive.unit}`
    : primitive.value;
}

function compareText(left: string, right: string, leftTieBreaker: string, rightTieBreaker: string): number {
  const primary = left.localeCompare(right, undefined, { sensitivity: "base", numeric: true });
  if (primary !== 0) {
    return primary;
  }

  return leftTieBreaker.localeCompare(rightTieBreaker, undefined, { sensitivity: "base", numeric: true });
}

function compareUsage(left: UnifiedTokenListItem, right: UnifiedTokenListItem): number {
  const leftCount = left.usageCount ?? 0;
  const rightCount = right.usageCount ?? 0;

  if (leftCount !== rightCount) {
    return rightCount - leftCount;
  }

  return compareText(left.path, right.path, left.label, right.label);
}

function renderSortArrow(direction: TokenListSortDirection | null) {
  if (direction === "asc") {
    return html`
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3.5 5 6 2.5 8.5 5"></path>
      </svg>
    `;
  }

  if (direction === "desc") {
    return html`
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3.5 7 6 9.5 8.5 7"></path>
      </svg>
    `;
  }

  return html`
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.4">
      <path d="M4.5 4 6 2.5 7.5 4"></path>
      <path d="M4.5 8 6 9.5 7.5 8"></path>
    </svg>
  `;
}

function isHexColor(value: string): boolean {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value.trim());
}
