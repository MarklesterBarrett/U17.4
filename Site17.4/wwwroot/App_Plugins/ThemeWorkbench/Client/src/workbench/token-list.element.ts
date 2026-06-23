import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type { PrimitiveType, UnifiedTokenListItem } from "../shared/token-types";
import { primitivePreviewStyles } from "../foundation/primitive-preview/primitive-preview.shared";
import { getTokenValueSummary, renderTokenPreview, formatTokenReference } from "../shared/token-preview-presenter";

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
    createMenuFocusIndex: { state: true },
    reorderMode: { state: true },
    reorderItems: { state: true },
    draggedItemPath: { state: true },
    orderSaveErrorMessage: { state: true },
    isSavingReorder: { state: true }
  };

  static styles = [
    primitivePreviewStyles,
    css`
    :host {
      display: block;
      color: var(--theme-workbench-text-color);
      --theme-workbench-text-color: #1b264f;
      --theme-workbench-text-muted: #5f6876;
      --theme-workbench-text-subtle: #435066;
      --theme-workbench-border-color: #d8d7d9;
      --theme-workbench-border-soft: #eceef2;
      --theme-workbench-border-softer: #e1e6ed;
      --theme-workbench-border-hover: #c9d2df;
      --theme-workbench-surface-color: #fff;
      --theme-workbench-surface-subtle: #f6f7f9;
      --theme-workbench-surface-hover: #fbfcfd;
      --theme-workbench-surface-active: #edf2f8;
      --theme-workbench-shadow-soft: 0 8px 20px rgba(23, 32, 51, 0.08);
    }

    .stack {
      display: grid;
      gap: 1rem;
    }

    .toolbar {
      display: grid;
      grid-template-columns: auto auto minmax(0, 1fr) 9rem 12rem;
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

    .reorder-button {
      justify-self: start;
      white-space: nowrap;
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
      border: 1px solid var(--theme-workbench-border-color);
      border-radius: 0.375rem;
      background: var(--theme-workbench-surface-color);
      box-shadow: var(--theme-workbench-shadow-soft);
      display: grid;
      gap: 0.125rem;
    }

    .create-menu uui-button {
      width: 100%;
      --uui-button-height: 2.375rem;
      --uui-button-font-weight: 600;
      --uui-button-border-radius: 0.25rem;
      --uui-button-padding-left-factor: 0.9;
      --uui-button-padding-right-factor: 0.9;
      --uui-button-color: var(--theme-workbench-text-color);
      --uui-button-color-hover: var(--theme-workbench-text-color);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: var(--theme-workbench-surface-subtle);
      --uui-button-background-color-focus: var(--theme-workbench-surface-subtle);
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .filter-group {
      display: inline-grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      align-items: stretch;
      width: 100%;
      border: 1px solid var(--theme-workbench-border-color);
      border-radius: 0.25rem;
      background: var(--theme-workbench-surface-color);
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
      background: var(--theme-workbench-surface-color);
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
      padding: 0 0.875rem;
      border-top: 1px solid var(--theme-workbench-border-soft);
      vertical-align: middle;
      text-align: left;
      font-size: 1rem;
      height: 42px;
    }

    tbody tr:first-child td {
      border-top: 0;
    }

    tbody tr {
      cursor: pointer;
    }

    tbody tr:hover td,
    tbody tr:focus-within td {
      background: var(--theme-workbench-surface-hover);
    }

    tbody tr:focus-visible {
      outline: 2px solid var(--uui-color-interactive-emphasis, #2152a3);
      outline-offset: -2px;
    }

    tbody tr[data-reorder-mode="true"] {
      cursor: grab;
    }

    tbody tr[data-reorder-mode="true"][data-dragging="true"] {
      opacity: 0.65;
    }

    th {
      color: var(--theme-workbench-text-color);
      background: var(--theme-workbench-surface-subtle);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      white-space: nowrap;
      padding: 0 0.875rem;
    }

    th.reorder-column {
      width: 1rem;
      padding-left: 0.5rem;
      padding-right: 0.5rem;
    }

    th.name-column {
      width: 31%;
    }

    th.value-column {
      width: 23%;
    }

    th.type-column {
      width: 12%;
    }

    th.usage-column {
      width: 8%;
    }

    th.actions-column {
      width: 22%;
      text-align: right;
    }

    .sort-button {
      width: 100%;
      --uui-button-height: auto;
      --uui-button-font-weight: 700;
      --uui-button-padding-left-factor: 0;
      --uui-button-padding-right-factor: 0;
      --uui-button-color: var(--theme-workbench-text-color);
      --uui-button-color-hover: var(--theme-workbench-text-color);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: transparent;
      --uui-button-background-color-focus: transparent;
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .sort-button[disabled] {
      opacity: 0.6;
    }

    .sort-button__content {
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.35rem;
      padding: 0.7rem 0;
    }

    .sort-indicator {
      color: var(--theme-workbench-text-muted);
      width: 0.9rem;
      height: 0.9rem;
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      opacity: 0.55;
    }

    th:hover .sort-indicator,
    th:focus-within .sort-indicator,
    th[aria-sort="ascending"] .sort-indicator,
    th[aria-sort="descending"] .sort-indicator {
      opacity: 1;
      color: var(--theme-workbench-text-color);
    }

    .reorder-cell {
      width: 3.25rem;
      padding-left: 0.5rem;
      padding-right: 0.5rem;
    }

    .reorder-handle {
      width: 2rem;
      --uui-button-height: 2rem;
      --uui-button-padding-left-factor: 0;
      --uui-button-padding-right-factor: 0;
      --uui-button-color: var(--theme-workbench-text-subtle);
      --uui-button-color-hover: var(--theme-workbench-text-color);
      --uui-button-background-color: transparent;
      --uui-button-background-color-hover: var(--theme-workbench-surface-active);
      --uui-button-background-color-focus: var(--theme-workbench-surface-active);
      --uui-button-border-color: transparent;
      --uui-button-border-color-hover: transparent;
    }

    .reorder-handle:hover,
    .reorder-handle:focus-visible {
      color: var(--theme-workbench-text-color);
    }

    .reorder-handle:active {
      cursor: grabbing;
    }

    .reorder-handle uui-icon {
      width: 1rem;
      height: 1rem;
    }

    .name-cell,
    .type-cell,
    .value-cell,
    .usage-cell {
      min-width: 0;
    }

    .token-name__path {
      display: block;
      color: inherit;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 19px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .token-name--semantic {
      padding-left: 1rem;
      opacity: 0.7;
    }

    .type-copy {
      color: var(--theme-workbench-text-subtle);
      font-size: 0.875rem;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .token-row--semantic .type-copy {
      opacity: 0.7;
    }

    .value-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      width: 100%;
    }

    .preview-wrap {
      --theme-workbench-preview-size: 36px;
      --theme-workbench-preview-expanded-size: var(--theme-workbench-preview-inner-size);
      --theme-workbench-preview-sample-size: 1.3rem;
      flex: 0 0 auto;
      width: 42px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .preview-wrap .primitive-preview--dimension {
      width: var(--theme-workbench-preview-expanded-size);
      flex-basis: var(--theme-workbench-preview-expanded-size);
      --theme-workbench-preview-size: var(--theme-workbench-preview-expanded-size);
    }

    .semantic-value-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      width: 100%;
      padding-left: 1rem;
    }

    .value-copy {
      flex: 1 1 auto;
      min-width: 0;
    }

    .value-text {
      display: block;
      min-width: 0;
      color: inherit;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: normal;
    }

    .semantic-value-wrap .value-text {
      opacity: 0.7;
    }

    .usage-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: flex-start;
      min-width: 0;
      width: 100%;
    }

    .relationship-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.5rem;
      min-height: 1.5rem;
      padding: 0;
      border: 1px solid var(--theme-workbench-border-softer);
      border-radius: 999px;
      background: var(--theme-workbench-surface-subtle);
      color: var(--theme-workbench-text-subtle);
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      white-space: nowrap;
    }

    button.relationship-count {
      cursor: pointer;
      font-family: inherit;
    }

    button.relationship-count:hover,
    button.relationship-count:focus-visible {
      border-color: var(--theme-workbench-border-hover);
      background: var(--theme-workbench-surface-active);
      color: var(--theme-workbench-text-color);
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

    tbody tr[data-reorder-mode="true"] .action-bar {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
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
      width: 90px;
      margin-left: auto;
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
      color: var(--theme-workbench-text-color);
    }

    .state-copy {
      margin: 0;
      color: var(--theme-workbench-text-muted);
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
        padding: 0.55rem 0.75rem;
      }

      th.reorder-column,
      .reorder-cell {
        padding-left: 0.35rem;
        padding-right: 0.35rem;
      }
    }
  `];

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
  declare reorderMode: boolean;
  declare reorderItems: UnifiedTokenListItem[];
  declare draggedItemPath: string;
  declare orderSaveErrorMessage: string;
  declare isSavingReorder: boolean;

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
    this.reorderMode = false;
    this.reorderItems = [];
    this.draggedItemPath = "";
    this.orderSaveErrorMessage = "";
    this.isSavingReorder = false;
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
    if (this.reorderMode) {
      return;
    }

    this.emit("edit-token", item);
  }

  private openDelete(event: Event, item: UnifiedTokenListItem) {
    event.stopPropagation();
    this.emit("delete-token", item);
  }

  private openRelationships(event: Event, item: UnifiedTokenListItem) {
    event.stopPropagation();
    this.emit("open-token-relationships", {
      item,
      origin: event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    });
  }

  private onRowClick(item: UnifiedTokenListItem) {
    this.openEdit(item);
  }

  private onRowKeyDown(event: KeyboardEvent, item: UnifiedTokenListItem) {
    if (this.reorderMode || event.target !== event.currentTarget) {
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
    if (this.reorderMode || this.isSavingReorder) {
      return;
    }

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

  private get isFiltered(): boolean {
    return this.searchTerm.trim().length > 0 || this.kindFilter !== "all" || this.categoryFilter !== "all";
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

  private get displayItems(): UnifiedTokenListItem[] {
    return this.reorderMode ? this.reorderItems : this.visibleItems;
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

  private enterReorderMode() {
    if (this.isFiltered || this.isSavingReorder) {
      return;
    }

    this.closeCreateMenu();
    this.hasActiveSort = false;
    this.reorderItems = [...this.filteredItems];
    this.orderSaveErrorMessage = "";
    this.draggedItemPath = "";
    this.reorderMode = true;
  }

  private requestReorderSave() {
    if (!this.reorderMode || this.isSavingReorder) {
      return;
    }

    this.isSavingReorder = true;
    this.orderSaveErrorMessage = "";

    this.emit("save-token-order", {
      orderedPaths: this.reorderItems.map((item) => item.path),
      complete: (result: { success: boolean; message?: string }) => {
        this.isSavingReorder = false;
        this.draggedItemPath = "";

        if (result.success) {
          this.items = [...this.reorderItems];
          this.reorderMode = false;
          this.reorderItems = [];
          this.orderSaveErrorMessage = "";
          return;
        }

        this.orderSaveErrorMessage = result.message ?? "Could not save token order.";
      }
    });
  }

  private moveItemByOffset(path: string, offset: -1 | 1) {
    const currentIndex = this.reorderItems.findIndex((item) => item.path === path);
    if (currentIndex < 0) {
      return;
    }

    const nextIndex = currentIndex + offset;
    if (nextIndex < 0 || nextIndex >= this.reorderItems.length) {
      return;
    }

    const nextItems = [...this.reorderItems];
    const [movedItem] = nextItems.splice(currentIndex, 1);
    nextItems.splice(nextIndex, 0, movedItem);
    this.reorderItems = nextItems;
  }

  private reorderDraggedItem(targetPath: string, placeAfter: boolean) {
    if (!this.draggedItemPath || this.draggedItemPath === targetPath) {
      return;
    }

    const sourceIndex = this.reorderItems.findIndex((item) => item.path === this.draggedItemPath);
    const targetIndex = this.reorderItems.findIndex((item) => item.path === targetPath);
    if (sourceIndex < 0 || targetIndex < 0) {
      return;
    }

    const nextItems = [...this.reorderItems];
    const [movedItem] = nextItems.splice(sourceIndex, 1);
    const adjustedTargetIndex = nextItems.findIndex((item) => item.path === targetPath);
    const insertionIndex = placeAfter ? adjustedTargetIndex + 1 : adjustedTargetIndex;
    nextItems.splice(insertionIndex, 0, movedItem);
    this.reorderItems = nextItems;
  }

  private onRowDragStart(event: DragEvent, item: UnifiedTokenListItem) {
    if (!this.reorderMode) {
      event.preventDefault();
      return;
    }

    this.draggedItemPath = item.path;
    event.dataTransfer?.setData("text/plain", item.path);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
    }
  }

  private onRowDragOver(event: DragEvent) {
    if (!this.reorderMode || !this.draggedItemPath) {
      return;
    }

    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
  }

  private onRowDrop(event: DragEvent, item: UnifiedTokenListItem) {
    if (!this.reorderMode || !this.draggedItemPath) {
      return;
    }

    event.preventDefault();
    const row = event.currentTarget as HTMLElement;
    const bounds = row.getBoundingClientRect();
    const placeAfter = event.clientY > bounds.top + bounds.height / 2;
    this.reorderDraggedItem(item.path, placeAfter);
  }

  private onRowDragEnd() {
    this.draggedItemPath = "";
  }

  private onHandleKeyDown(event: KeyboardEvent, item: UnifiedTokenListItem) {
    if (!this.reorderMode || this.isSavingReorder) {
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      this.moveItemByOffset(item.path, -1);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      event.stopPropagation();
      this.moveItemByOffset(item.path, 1);
    }
  }

  private renderPreview(item: UnifiedTokenListItem) {
    return renderTokenPreview(item);
  }

  private renderType(item: UnifiedTokenListItem) {
    return html`<span class="type-copy">${item.tokenTypeLabel}</span>`;
  }

  private renderStatus(item: UnifiedTokenListItem) {
    const usageCount = item.usageCount ?? 0;

    if (usageCount === 0) {
      return nothing;
    }

    return html`
      <div class="usage-wrap">
        <button
          class="relationship-count"
          type="button"
          title=${`Show tokens that use ${item.path}`}
          aria-label=${`Show ${usageCount} token${usageCount === 1 ? "" : "s"} using ${item.path}`}
          @click=${(event: Event) => this.openRelationships(event, item)}
          @keydown=${(event: KeyboardEvent) => event.stopPropagation()}>
          ${usageCount}
        </button>
      </div>
    `;
  }

  private renderActions(item: UnifiedTokenListItem) {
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

  private renderReorderHandle(item: UnifiedTokenListItem) {
    if (!this.reorderMode) {
      return nothing;
    }

    return html`
      <td class="reorder-cell">
        <uui-button
          class="reorder-handle"
          look="placeholder"
          compact
          aria-label=${`Reorder ${item.path}. Use drag and drop or arrow keys.`}
          title="Drag to reorder"
          @click=${(event: Event) => event.stopPropagation()}
          @keydown=${(event: KeyboardEvent) => this.onHandleKeyDown(event, item)}>
          <uui-icon name="icon-height" aria-hidden="true"></uui-icon>
        </uui-button>
      </td>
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
        <uui-button
          class="sort-button"
          look="placeholder"
          compact
          ?disabled=${this.reorderMode || this.isSavingReorder}
          @click=${() => this.toggleSort(column)}>
          <span class="sort-button__content">
            <span>${label}</span>
            <span class="sort-indicator" aria-hidden="true">${renderSortArrow(isActive ? this.sortDirection : null)}</span>
          </span>
          <span class="sr-only">Sort by ${label}. Current order ${ariaSort}.</span>
        </uui-button>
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
            label="Create token"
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
              <uui-button
                look="placeholder"
                role="menuitem"
                compact
                tabindex=${this.createMenuFocusIndex === 0 ? "0" : "-1"}
                @click=${() => this.createPrimitive()}>
                Primitive token
              </uui-button>
              <uui-button
                look="placeholder"
                role="menuitem"
                compact
                tabindex=${this.createMenuFocusIndex === 1 ? "0" : "-1"}
                @click=${() => this.createSemantic()}>
                Semantic token
              </uui-button>
            </div>
          ` : nothing}
        </div>
        <uui-button
          data-mark="toggle-sort-mode"
          class="reorder-button"
          look="outline"
          compact
          label=${this.reorderMode ? "I'm done reordering" : "Reorder"}
          type="button"
          color="default"
          ?disabled=${this.isFiltered || this.isSavingReorder}
          @click=${() => this.reorderMode ? this.requestReorderSave() : this.enterReorderMode()}>
          <uui-icon name="icon-height" aria-hidden="true"></uui-icon>
          ${this.reorderMode ? "I'm done reordering" : "Reorder"}
        </uui-button>
        <div class="filter-group">
          <div class="control">
            <uui-input
              id="token-search"
              type="search"
              label="Filter tokens"
              placeholder="Type to filter..."
              .value=${this.searchTerm}
              ?disabled=${this.reorderMode || this.isSavingReorder}
              @input=${(event: Event) => this.onSearchInput(event)}>
            </uui-input>
          </div>
        </div>
        <div class="control">
          <uui-select
            id="token-kind-filter"
            label="Filter by token type"
            .options=${kindOptions}
            ?disabled=${this.reorderMode || this.isSavingReorder}
            @change=${(event: Event) => this.onTypeFilterChange(event)}>
          </uui-select>
        </div>
        <div class="control">
          <uui-select
            id="token-category-filter"
            label="Filter by category"
            .options=${categoryOptions}
            ?disabled=${this.reorderMode || this.isSavingReorder}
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
          <uui-button label="Clear search" look="secondary" @click=${() => this.clearSearch()}>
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
          <uui-button label="Retry load" look="secondary" @click=${() => this.emit("retry-load")}>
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
                ${this.reorderMode ? html`<th class="reorder-column" scope="col"><span class="sr-only">Reorder</span></th>` : nothing}
                ${this.renderSortHeader("Name", "name", "name-column")}
                ${this.renderSortHeader("Value", "value", "value-column")}
                ${this.renderSortHeader("Type", "type", "type-column")}
                ${this.renderSortHeader("Used by", "relationships", "usage-column")}
                <th class="actions-column" scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${this.displayItems.map((item) => html`
                <tr
                  class=${item.kind === "semantic" ? "token-row token-row--semantic" : "token-row"}
                  tabindex=${this.reorderMode ? "-1" : "0"}
                  draggable=${this.reorderMode ? "true" : "false"}
                  data-reorder-mode=${this.reorderMode ? "true" : "false"}
                  data-dragging=${this.draggedItemPath === item.path ? "true" : "false"}
                  @click=${() => this.onRowClick(item)}
                  @keydown=${(event: KeyboardEvent) => this.onRowKeyDown(event, item)}
                  @dragstart=${(event: DragEvent) => this.onRowDragStart(event, item)}
                  @dragover=${(event: DragEvent) => this.onRowDragOver(event)}
                  @drop=${(event: DragEvent) => this.onRowDrop(event, item)}
                  @dragend=${() => this.onRowDragEnd()}>
                  ${this.renderReorderHandle(item)}
                  <td class="name-cell">
                    <div class="token-name__path ${item.kind === "semantic" ? "token-name--semantic" : ""}">${item.path}</div>
                  </td>
                  <td class="value-cell">
                    ${item.kind === "semantic"
                      ? html`
                          <div class="semantic-value-wrap">
                            <div class="preview-wrap">${this.renderPreview(item)}</div>
                            <div class="value-copy">
                              <span class="value-text">${renderValueText(item)}</span>
                            </div>
                          </div>
                        `
                      : html`
                          <div class="value-wrap">
                            <div class="preview-wrap">${this.renderPreview(item)}</div>
                            <div class="value-copy">
                              <span class="value-text">${renderValueText(item)}</span>
                            </div>
                          </div>
                        `}
                  </td>
                  <td class="type-cell">${this.renderType(item)}</td>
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
        ${this.orderSaveErrorMessage
          ? html`<uui-alert color="danger">${this.orderSaveErrorMessage}</uui-alert>`
          : nothing}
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

  private getCreateMenuItems(): HTMLElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLElement>(".create-menu [role='menuitem']"));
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
    return html`${formatTokenReference(item.value)}`;
  }

  return getTokenValueSummary(item);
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
  return html`
    <uui-symbol-sort
      ?active=${direction !== null}
      ?descending=${direction === "desc"}>
    </uui-symbol-sort>
  `;
}
