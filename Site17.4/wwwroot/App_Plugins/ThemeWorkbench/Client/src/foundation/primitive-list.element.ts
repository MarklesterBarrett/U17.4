import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type { TokenListItem } from "../shared/token-types";
import { getPrimitiveDisplayLabel } from "../shared/primitive-alias";
import { renderBorderPreview } from "./primitive-preview/border-preview";
import { renderColorPreview } from "./primitive-preview/color-preview";
import { renderDimensionPreview } from "./primitive-preview/dimension-preview";
import { renderDurationPreview } from "./primitive-preview/duration-preview";
import { renderFontFamilyPreview } from "./primitive-preview/font-family-preview";
import { renderFontWeightPreview } from "./primitive-preview/font-weight-preview";
import { renderNumberPreview } from "./primitive-preview/number-preview";
import { renderShadowPreview } from "./primitive-preview/shadow-preview";
import { renderTypographyPreview } from "./primitive-preview/typography-preview";

type PrimitiveListSortColumn = "token" | "value" | "status";
type PrimitiveListSortDirection = "asc" | "desc";
type PrimitiveListTypeFilter = "all" | TokenListItem["type"];

export class PrimitiveListElement extends LitElement {
  static properties = {
    items: { attribute: false },
    isLoading: { type: Boolean },
    errorMessage: { type: String },
    searchTerm: { state: true },
    typeFilter: { state: true },
    sortColumn: { state: true },
    sortDirection: { state: true },
    hasActiveSort: { state: true }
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
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .toolbar-action {
      flex: 0 0 auto;
      min-width: 0;
    }

    .filter-group {
      display: inline-grid;
      grid-template-columns: minmax(0, 1fr) 9.5rem;
      gap: 0;
      align-items: stretch;
      justify-content: end;
      margin-left: auto;
      width: clamp(30rem, 42vw, 35rem);
      border: 1px solid #d8d7d9;
      border-radius: 0.25rem;
      background: #fff;
      overflow: hidden;
    }

    .control {
      min-width: 0;
    }

    .control--search {
      border: none;
    }

    .filter-group:focus-within {
      border-color: var(--uui-color-interactive-emphasis, #2152a3);
      box-shadow: 0 0 0 1px var(--uui-color-interactive-emphasis, #2152a3);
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

    uui-input::part(input) {
      -webkit-box-shadow: 0 0 0 1000px #fff inset;
      box-shadow: 0 0 0 1000px #fff inset;
    }

    uui-input::part(input):-webkit-autofill,
    uui-input::part(input):-webkit-autofill:hover,
    uui-input::part(input):-webkit-autofill:focus {
      -webkit-text-fill-color: #172033;
      -webkit-box-shadow: 0 0 0 1000px #fff inset;
      box-shadow: 0 0 0 1000px #fff inset;
      transition: background-color 9999s ease-in-out 0s;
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
      height: 54px;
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

    th.token-column {
      width: 30%;
    }

    th.value-column {
      width: auto;
    }

    th.status-column {
      width: 11rem;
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
      font-weight: bold;
      font-family: arial, sans-serif;
      cursor: pointer;
      width: 100%;
      justify-content: space-between;
    }

    .sort-button:hover,
    .sort-button:focus-visible {
      color: #060606;
      outline: none;
    }

    .sort-indicator {
      color: #060606;
      width: 20px;
      height: 20px;
      flex: 0 0 auto;
    }

    .preview {
      width: 2.8125rem;
      height: 2.8125rem;
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .primitive-preview {
      width: 100%;
      height: 100%;
      display: flex;
      flex: 0 0 auto;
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

    .primitive-preview__sample--weight {
      color: #172033;
    }

    .primitive-preview__sample--family {
      max-width: 100%;
    }

    .primitive-preview__sample--number {
      font-size: 1rem;
      font-weight: 700;
    }

    .primitive-preview__meta {
      max-width: 3.25rem;
      color: #5f6876;
      font-size: 10px;
      line-height: 1.15;
      white-space: nowrap;
    }

    .primitive-preview__meta--truncate {
      overflow: hidden;
      text-overflow: ellipsis;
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

    .primitive-preview--dimension {
      justify-content: center;
      color: #5f6876;
    }

    .primitive-preview--shadow {
      justify-content: center;
    }

    .primitive-preview__shadow-tile {
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: #ffffff;
      border: 1px solid #d8dbe1;
    }

    .primitive-preview--border {
      justify-content: center;
    }

    .primitive-preview__border-tile {
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: #ffffff;
      box-sizing: border-box;
    }

    .primitive-preview--typography {
      justify-content: center;
    }

    .primitive-preview__typography-sample {
      font-size: 1.4rem;
      line-height: 1.15;
      color: #172033;
    }

    .token-cell,
    .value-cell {
      min-width: 0;
    }

    .value-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }

    .value-wrap {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
      width: 100%;
    }

    .value-preview {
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

    .token-text,
    .value-text {
      color: #060606;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 21px;
    }

    .token-text {
      overflow-wrap: anywhere;
    }

    .value-text {
      display: block;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      overflow-wrap: normal;
      word-break: normal;
      hyphens: none;
    }

    .primitive-preview__meta,
    .primitive-preview__duration-text {
      overflow-wrap: normal;
      word-break: normal;
      hyphens: none;
    }

    .status-cell {
      white-space: nowrap;
      min-width: 0;
    }

    .status-wrap {
      display: inline-flex;
      align-items: center;
      min-width: 0;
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

    @media (max-width: 767px) {
      .toolbar-action {
        min-width: 0;
      }

      .filter-group {
        grid-template-columns: 1fr;
        width: 100%;
        margin-left: 0;
      }

      .control--search {
        border-right: 0;
        border-bottom: 1px solid #d8dbe1;
      }

      th,
      td {
        padding: 0.65rem 0.75rem;
      }
    }
  `;

  declare items: TokenListItem[];
  declare isLoading: boolean;
  declare errorMessage: string;
  declare searchTerm: string;
  declare typeFilter: PrimitiveListTypeFilter;
  declare sortColumn: PrimitiveListSortColumn;
  declare sortDirection: PrimitiveListSortDirection;
  declare hasActiveSort: boolean;

  constructor() {
    super();
    this.items = [];
    this.isLoading = false;
    this.errorMessage = "";
    this.searchTerm = "";
    this.typeFilter = "all";
    this.sortColumn = "token";
    this.sortDirection = "asc";
    this.hasActiveSort = false;
  }

  private emit(name: string, detail?: unknown) {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  private openEdit(item: TokenListItem) {
    this.emit("edit-primitive", item);
  }

  private openDelete(event: Event, item: TokenListItem) {
    event.stopPropagation();
    this.emit("delete-primitive", item);
  }

  private onRowKeyDown(event: KeyboardEvent, item: TokenListItem) {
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
    const element = event.target as HTMLInputElement;
    this.searchTerm = element.value;
  }

  private onTypeFilterChange(event: Event) {
    const element = event.target as HTMLInputElement;
    this.typeFilter = element.value as PrimitiveListTypeFilter;
  }

  private clearSearch() {
    this.searchTerm = "";
    this.typeFilter = "all";
  }

  private toggleSort(column: PrimitiveListSortColumn) {
    if (this.sortColumn === column) {
      this.sortDirection = this.hasActiveSort && this.sortDirection === "asc" ? "desc" : "asc";
      this.hasActiveSort = true;
      return;
    }

    this.sortColumn = column;
    this.sortDirection = "asc";
    this.hasActiveSort = true;
  }

  private get filteredItems(): TokenListItem[] {
    const query = this.searchTerm.trim().toLowerCase();

    return this.items.filter((item) => {
      if (this.typeFilter !== "all" && item.type !== this.typeFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [
        item.label,
        item.path,
        getPrimitiveDisplayLabel(item.type),
        getDisplayValue(item)
      ].join(" ").toLowerCase();

      return haystack.includes(query);
    });
  }

  private get visibleItems(): TokenListItem[] {
    const items = [...this.filteredItems];
    if (this.hasActiveSort) {
      items.sort((left, right) => this.compareItems(left, right));
    }
    return items;
  }

  private compareItems(left: TokenListItem, right: TokenListItem): number {
    const direction = this.sortDirection === "asc" ? 1 : -1;

    switch (this.sortColumn) {
      case "status":
        return direction * compareStatus(left, right);
      case "value":
        return direction * compareText(getDisplayValue(left), getDisplayValue(right), left.path, right.path);
      case "token":
      default:
        return direction * compareText(left.path, right.path, left.label, right.label);
    }
  }

  private renderPreview(item: TokenListItem) {
    if (item.type === "fontWeight") {
      return renderFontWeightPreview(item.value);
    }

    if (item.type === "fontFamily") {
      return renderFontFamilyPreview(item.value);
    }

    if (item.type === "number") {
      return renderNumberPreview(item.value);
    }

    if (item.type === "duration") {
      return renderDurationPreview(item.value, item.unit);
    }

    if (item.type === "dimension") {
      return renderDimensionPreview();
    }

    if (item.type === "shadow") {
      return renderShadowPreview(item.shadow);
    }

    if (item.type === "border") {
      return renderBorderPreview(item.border, item.resolvedValue);
    }

    if (item.type === "typography") {
      return renderTypographyPreview(item.typography, item.resolvedValue);
    }

    return renderColorPreview(item.value);
  }

  private renderStatus(item: TokenListItem) {
    const usageCount = getUsageCount(item);

    return html`
      <div class="status-wrap">
        ${usageCount > 0
        ? html`<uui-tag look="secondary" color="positive">In use · ${usageCount}</uui-tag>`
        : html`<uui-tag look="secondary" color="default">Unused</uui-tag>`}
      </div>
    `;
  }

  private renderActions(item: TokenListItem) {
    return html`
      <uui-action-bar class="action-bar">
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Edit primitive"
          title="Edit"
          aria-label="Edit primitive"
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
          label="Delete primitive"
          title="Delete"
          aria-label="Delete primitive"
          @click=${(event: Event) => this.openDelete(event, item)}
          @keydown=${(event: KeyboardEvent) => event.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-remove" aria-hidden="true"></uui-icon>
        </uui-button>
      </uui-action-bar>
    `;
  }

  private renderSortHeader(label: string, column: PrimitiveListSortColumn) {
    const isActive = this.hasActiveSort && this.sortColumn === column;
    const ariaSort = isActive
      ? this.sortDirection === "asc"
        ? "ascending"
        : "descending"
      : "none";

    return html`
      <th
        class=${`${column}-column`}
        scope="col"
        aria-sort=${ariaSort}>
        <button
          class="sort-button"
          type="button"
          @click=${() => this.toggleSort(column)}>
          <span>${label}</span>
          <span class="sort-indicator" aria-hidden="true">
            ${renderSortArrow(isActive ? this.sortDirection : null)}
          </span>
          <span class="sr-only">
            Sort by ${label}. Current order ${ariaSort}.
          </span>
        </button>
      </th>
    `;
  }

  private renderToolbar() {
    const typeOptions = [
      { name: "All", value: "all", selected: this.typeFilter === "all" },
      { name: "Color", value: "color", selected: this.typeFilter === "color" },
      { name: "Font Weight", value: "fontWeight", selected: this.typeFilter === "fontWeight" },
      { name: "Font Family", value: "fontFamily", selected: this.typeFilter === "fontFamily" },
      { name: "Number", value: "number", selected: this.typeFilter === "number" },
      { name: "Duration", value: "duration", selected: this.typeFilter === "duration" },
      { name: "Dimension", value: "dimension", selected: this.typeFilter === "dimension" },
      { name: "Shadow", value: "shadow", selected: this.typeFilter === "shadow" },
      { name: "Border", value: "border", selected: this.typeFilter === "border" },
      { name: "Typography", value: "typography", selected: this.typeFilter === "typography" }
    ];

    return html`
      <div class="toolbar">
        <uui-button class="toolbar-action" look="outline" @click=${() => this.emit("add-primitive")}>
          Create primitive
        </uui-button>
        <div class="filter-group">
          <div class="control control--search">
            <uui-input
              id="primitive-search"
              type="search"
              label="Filter primitives"
              placeholder="Type to filter..."
              .value=${this.searchTerm}
              @input=${(event: Event) => this.onSearchInput(event)}>
            </uui-input>
          </div>
          <div class="control">
            <uui-select
              id="primitive-type-filter"
              label="Filter by type"
              .options=${typeOptions}
              @change=${(event: Event) => this.onTypeFilterChange(event)}>
            </uui-select>
          </div>
        </div>
      </div>
    `;
  }

  private renderEmptyState() {
    return html`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No foundation primitives yet.</p>
          <p class="state-copy">Add a primitive to get started.</p>
          <uui-button class="toolbar-action" look="primary" color="positive" @click=${() => this.emit("add-primitive")}>
            Add Primitive
          </uui-button>
        </div>
      </uui-box>
    `;
  }

  private renderNoResultsState() {
    return html`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No primitives match your search.</p>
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
          <p class="state-title">Could not load foundation primitives.</p>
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
          <p class="state-copy">Loading foundation primitives...</p>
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
                ${this.renderSortHeader("Name", "token")}
                ${this.renderSortHeader("Value", "value")}
                ${this.renderSortHeader("Is used", "status")}
                <th class="actions-column" scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${this.visibleItems.map(
      (item) => html`
                  <tr
                    tabindex="0"
                    @click=${() => this.openEdit(item)}
                    @keydown=${(event: KeyboardEvent) => this.onRowKeyDown(event, item)}>
                    <td class="token-cell">
                      <div class="token-text">${item.path}</div>
                    </td>
                    <td class="value-cell">
                      <div class="value-wrap">
                        <div class="value-preview">
                          ${this.renderPreview(item)}
                        </div>
                        <div class="value-copy">
                          <span class="value-text">${getDisplayValue(item)}</span>
                        </div>
                      </div>
                    </td>
                    <td class="status-cell">
                      ${this.renderStatus(item)}
                    </td>
                    <td>
                      <div class="actions">
                        ${this.renderActions(item)}
                      </div>
                    </td>
                  </tr>
                `,
    )}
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
}

customElements.define("theme-primitive-list", PrimitiveListElement);

function compareText(left: string, right: string, leftTieBreaker: string, rightTieBreaker: string): number {
  const primary = left.localeCompare(right, undefined, { sensitivity: "base", numeric: true });
  if (primary !== 0) {
    return primary;
  }

  return leftTieBreaker.localeCompare(rightTieBreaker, undefined, { sensitivity: "base", numeric: true });
}

function getUsageCount(item: TokenListItem): number {
  return Math.max(item.usageCount ?? 0, item.dependencies?.length ?? 0, 0);
}

function getDisplayValue(item: TokenListItem): string {
  if (item.type === "shadow") {
    return item.value;
  }

  if (item.type === "border") {
    return item.resolvedValue || item.value;
  }

  if (item.type === "typography") {
    return item.value;
  }

  return (item.type === "duration" || item.type === "dimension") && item.unit
    ? `${item.value}${item.unit}`
    : item.value;
}

function compareStatus(left: TokenListItem, right: TokenListItem): number {
  const leftCount = getUsageCount(left);
  const rightCount = getUsageCount(right);
  const leftInUse = leftCount > 0 ? 1 : 0;
  const rightInUse = rightCount > 0 ? 1 : 0;

  if (leftInUse !== rightInUse) {
    return rightInUse - leftInUse;
  }

  if (leftCount !== rightCount) {
    return rightCount - leftCount;
  }

  return compareText(left.path, right.path, left.label, right.label);
}

function renderSortArrow(direction: PrimitiveListSortDirection | null) {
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
