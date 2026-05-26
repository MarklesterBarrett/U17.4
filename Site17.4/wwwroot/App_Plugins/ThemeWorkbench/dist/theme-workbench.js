import{html as n,css as d,nothing as c,LitElement as g}from"@umbraco-cms/backoffice/external/lit";import{UmbLitElement as Y}from"@umbraco-cms/backoffice/lit-element";import"@umbraco-cms/backoffice/external/uui";import{UMB_AUTH_CONTEXT as ee}from"@umbraco-cms/backoffice/auth";const V={color:{label:"Color",pathPrefix:"color"},fontWeight:{label:"Font Weight",pathPrefix:"font-weight"},fontFamily:{label:"Font Family",pathPrefix:"font-family"},number:{label:"Number",pathPrefix:"number"},duration:{label:"Duration",pathPrefix:"duration"},dimension:{label:"Dimension",pathPrefix:"dimension"}};function B(t){return t.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")}function D(t,e="color"){const i=B(t);return i?`${j(e)}.${i}`:""}function te(t){const e=t.indexOf(".");return e>=0?t.slice(e+1):t}function N(t){return V[t].label}function j(t){return V[t].pathPrefix}function ie(t){return t.length<2?"Alias must be at least 2 characters.":/^[a-z]/.test(t)?/^[a-z0-9-]+$/.test(t)?/--/.test(t)?"Alias cannot contain repeated hyphens.":/[a-z0-9]$/.test(t)?"":"Alias must end with a letter or number.":"Alias can only use lowercase letters, numbers and hyphens.":"Alias must start with a letter."}function re(t,e="color"){const i=B(t),r=i?`${j(e)}.${i}`:"";return t.trim()?{alias:i,path:r,errorMessage:ie(i)}:{alias:i,path:r,errorMessage:"Name is required."}}function ne(t){return n`<span class="primitive-preview primitive-preview--color" aria-hidden="true" style=${`--swatch:${t}`}></span>`}function ae(){return n`
    <span class="primitive-preview primitive-preview--dimension" aria-hidden="true">
      <span class="primitive-preview__glyph">
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="0.75">
          <path d="M2 9.5 9.5 2"></path>
          <path d="M2.5 6.5 5.5 9.5"></path>
          <path d="M6.5 2.5 9.5 5.5"></path>
        </svg>
      </span>
    </span>
  `}function se(t,e){return n`
    <span class="primitive-preview primitive-preview--duration" aria-hidden="true">
      <span class="primitive-preview__glyph">
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="0.5">
          <circle cx="6" cy="6.5" r="3.25"></circle>
          <path d="M6 1.5v1.5"></path>
          <path d="M6 6.5 7.8 5.2"></path>
        </svg>
      </span>
    </span>
  `}const oe=d`
  .field {
    display: grid;
    gap: 0.5rem;
  }

  .validation {
    color: #b42318;
    font-size: 0.85rem;
    margin: 0;
  }

  .hint {
    color: #5f6876;
    font-size: 0.85rem;
    margin: 0;
  }
`;function p(t){return n`
    <uui-form-layout-item>
      <div class="field">
        <uui-label for=${t.forId}>${t.label}${t.required?" *":""}</uui-label>
        ${t.content}
        ${t.error?n`<p id=${`${t.forId}-error`} class="validation">${t.error}</p>`:c}
        ${t.helpText?n`<p class="hint">${t.helpText}</p>`:c}
      </div>
    </uui-form-layout-item>
  `}const le=d`
  .font-family-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }
`;function de(t){return p({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:n`
      <div class="font-family-stack">
        <uui-input
          id="primitive-value"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function _(t){const e=t.trim();return e?e.length<2?"Font family must be at least 2 characters.":A(e)?"":"Font family contains unsupported characters.":"Please enter a font family."}function ue(t){return _(t)===""}function ce(t){const e=t.trim();return A(e)?`font-family: ${e};`:""}function A(t){return!t||/[<>{};]/.test(t)?!1:!/script/i.test(t)}function he(t){return n`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--family" style=${ce(t)}>Ag</span>
    </span>
  `}function pe(t){const e=me(t);return n`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--weight" style=${`font-weight:${e}`}>Aa</span>
    </span>
  `}function me(t){const e=Number.parseInt(t,10);return Number.isInteger(e)&&e>=1&&e<=1e3?String(e):"400"}function ve(t){return n`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--number">_</span>
    </span>
  `}class fe extends g{static{this.properties={items:{attribute:!1},isLoading:{type:Boolean},errorMessage:{type:String},searchTerm:{state:!0},typeFilter:{state:!0},sortColumn:{state:!0},sortDirection:{state:!0},hasActiveSort:{state:!0}}}static{this.styles=d`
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
  `}constructor(){super(),this.items=[],this.isLoading=!1,this.errorMessage="",this.searchTerm="",this.typeFilter="all",this.sortColumn="token",this.sortDirection="asc",this.hasActiveSort=!1}emit(e,i){this.dispatchEvent(new CustomEvent(e,{detail:i}))}openEdit(e){this.emit("edit-primitive",e)}openDelete(e,i){e.stopPropagation(),this.emit("delete-primitive",i)}onRowKeyDown(e,i){e.target===e.currentTarget&&(e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),this.openEdit(i)))}onSearchInput(e){const i=e.target;this.searchTerm=i.value}onTypeFilterChange(e){const i=e.target;this.typeFilter=i.value}clearSearch(){this.searchTerm="",this.typeFilter="all"}toggleSort(e){if(this.sortColumn===e){this.sortDirection=this.hasActiveSort&&this.sortDirection==="asc"?"desc":"asc",this.hasActiveSort=!0;return}this.sortColumn=e,this.sortDirection="asc",this.hasActiveSort=!0}get filteredItems(){const e=this.searchTerm.trim().toLowerCase();return this.items.filter(i=>this.typeFilter!=="all"&&i.type!==this.typeFilter?!1:e?[i.label,i.path,N(i.type),x(i)].join(" ").toLowerCase().includes(e):!0)}get visibleItems(){const e=[...this.filteredItems];return this.hasActiveSort&&e.sort((i,r)=>this.compareItems(i,r)),e}compareItems(e,i){const r=this.sortDirection==="asc"?1:-1;switch(this.sortColumn){case"status":return r*ge(e,i);case"value":return r*E(x(e),x(i),e.path,i.path);default:return r*E(e.path,i.path,e.label,i.label)}}renderPreview(e){return e.type==="fontWeight"?pe(e.value):e.type==="fontFamily"?he(e.value):e.type==="number"?ve(e.value):e.type==="duration"?se(e.value,e.unit):e.type==="dimension"?ae():ne(e.value)}renderStatus(e){const i=C(e);return n`
      <div class="status-wrap">
        ${i>0?n`<uui-tag look="secondary" color="positive">In use · ${i}</uui-tag>`:n`<uui-tag look="secondary" color="default">Unused</uui-tag>`}
      </div>
    `}renderActions(e){return n`
      <uui-action-bar class="action-bar">
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Edit primitive"
          title="Edit"
          aria-label="Edit primitive"
          @click=${i=>{i.stopPropagation(),this.openEdit(e)}}
          @keydown=${i=>i.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-edit" aria-hidden="true"></uui-icon>
        </uui-button>
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Delete primitive"
          title="Delete"
          aria-label="Delete primitive"
          @click=${i=>this.openDelete(i,e)}
          @keydown=${i=>i.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-remove" aria-hidden="true"></uui-icon>
        </uui-button>
      </uui-action-bar>
    `}renderSortHeader(e,i){const r=this.hasActiveSort&&this.sortColumn===i,a=r?this.sortDirection==="asc"?"ascending":"descending":"none";return n`
      <th
        class=${`${i}-column`}
        scope="col"
        aria-sort=${a}>
        <button
          class="sort-button"
          type="button"
          @click=${()=>this.toggleSort(i)}>
          <span>${e}</span>
          <span class="sort-indicator" aria-hidden="true">
            ${be(r?this.sortDirection:null)}
          </span>
          <span class="sr-only">
            Sort by ${e}. Current order ${a}.
          </span>
        </button>
      </th>
    `}renderToolbar(){const e=[{name:"All",value:"all",selected:this.typeFilter==="all"},{name:"Color",value:"color",selected:this.typeFilter==="color"},{name:"Font Weight",value:"fontWeight",selected:this.typeFilter==="fontWeight"},{name:"Font Family",value:"fontFamily",selected:this.typeFilter==="fontFamily"},{name:"Number",value:"number",selected:this.typeFilter==="number"},{name:"Duration",value:"duration",selected:this.typeFilter==="duration"},{name:"Dimension",value:"dimension",selected:this.typeFilter==="dimension"}];return n`
      <div class="toolbar">
        <uui-button class="toolbar-action" look="outline" @click=${()=>this.emit("add-primitive")}>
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
              @input=${i=>this.onSearchInput(i)}>
            </uui-input>
          </div>
          <div class="control">
            <uui-select
              id="primitive-type-filter"
              label="Filter by type"
              .options=${e}
              @change=${i=>this.onTypeFilterChange(i)}>
            </uui-select>
          </div>
        </div>
      </div>
    `}renderEmptyState(){return n`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No foundation primitives yet.</p>
          <p class="state-copy">Add a primitive to get started.</p>
          <uui-button class="toolbar-action" look="primary" color="positive" @click=${()=>this.emit("add-primitive")}>
            Add Primitive
          </uui-button>
        </div>
      </uui-box>
    `}renderNoResultsState(){return n`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No primitives match your search.</p>
          <uui-button look="secondary" @click=${()=>this.clearSearch()}>
            Clear search
          </uui-button>
        </div>
      </uui-box>
    `}renderErrorState(){return n`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">Could not load foundation primitives.</p>
          <uui-button look="secondary" @click=${()=>this.emit("retry-load")}>
            Retry
          </uui-button>
        </div>
      </uui-box>
    `}renderLoadingState(){return n`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-copy">Loading foundation primitives...</p>
        </div>
      </uui-box>
    `}renderTable(){return n`
      <uui-box class="collection-box">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                ${this.renderSortHeader("Name","token")}
                ${this.renderSortHeader("Value","value")}
                ${this.renderSortHeader("Is used","status")}
                <th class="actions-column" scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${this.visibleItems.map(e=>n`
                  <tr
                    tabindex="0"
                    @click=${()=>this.openEdit(e)}
                    @keydown=${i=>this.onRowKeyDown(i,e)}>
                    <td class="token-cell">
                      <div class="token-text">${e.path}</div>
                    </td>
                    <td class="value-cell">
                      <div class="value-wrap">
                        <div class="value-preview">
                          ${this.renderPreview(e)}
                        </div>
                        <div class="value-copy">
                          <span class="value-text">${x(e)}</span>
                        </div>
                      </div>
                    </td>
                    <td class="status-cell">
                      ${this.renderStatus(e)}
                    </td>
                    <td>
                      <div class="actions">
                        ${this.renderActions(e)}
                      </div>
                    </td>
                  </tr>
                `)}
            </tbody>
          </table>
        </div>
      </uui-box>
    `}render(){return n`
      <div class="stack">
        ${this.renderToolbar()}
        ${this.isLoading?this.renderLoadingState():this.errorMessage?this.renderErrorState():this.items.length===0?this.renderEmptyState():this.visibleItems.length===0?this.renderNoResultsState():this.renderTable()}
      </div>
    `}}customElements.define("theme-primitive-list",fe);function E(t,e,i,r){const a=t.localeCompare(e,void 0,{sensitivity:"base",numeric:!0});return a!==0?a:i.localeCompare(r,void 0,{sensitivity:"base",numeric:!0})}function C(t){return Math.max(t.usageCount??0,t.dependencies?.length??0,0)}function x(t){return(t.type==="duration"||t.type==="dimension")&&t.unit?`${t.value}${t.unit}`:t.value}function ge(t,e){const i=C(t),r=C(e),a=i>0?1:0,s=r>0?1:0;return a!==s?s-a:i!==r?r-i:E(t.path,e.path,t.label,e.label)}function be(t){return t==="asc"?n`
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3.5 5 6 2.5 8.5 5"></path>
      </svg>
    `:t==="desc"?n`
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3.5 7 6 9.5 8.5 7"></path>
      </svg>
    `:n`
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.4">
      <path d="M4.5 4 6 2.5 7.5 4"></path>
      <path d="M4.5 8 6 9.5 7.5 8"></path>
    </svg>
  `}const ye=d`
  .label-input {
    width: 100%;
  }
`;function we(t){return p({label:"Name",forId:"primitive-label",required:!0,error:t.error,content:n`
      <uui-input
        class="label-input"
        id="primitive-label"
        .value=${t.value}
        aria-required="true"
        aria-invalid=${t.error?"true":"false"}
        aria-describedby="primitive-label-error"
        @input=${t.onInput}
        @focusout=${t.onBlur}>
        <uui-input-lock
          slot="append"
          name="alias"
          .label=${t.label}
          placeholder=${t.label}
          .value=${t.alias}
          auto-width
          locked
          readonly>
        </uui-input-lock>
      </uui-input>
    `})}function $e(t){return t?n`<uui-alert color="danger">${t}</uui-alert>`:c}const xe=d`
  :host {
    display: block;
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    justify-items: end;
    background: rgba(23, 32, 51, 0.38);
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(100%, 46rem);
    height: 100%;
    background: #fff;
    border-left: 1px solid #d8dbe1;
  }

  #header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: var(--umb-header-layout-height);
    background-color: var(--uui-color-surface);
    border-bottom: 1px solid var(--uui-color-border);
    box-sizing: border-box;
    z-index: 1;
  }

  #headline {
    display: block;
    margin: 0 var(--uui-size-layout-1);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  #main {
    display: block;
    flex: 1 1 0%;
    overflow-y: auto;
    padding: 0;
    box-sizing: border-box;
  }

  :host([main-no-padding]) #main {
    padding: 0;
  }

  umb-footer-layout {
    background: #fff;
    border-top: 1px solid #d8dbe1;
  }

  umb-body-layout,
  uui-box {
    display: block;
  }

  uui-box {
    width: 100%;
  }
`;function ke(t){return n`
    <div class="overlay" @click=${t.onClose}>
      <div class="panel" @click=${e=>e.stopPropagation()}>
        <div id="header">
          <h3 id="headline">${t.title}</h3>
        </div>
        <div id="main">
          <umb-body-layout>
            <uui-box>
              ${$e(t.errorMessage)}
              ${t.body}
            </uui-box>
          </umb-body-layout>
        </div>
        <umb-footer-layout>
          <uui-button
            slot="actions"
            label="Cancel"
            type="button"
            look="default"
            color="default"
            ?disabled=${t.isSaving}
            @click=${t.onClose}>
            Cancel
          </uui-button>
          <uui-button
            slot="actions"
            .label=${t.isSaving?"Saving...":"Save"}
            type="button"
            look="primary"
            color="positive"
            ?disabled=${t.isSaving}
            @click=${t.onSave}>
            ${t.isSaving?"Saving...":"Save"}
          </uui-button>
        </umb-footer-layout>
      </div>
    </div>
  `}function $(t="color"){return{type:t,label:"",path:"",originalPath:"",value:h(t),unit:W(t),description:""}}function h(t){switch(t){case"dimension":case"duration":case"number":case"fontFamily":return"";case"fontWeight":return"400";default:return""}}function W(t){return t==="duration"?"ms":t==="dimension"?"px":""}const De=d`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .picker {
    width: 3rem;
    height: 3rem;
    padding: 0;
    border: 1px solid #d8dbe1;
    border-radius: 0.5rem;
    background: none;
    cursor: pointer;
  }

  .picker::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  .picker::-webkit-color-swatch {
    border: 0;
    border-radius: 0.4rem;
  }

  .picker--empty {
    background-image:
      linear-gradient(45deg, #e3e7ec 25%, transparent 25%),
      linear-gradient(-45deg, #e3e7ec 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #e3e7ec 75%),
      linear-gradient(-45deg, transparent 75%, #e3e7ec 75%);
    background-size: 0.75rem 0.75rem;
    background-position: 0 0, 0 0.375rem, 0.375rem -0.375rem, -0.375rem 0;
    background-color: #fff;
  }

  .picker--empty::-webkit-color-swatch {
    opacity: 0;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;function Ee(t){return p({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:n`
      <div class="value-inputs">
        <input
          id="primitive-picker"
          class=${t.value.trim()&&k(t.value)?"picker":"picker picker--empty"}
          type="color"
          .value=${Pe(t.value)}
          aria-label="Color"
          @input=${t.onPickerInput} />
        <uui-input
          id="primitive-value"
          class="value-text"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @input=${t.onInput}
          @focusout=${t.onBlur}></uui-input>
      </div>
    `})}function Ce(t){const e=t.trim();return e?k(e)?"":"Enter a valid hex colour, for example #0055ff.":"Value cannot be empty."}function k(t){return/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t.trim())}function Pe(t){return k(t)?Se(t.trim()):"#000000"}function Se(t){if(t.length===4){const[,e,i,r]=t;return`#${e}${e}${i}${i}${r}${r}`.toLowerCase()}return t.slice(0,7).toLowerCase()}const O=[{name:"100 Thin",value:"100"},{name:"200 Extra Light",value:"200"},{name:"300 Light",value:"300"},{name:"400 Regular",value:"400"},{name:"500 Medium",value:"500"},{name:"600 Semi Bold",value:"600"},{name:"700 Bold",value:"700"},{name:"800 Extra Bold",value:"800"},{name:"900 Black",value:"900"}],Fe=d`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;function Me(t){const e=[...O.map(i=>({...i,selected:i.value===M(t.value)})),{name:"Custom",value:"__custom__",selected:M(t.value)==="__custom__"}];return p({label:"Value",forId:"primitive-value",required:!0,error:t.error,helpText:"Use a preset weight or enter a custom value between 1 and 1000.",content:n`
      <div class="value-inputs">
        <uui-select
          id="primitive-font-weight-preset"
          label="Font weight preset"
          .options=${e}
          @change=${t.onPresetChange}>
        </uui-select>
        <uui-input
          id="primitive-value"
          class="value-text"
          type="number"
          min="1"
          max="1000"
          step="1"
          inputmode="numeric"
          pattern="[0-9]*"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function Ie(t){const e=t.trim();if(!e)return"Please enter a font weight.";if(!/^\d+$/.test(e))return"Font weight must be a number.";const i=Number.parseInt(e,10);return i>=1&&i<=1e3?"":"Font weight must be between 1 and 1000."}function Te(t){if(!/^\d+$/.test(t))return!1;const e=Number.parseInt(t,10);return e>=1&&e<=1e3}function M(t){return O.some(e=>e.value===t.trim())?t.trim():"__custom__"}const Ve=/(px|rem|em|%|vh|vw|ms|s)\s*$/i,Be=/^-?(?:\d+\.?\d*|\.\d+)$/,Ne=d`
  .number-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .number-preview {
    width: 3rem;
    height: 3rem;
    flex: 0 0 auto;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.1rem;
    color: #172033;
    text-align: center;
    line-height: 1.15;
  }

  .number-preview__value {
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.15;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .number-preview__label {
    color: #5f6876;
    font-size: 10px;
    line-height: 1.15;
    white-space: nowrap;
  }

  .number-value {
    flex: 1;
    min-width: 0;
  }
`;function je(t){return p({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:n`
      <div class="number-inputs">
        <span class="number-preview" aria-hidden="true">
          <span class="number-preview__value">${Ae(t.value)}</span>
          <span class="number-preview__label">Number</span>
        </span>
        <uui-input
          id="primitive-value"
          class="number-value"
          type="number"
          step="any"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function _e(t){const e=t.trim();return e?S(e)?"Number primitives cannot contain CSS units.":P(e)?"":"Value must be a valid number.":"Please enter a number."}function P(t){const e=t.trim();if(!e||S(e)||!Be.test(e))return!1;const i=Number(e);return Number.isFinite(i)}function Ae(t){return P(t)?t.trim():"0"}function We(t){const e=t.trim();return!e||!S(e)&&/^-?(?:\d*\.?\d*)$/.test(e)}function S(t){return Ve.test(t)}const R=["ms","s"],Oe=d`
  .duration-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }

  .duration-value {
    flex: 1 1 auto;
    min-width: 0;
  }

  .duration-unit {
    flex: 0 0 5rem;
  }
`;function Re(t){return p({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:n`
      <div class="duration-inputs">
        <uui-input
          id="primitive-value"
          class="duration-value"
          type="number"
          step="any"
          min="0"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-duration-unit"
          class="duration-unit"
          label="Duration unit"
          .options=${R.map(e=>({name:e,value:e,selected:e===t.unit}))}
          @change=${t.onUnitChange}>
        </uui-select>
      </div>
    `})}function L(t,e){const i=t.trim();if(!i)return"Please enter a duration value.";if(!Je(i))return"Duration must be a valid number.";const r=Number(i);return Number.isFinite(r)?r<0?"Duration cannot be negative.":ze(e)?"":"Duration unit must be ms or s.":"Duration must be a valid number."}function Le(t,e){return L(t,e)===""}function ze(t){return R.includes(t)}function Ue(t){const e=t.trim();return!e||/^(?:\d*\.?\d*)$/.test(e)}function Je(t){return/^(?:\d+\.?\d*|\.\d+)$/.test(t)}const z=["px","rem"],qe=d`
  .dimension-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }


  .dimension-value {
    flex: 1 1 auto;
    min-width: 0;
  }

  .dimension-unit {
    flex: 0 0 5rem;
  }
`;function He(t){return p({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:n`
      <div class="dimension-inputs">
        <uui-input
          id="primitive-value"
          class="dimension-value"
          type="number"
          step="any"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-dimension-unit"
          class="dimension-unit"
          label="Dimension unit"
          .options=${z.map(e=>({name:e,value:e,selected:e===t.unit}))}
          @change=${t.onUnitChange}>
        </uui-select>
      </div>
    `})}function U(t,e){const i=t.trim();if(!i)return"Please enter a dimension value.";if(!Ze(i))return"Dimension must be a valid number.";const r=Number(i);return Number.isFinite(r)?r!==0&&!e.trim()?"Non-zero dimensions require a unit.":Ke(e)?"":"Dimension unit must be px or rem.":"Dimension must be a valid number."}function Ge(t,e){return U(t,e)===""}function Ke(t){return z.includes(t)}function Xe(t){const e=t.trim();return!e||/^(?:\d*\.?\d*)$/.test(e)}function Ze(t){return/^(?:\d+\.?\d*|\.\d+)$/.test(t)}class Qe extends g{static{this.properties={heading:{type:String},model:{attribute:!1},emptyMessage:{type:String}}}static{this.styles=d`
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
  `}constructor(){super(),this.heading="Relationships",this.model=void 0,this.emptyMessage="No references found."}render(){return n`
      <section class="section" aria-label=${this.heading}>
        <div class="section-header">
          <h4 class="section-title">${this.heading}</h4>
          <p class="section-copy">
            ${this.model?.totalCount?`Reference graph for ${this.model.rootLabel}.`:this.emptyMessage}
          </p>
        </div>
        ${this.model?.totalCount?this.renderGraph(this.model):c}
      </section>
    `}renderGraph(e){return n`
      <div class="graph">
        <div>
          <div class="root-stack">
            <div class="root-wrap">
              ${this.renderNodeCard(e.rootLabel,e.rootCategory,"Source")}
            </div>
          </div>
          <div class="groups">
            ${e.groups.map(i=>n`
                <div class="group">
                  <div class="group-title">${i.label}</div>
                  <ul class="tree">
                    ${i.nodes.map(r=>this.renderNode(r))}
                  </ul>
                </div>
              `)}
          </div>
        </div>
        <div class="list">
          <p class="list-title">Reference list</p>
          <ul class="list-tree">
            ${e.groups.map(i=>n`
                <li class="list-node">
                  <div class="group-title">${i.label}</div>
                  <ul class="subtree">
                    ${i.nodes.map(r=>this.renderListNode(r))}
                  </ul>
                </li>
              `)}
          </ul>
        </div>
      </div>
    `}renderNode(e){return n`
      <li class="node">
        ${this.renderNodeCard(e.label,e.category,e.dependencyState)}
        ${e.children.length>0?n`
              <ul class="subtree">
                ${e.children.map(i=>this.renderNode(i))}
              </ul>
            `:c}
      </li>
    `}renderListNode(e){return n`
      <li class="list-node">
        <div class="list-row">
          <strong>${e.label}</strong>
          <span>${e.category}</span>
          <span>${e.dependencyState}</span>
        </div>
        <div class="list-path">${e.path}</div>
        ${e.children.length>0?n`
              <ul class="subtree">
                ${e.children.map(i=>this.renderListNode(i))}
              </ul>
            `:c}
      </li>
    `}renderNodeCard(e,i,r){return n`
      <div class=${`node-card ${r==="Source"?"node-card--root":""}`}>
        <div class="node-title">${e}</div>
        <div class="node-meta">${i} · ${r}</div>
      </div>
    `}}customElements.define("theme-token-relationships",Qe);class Ye extends g{static{this.properties={open:{type:Boolean,reflect:!0},title:{type:String},model:{attribute:!1},existingPaths:{attribute:!1},errorMessage:{type:String},isSaving:{type:Boolean},relationshipModel:{attribute:!1},labelError:{state:!0},valueError:{state:!0},hasSubmitted:{state:!0},touchedFields:{state:!0}}}static{this.styles=[xe,oe,ye,De,Fe,le,Ne,Oe,qe,d``]}constructor(){super(),this.open=!1,this.title="Edit Primitive",this.errorMessage="",this.isSaving=!1,this.existingPaths=[],this.relationshipModel=void 0,this.labelError="",this.valueError="",this.hasSubmitted=!1,this.touchedFields=I(),this.model=$("color")}updated(e){e.has("open")&&this.open&&(this.labelError="",this.valueError="",this.hasSubmitted=!1,this.touchedFields=I())}onLabelInput(e){if(e.composedPath().some(a=>a instanceof HTMLElement&&a.tagName==="UUI-INPUT-LOCK"))return;const i=e.currentTarget,r={...this.model,label:i.value};r.path=D(r.label,r.type),this.model=r,this.updateFieldValidation("label")}onTypeChange(e){if(this.isEditMode)return;const i=e.target.value,r={...this.model,type:i,path:D(this.model.label,i),value:tt(i,this.model),unit:it(i,this.model)};this.model=r,this.updateFieldValidation("label"),this.updateFieldValidation("value")}onInput(e,i){const r=e.target,a=i==="value"&&this.model.type==="fontWeight"?rt(r.value):r.value,s={...this.model,[i]:a};this.model=s,this.updateFieldValidation(i)}onPickerInput(e){const i=e.target;this.model={...this.model,value:i.value},this.updateFieldValidation("value")}onFieldBlur(e){this.touchedFields={...this.touchedFields,[e]:!0},this.validateField(e)}validateField(e){if(e==="label"){const i=re(this.model.label,this.model.type);if(i.errorMessage){this.labelError=i.errorMessage;return}if(this.pathExists(i.path)){this.labelError="A primitive with this alias already exists.";return}this.labelError=""}e==="value"&&(this.valueError=et(this.model))}validateForm(){this.hasSubmitted=!0,this.validateField("label"),this.validateField("value");const e=this.labelError?"primitive-label":this.valueError?"primitive-value":"";return e?(this.renderRoot.querySelector(`#${e}`)?.focus(),!1):!0}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-editor"))}save(){const e={...this.model,label:this.model.label.trim(),path:D(this.model.label,this.model.type),value:this.model.value.trim(),unit:this.model.unit?.trim()};this.model=e,this.validateForm()&&this.dispatchEvent(new CustomEvent("save-primitive",{detail:this.model}))}get isEditMode(){return!!this.model.originalPath?.trim()}get typeOptions(){return[{name:"Color",value:"color",selected:this.model.type==="color"},{name:"Font Weight",value:"fontWeight",selected:this.model.type==="fontWeight"},{name:"Font Family",value:"fontFamily",selected:this.model.type==="fontFamily"},{name:"Number",value:"number",selected:this.model.type==="number"},{name:"Duration",value:"duration",selected:this.model.type==="duration"},{name:"Dimension",value:"dimension",selected:this.model.type==="dimension"}]}get fontWeightPresetValue(){return this.model.value.trim()}onFontWeightPresetChange(e){const i=e.target.value;!i||i==="__custom__"||(this.model={...this.model,value:i},this.updateFieldValidation("value"))}onFontWeightBeforeInput(e){e.data&&(/^\d+$/.test(e.data)||e.preventDefault())}onFontWeightPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!/^\d+$/.test(i.trim())&&e.preventDefault()}onNumberBeforeInput(e){e.data&&(/^[0-9.\-]+$/.test(e.data)||e.preventDefault())}onNumberPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!We(i)&&e.preventDefault()}onDurationBeforeInput(e){e.data&&(/^[0-9.]+$/.test(e.data)||e.preventDefault())}onDurationPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!Ue(i)&&e.preventDefault()}onDurationUnitChange(e){this.model={...this.model,unit:e.target.value},this.updateFieldValidation("value")}onDimensionBeforeInput(e){e.data&&(/^[0-9.]+$/.test(e.data)||e.preventDefault())}onDimensionPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!Xe(i)&&e.preventDefault()}onDimensionUnitChange(e){this.model={...this.model,unit:e.target.value},this.updateFieldValidation("value")}renderTypeField(){return this.isEditMode?p({label:"Type",forId:"primitive-type",required:!0,content:n`<uui-input id="primitive-type" .value=${N(this.model.type)} disabled></uui-input>`}):p({label:"Type",forId:"primitive-type",required:!0,content:n`
        <uui-select
          id="primitive-type"
          label="Primitive type"
          .options=${this.typeOptions}
          @change=${e=>this.onTypeChange(e)}>
        </uui-select>
      `})}renderColorValueField(){return Ee({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onPickerInput:e=>this.onPickerInput(e),onBlur:()=>this.onFieldBlur("value")})}renderFontWeightValueField(){return Me({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onPresetChange:e=>this.onFontWeightPresetChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onFontWeightBeforeInput(e),onPaste:e=>this.onFontWeightPaste(e)})}renderFontFamilyValueField(){return de({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onBlur:()=>this.onFieldBlur("value")})}renderNumberValueField(){return je({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onNumberBeforeInput(e),onPaste:e=>this.onNumberPaste(e)})}renderDurationValueField(){return Re({value:this.model.value,unit:this.model.unit??"ms",error:this.valueError,onInput:e=>this.onInput(e,"value"),onUnitChange:e=>this.onDurationUnitChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onDurationBeforeInput(e),onPaste:e=>this.onDurationPaste(e)})}renderDimensionValueField(){return He({value:this.model.value,unit:this.model.unit??"px",error:this.valueError,onInput:e=>this.onInput(e,"value"),onUnitChange:e=>this.onDimensionUnitChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onDimensionBeforeInput(e),onPaste:e=>this.onDimensionPaste(e)})}render(){return this.open?ke({title:this.title,errorMessage:this.errorMessage,isSaving:this.isSaving,onClose:()=>this.close(),onSave:()=>this.save(),body:n`
        ${this.renderTypeField()}
        ${we({label:"Alias",value:this.model.label,alias:te(this.model.path),error:this.labelError,onInput:e=>this.onLabelInput(e),onBlur:()=>this.onFieldBlur("label")})}
        ${this.model.type==="fontWeight"?this.renderFontWeightValueField():this.model.type==="fontFamily"?this.renderFontFamilyValueField():this.model.type==="number"?this.renderNumberValueField():this.model.type==="duration"?this.renderDurationValueField():this.model.type==="dimension"?this.renderDimensionValueField():this.renderColorValueField()}
        ${this.isEditMode?n`
              <theme-token-relationships
                heading="Relationships"
                .model=${this.relationshipModel}
                emptyMessage="No references found.">
              </theme-token-relationships>
            `:n``}
      `}):n``}pathExists(e){if(!e)return!1;const i=this.model.originalPath?.trim().toLowerCase()??"";return this.existingPaths.some(r=>{const a=r.trim().toLowerCase();return a===e.toLowerCase()&&a!==i})}updateFieldValidation(e){if(!this.shouldShowFieldError(e)){this.clearFieldError(e);return}this.validateField(e)}shouldShowFieldError(e){return(e==="label"||e==="value")&&(this.hasSubmitted||this.touchedFields[e])}clearFieldError(e){e==="label"&&(this.labelError=""),e==="value"&&(this.valueError="")}}customElements.define("theme-primitive-editor",Ye);function et(t){return t.type==="fontWeight"?Ie(t.value):t.type==="fontFamily"?_(t.value):t.type==="number"?_e(t.value):t.type==="duration"?L(t.value,t.unit??""):t.type==="dimension"?U(t.value,t.unit??""):Ce(t.value)}function tt(t,e){const i=e.value.trim();return i?e.type===t?e.value:(e.type==="color"&&!k(i)||e.type==="fontWeight"&&!Te(i)||e.type==="fontFamily"&&!ue(i)||e.type==="number"&&!P(i)||e.type==="duration"&&!Le(i,e.unit??"")||e.type==="dimension"&&!Ge(i,e.unit??""),h(t)):h(t)}function it(t,e){return e.type===t?e.unit??"":W(t)}function I(){return{label:!1,value:!1}}function rt(t){return t.replace(/\D+/g,"")}class nt extends g{static{this.properties={open:{type:Boolean,reflect:!0},item:{attribute:!1},check:{attribute:!1},dependents:{attribute:!1},relationshipModel:{attribute:!1},errorMessage:{type:String},isChecking:{type:Boolean},isDeleting:{type:Boolean}}}static{this.styles=d`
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
  `}constructor(){super(),this.open=!1,this.item=void 0,this.check=void 0,this.dependents=[],this.relationshipModel=void 0,this.errorMessage="",this.isChecking=!1,this.isDeleting=!1}updated(e){if(!e.has("open"))return;const i=this.renderRoot.querySelector("dialog");if(i){if(this.open&&!i.open){i.showModal();return}!this.open&&i.open&&i.close()}}close(){this.isDeleting||this.dispatchEvent(new CustomEvent("close-delete-dialog"))}onCancel(e){e.preventDefault(),this.close()}confirmDelete(){this.deleteDisabled||this.dispatchEvent(new CustomEvent("confirm-delete"))}get deleteDisabled(){return this.isChecking||this.isDeleting||!this.check?.canDelete}get headline(){const e=this.item?.label??this.check?.label??"primitive";return this.check&&!this.check.canDelete?`Cannot delete ${e}`:`Delete "${e}"?`}renderBody(){const e=this.item?.label??this.check?.label??"this primitive";return this.isChecking?n`
        <div class="body">
          <p>Checking references for <strong>"${e}"</strong>.</p>
          <uui-loader-bar></uui-loader-bar>
        </div>
      `:this.check?this.check.canDelete?n`
        <div class="body">
          <p>This primitive will be permanently removed from the theme.</p>
          <theme-token-relationships
            heading="Used by"
            .model=${this.relationshipModel}
            emptyMessage="No references found.">
          </theme-token-relationships>
        </div>
      `:(this.relationshipModel?.totalCount??0)>0||this.dependents.length>0?n`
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
      `:n`
      <div class="body">
        <p>${this.check.message??"This primitive cannot be deleted."}</p>
      </div>
    `:n`
        <div class="body">
          <p>Delete details are unavailable right now.</p>
        </div>
      `}render(){return this.open?n`
      <dialog @cancel=${e=>this.onCancel(e)}>
        <uui-dialog-layout headline=${this.headline}>
          ${this.errorMessage?n`<uui-alert color="danger">${this.errorMessage}</uui-alert>`:c}
          ${this.renderBody()}
          <uui-button slot="actions" look="secondary" @click=${()=>this.close()}>Cancel</uui-button>
          <uui-button
            slot="actions"
            look="primary"
            color="danger"
            label=${this.isDeleting?"Deleting":"Delete"}
            ?disabled=${this.deleteDisabled}
            @click=${()=>this.confirmDelete()}>
            ${this.isDeleting?"Deleting...":"Delete"}
          </uui-button>
        </uui-dialog-layout>
      </dialog>
    `:c}}customElements.define("theme-primitive-delete-dialog",nt);class at extends g{static{this.properties={open:{type:Boolean,reflect:!0},dependents:{attribute:!1},path:{type:String},isSaving:{type:Boolean}}}static{this.styles=d`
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
  `}constructor(){super(),this.open=!1,this.dependents=[],this.path="",this.isSaving=!1}updated(e){if(!e.has("open"))return;const i=this.renderRoot.querySelector("dialog");if(i){if(this.open&&!i.open){i.showModal();return}!this.open&&i.open&&i.close()}}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-rename-dialog"))}render(){return this.open?n`
      <dialog @cancel=${e=>{e.preventDefault(),this.close()}}>
        <uui-dialog-layout headline="Rename primitive?">
          <div class="body">
            <p>This primitive is used by:</p>
            <ul>
              ${this.dependents.map(e=>n`<li>${e}</li>`)}
            </ul>
            <p>Renaming it will update those references to use <strong>${this.path}</strong>.</p>
          </div>
          <uui-button
            slot="actions"
            look="secondary"
            ?disabled=${this.isSaving}
            @click=${()=>this.close()}>
            Cancel
          </uui-button>
          <uui-button
            slot="actions"
            look="primary"
            color="positive"
            ?disabled=${this.isSaving}
            @click=${()=>this.dispatchEvent(new CustomEvent("confirm-rename"))}>
            ${this.isSaving?"Saving...":"Rename and update references"}
          </uui-button>
        </uui-dialog-layout>
      </dialog>
    `:c}}customElements.define("theme-primitive-rename-dialog",at);function w(t){return t.split(".").map(e=>e.replace(/([A-Z])/g," $1").replace(/^\w/,i=>i.toUpperCase())).join(" ")}function st(t){return t.replace(":root","").replace(/[{}]/g,"").trim()}function ot(t){return new Date(t).toLocaleString()}class lt extends g{static{this.properties={draftCss:{type:String}}}static{this.styles=d`
    :host {
      display: block;
    }

    .preview {
      display: grid;
      gap: 1rem;
      padding: 1.25rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      background: var(--surface-card-background, var(--semantic-surface-card-background, #ffffff));
      color: var(--semantic-text-default, #172033);
    }

    .primary-button,
    .secondary-button,
    .input {
      font: inherit;
      border-radius: 0.5rem;
      padding: 0.75rem 1rem;
    }

    .primary-button {
      border: 0;
      background: var(--button-primary-background, var(--semantic-action-primary-background, #0055ff));
      color: var(--button-primary-text, var(--semantic-action-primary-foreground, #ffffff));
    }

    .secondary-button {
      border: 1px solid var(--button-secondary-border, var(--semantic-action-primary-background, #0055ff));
      background: transparent;
      color: var(--button-secondary-text, var(--semantic-action-primary-background, #0055ff));
    }

    .card,
    .alert {
      padding: 1rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
    }

    .alert {
      border-color: var(--alert-border, var(--semantic-action-primary-background, #0055ff));
    }
  `}constructor(){super(),this.draftCss=""}render(){return n`
      <div class="preview" style=${st(this.draftCss)}>
        <div>
          <h2>Heading preview</h2>
          <p>
            Paragraph preview. <a href="/">Link preview</a>
          </p>
        </div>
        <div>
          <button class="primary-button" type="button">Primary button</button>
          <button class="secondary-button" type="button">Secondary button</button>
        </div>
        <div class="card">Card preview content.</div>
        <label>
          Form input
          <input class="input" type="text" value="Preview input" />
        </label>
        <div class="alert">Alert preview.</div>
      </div>
    `}}customElements.define("theme-style-preview",lt);class dt extends g{static{this.properties={json:{type:String}}}static{this.styles=d`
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
  `}constructor(){super(),this.json="{}"}onInput(e){const i=e.target;this.json=i.value,this.dispatchEvent(new CustomEvent("json-change",{detail:this.json}))}async onFileChange(e){const r=e.target.files?.[0];r&&(this.json=await r.text(),this.dispatchEvent(new CustomEvent("json-change",{detail:this.json})))}render(){return n`
      <div class="actions">
        <uui-button look="secondary" @click=${()=>this.dispatchEvent(new CustomEvent("import-json"))}>
          Import JSON
        </uui-button>
        <uui-button look="secondary" @click=${()=>this.dispatchEvent(new CustomEvent("export-json"))}>
          Export JSON
        </uui-button>
      </div>
      <input class="file-input" type="file" accept="application/json" @change=${this.onFileChange} />
      <uui-textarea .value=${this.json} rows="20" @input=${this.onInput}></uui-textarea>
    `}}customElements.define("token-json-import-export",dt);const ut=/^themes\.[^.]+\.(semantic\..+)$/,ct=/^componentTokens\.(.+)$/;function J(t){const e=t.match(ut);if(e)return e[1];const i=t.match(ct);return i?i[1]:t}function ht(t,e,i,r){const a=ft(r),s=new Map(e.map(v=>[v.path,v])),o=pt(),l=new Set([t]),u=H(t,i);for(const v of u){const Z=q(v,1,l,i,a,s),F=o.find(Q=>Q.key===mt(v,s));F&&F.nodes.push(Z)}const b=o.filter(v=>v.nodes.length>0);return{rootPath:t,rootLabel:a.get(t)??w(t),rootCategory:G(t,s),totalCount:vt(b),groups:b}}function q(t,e,i,r,a,s){const o=new Set(i);o.add(t);const l=H(t,r).filter(u=>!o.has(u)).map(u=>q(u,e+1,o,r,a,s));return{path:t,label:a.get(t)??w(t),category:G(t,s),dependencyState:e===1?"Direct":"Indirect",children:l}}function pt(){return[{key:"semantic",label:"Semantic tokens",nodes:[]},{key:"component",label:"Components",nodes:[]},{key:"primitive",label:"Other primitives",nodes:[]}]}function H(t,e){return Object.entries(e??{}).filter(([,i])=>i.includes(t)).map(([i])=>i).sort((i,r)=>i.localeCompare(r,void 0,{sensitivity:"base",numeric:!0}))}function mt(t,e){return t.startsWith("semantic.")?"semantic":e.has(t)||t.startsWith("color.")||t.startsWith("font-weight.")||t.startsWith("font-family.")||t.startsWith("number.")||t.startsWith("duration.")||t.startsWith("dimension.")?"primitive":"component"}function G(t,e){return t.startsWith("semantic.")?"Semantic token":e.has(t)||t.startsWith("color.")||t.startsWith("font-weight.")||t.startsWith("font-family.")||t.startsWith("number.")||t.startsWith("duration.")||t.startsWith("dimension.")?"Primitive":"Component token"}function vt(t){return t.reduce((e,i)=>e+i.nodes.reduce((r,a)=>r+K(a),0),0)}function K(t){return 1+t.children.reduce((e,i)=>e+K(i),0)}function ft(t){if(!t)return new Map;try{let e=function(a,s){for(const[o,l]of Object.entries(a)){if(!l||typeof l!="object"||Array.isArray(l))continue;const u=J(s?`${s}.${o}`:o);if("$type"in l&&"$value"in l){const b=l.$extensions?.themeWorkbench?.label;r.set(u,b||w(u));continue}e(l,u)}};const i=JSON.parse(t),r=new Map;return e(i,""),r}catch{return new Map}}const m="/umbraco/management/api/v1/theme-workbench";class gt extends Error{constructor(e,i,r,a,s,o){super(e),this.name="ApiError",this.status=i,this.bodyText=r,this.url=a,this.method=s,this.requestBody=o}}async function bt(t,e){if(t.ok)return await t.json();const i=await t.text();let r;if(i)try{r=JSON.parse(i)}catch{r=void 0}let a=T(r)??(t.statusText||"Request failed.");const s=$t(i,e.requestBody),o=yt(e);throw t.status===400&&o==="save"&&!a.trim()&&s?a=`A primitive with the alias "${s}" already exists.`:t.status===400&&o==="save"&&!T(r)?a="The primitive could not be saved. Check the highlighted fields.":t.status===409||/already exists/i.test(i)?a=s?`A primitive with the alias "${s}" already exists.`:"A primitive with this alias already exists.":t.status>=500&&(a=wt(o)),console.error("Theme Workbench API request failed.",{url:e.url,method:e.method,requestBody:e.requestBody,status:t.status,statusText:t.statusText,bodyText:i,responseData:r}),new gt(a,t.status,i,e.url,e.method,e.requestBody)}function yt(t){return t.method==="DELETE"&&t.url.includes("/foundation-primitives")?"delete":t.method==="POST"&&t.url.endsWith("/foundation-primitives")?"save":t.method==="POST"&&t.url.endsWith("/import")?"import":t.method==="POST"&&t.url.endsWith("/publish")?"publish":"load"}function wt(t){switch(t){case"delete":return"The primitive could not be deleted because of a server error.";case"import":return"The token JSON could not be imported because of a server error.";case"publish":return"Generated CSS could not be published because of a server error.";case"load":return"The workbench request failed because of a server error.";default:return"The primitive could not be saved because of a server error."}}function T(t){const e=t?.message;if(typeof e=="string"&&e.trim())return e;const i=t?.detail;if(typeof i=="string"&&i.trim())return i;const r=t?.title;if(typeof r=="string"&&r.trim())return r}function $t(t,e){if(!/already exists/i.test(t))return;const i=t.match(/[a-z-]+\.([a-z0-9.-]+)/i);if(i?.[1])return i[1];if(e)try{const r=JSON.parse(e);if(!r.path)return;const a=r.path.indexOf(".");return a>=0?r.path.slice(a+1):r.path}catch{return}}async function X(t){const i=await(await t.getContext(ee))?.getLatestToken();return i?{Authorization:`Bearer ${i}`}:{}}async function y(t,e,i={}){const r=i.method??"GET",a=typeof i.body=="string"?i.body:void 0,s=await X(t),o=await fetch(e,{...i,credentials:"include",headers:{...s,...i.headers??{}}});return bt(o,{url:e,method:r,requestBody:a})}const f={async getState(t){return y(t,`${m}/state`)},async savePrimitive(t,e){const i=JSON.stringify(e);return console.debug("Theme Workbench save request.",{url:`${m}/foundation-primitives`,method:"POST",payload:e}),y(t,`${m}/foundation-primitives`,{method:"POST",headers:{"Content-Type":"application/json"},body:i})},async deletePrimitive(t,e){return y(t,`${m}/foundation-primitives?path=${encodeURIComponent(e)}`,{method:"DELETE"})},async getDeleteCheck(t,e){return y(t,`${m}/foundation-primitives/delete-check?path=${encodeURIComponent(e)}`,{})},async importJson(t,e){return y(t,`${m}/import`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:e})})},async exportJson(t){const e=await X(t),i=await fetch(`${m}/export`,{credentials:"include",headers:e});if(!i.ok)throw new Error("Export failed.");return i.blob()},async publish(t){return y(t,`${m}/publish`,{method:"POST",headers:{}})}};class xt extends Y{static{this.styles=d`
    :host {
      display: block;
      padding: 1rem;
      color: #172033;
    }

    .shell {
      display: grid;
      gap: 1rem;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 1rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .tab[active] {
      font-weight: 700;
    }

    .panel {
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      padding: 1rem;
      background: #fff;
    }

    .inline-list {
      display: grid;
      gap: 0.75rem;
    }

    .semantic-row {
      padding: 0.75rem 0;
      border-top: 1px solid #eceef2;
    }

    .semantic-row:first-child {
      border-top: 0;
    }

    .meta {
      color: #5f6876;
      font-size: 0.9rem;
    }

    pre {
      margin: 0;
      padding: 1rem;
      overflow: auto;
      background: #f6f7f9;
      border-radius: 0.5rem;
      font-size: 0.85rem;
    }
  `}static{this.properties={activeTab:{type:String},state:{attribute:!1},notice:{attribute:!1},isLoading:{type:Boolean},loadErrorMessage:{type:String},editorOpen:{type:Boolean},editorErrorMessage:{type:String},editorIsSaving:{type:Boolean},editorTitle:{type:String},editorModel:{attribute:!1},jsonDraft:{type:String},deleteDialogOpen:{type:Boolean},deleteDialogItem:{attribute:!1},deleteDialogCheck:{attribute:!1},deleteDialogErrorMessage:{type:String},deleteDialogIsChecking:{type:Boolean},deleteDialogIsDeleting:{type:Boolean},renameDialogOpen:{type:Boolean},renameDialogDependents:{attribute:!1},pendingRenameModel:{attribute:!1}}}constructor(){super(),this.activeTab="foundation",this.isLoading=!0,this.loadErrorMessage="",this.editorOpen=!1,this.editorErrorMessage="",this.editorIsSaving=!1,this.editorTitle="Add Primitive",this.editorModel=$(),this.jsonDraft="{}",this.deleteDialogOpen=!1,this.deleteDialogItem=void 0,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!1,this.deleteDialogIsDeleting=!1,this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0}connectedCallback(){super.connectedCallback(),this.loadState()}async loadState(){this.isLoading=!0;try{this.state=await f.getState(this),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice=void 0}catch{this.state=void 0,this.loadErrorMessage="Could not load foundation primitives.",this.notice=void 0}finally{this.isLoading=!1}}async savePrimitive(e){const i=e.detail,r=this.getRenameDependents(i);if(this.hasRenamePathChange(i)&&r.length>0){this.pendingRenameModel=i,this.renameDialogDependents=r,this.renameDialogOpen=!0;return}await this.persistPrimitive(i)}async persistPrimitive(e){this.editorIsSaving=!0,this.editorErrorMessage="";try{this.state=await f.savePrimitive(this,e),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.editorErrorMessage="",this.notice={tone:"positive",message:"Primitive saved."},this.editorOpen=!1,this.editorModel=$(),this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0}catch(i){this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0,this.editorErrorMessage=i.message}finally{this.editorIsSaving=!1}}openAddEditor(){this.closeRenameDialog(),this.editorTitle="Add Primitive",this.editorErrorMessage="",this.editorModel=$("color"),this.editorOpen=!0}openEditEditor(e){this.closeRenameDialog(),this.editorTitle="Edit Primitive",this.editorErrorMessage="",this.editorModel={id:e.id,type:e.type,label:e.label,path:e.path,originalPath:e.path,value:e.value,unit:e.unit,description:e.description},this.editorOpen=!0}async openDeleteDialog(e){this.deleteDialogOpen=!0,this.deleteDialogItem=e,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!0;try{this.deleteDialogCheck=await f.getDeleteCheck(this,e.path)}catch(i){console.error("Theme Workbench delete check failed.",{path:e.path,error:i}),this.deleteDialogErrorMessage="Could not check whether this primitive can be deleted."}finally{this.deleteDialogIsChecking=!1}}closeDeleteDialog(){this.deleteDialogIsDeleting||this.resetDeleteDialog()}resetDeleteDialog(){this.deleteDialogOpen=!1,this.deleteDialogItem=void 0,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!1,this.deleteDialogIsDeleting=!1}getRelationshipModel(e){if(!(!e||!this.state))return ht(e,this.state.foundationPrimitives,this.state.dependencyGraph,this.state.tokenJson)}getDeleteDialogDependents(){const e=this.deleteDialogItem?.path;if(!e)return this.deleteDialogCheck?.dependents??[];const i=Object.entries(this.state?.dependencyGraph??{}).filter(([,r])=>r.includes(e)).map(([r])=>r).sort((r,a)=>r.localeCompare(a));return i.length>0?i:this.deleteDialogCheck?.dependents??[]}async confirmDelete(){if(!(!this.deleteDialogItem||!this.deleteDialogCheck?.canDelete)){this.deleteDialogIsDeleting=!0,this.deleteDialogErrorMessage="";try{this.state=await f.deletePrimitive(this,this.deleteDialogItem.path),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice={tone:"positive",message:`${this.deleteDialogItem.label} deleted.`},this.resetDeleteDialog()}catch(e){console.error("Theme Workbench delete request failed.",{path:this.deleteDialogItem.path,error:e}),this.deleteDialogErrorMessage=e.message}finally{this.deleteDialogIsDeleting=!1}}}hasRenamePathChange(e){const i=e.originalPath?.trim()??"",r=e.path.trim();return!!i&&!kt(i,r)}getRenameDependents(e){const i=e.originalPath?.trim();if(!i||!this.hasRenamePathChange(e))return[];const r=Object.entries(this.state?.dependencyGraph??{}).filter(([,s])=>s.includes(i)).map(([s])=>s).sort((s,o)=>s.localeCompare(o));if(r.length===0)return[];const a=Dt(this.state?.tokenJson);return r.map(s=>a.get(s)??w(s))}closeRenameDialog(){this.editorIsSaving||(this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0)}async confirmRename(){this.pendingRenameModel&&await this.persistPrimitive(this.pendingRenameModel)}async importJson(){try{this.state=await f.importJson(this,this.jsonDraft),this.jsonDraft=this.state.tokenJson,this.notice={tone:"positive",message:"JSON imported."},this.activeTab="foundation"}catch(e){this.notice={tone:"danger",message:e.message}}}async exportJson(){try{const e=await f.exportJson(this),i=URL.createObjectURL(e),r=document.createElement("a");r.href=i,r.download="theme-workbench-tokens.json",r.click(),URL.revokeObjectURL(i)}catch(e){this.notice={tone:"danger",message:e.message}}}async publish(){try{this.state=await f.publish(this),this.notice={tone:"positive",message:"Generated CSS published."}}catch(e){this.notice={tone:"danger",message:e.message}}}renderTabs(){return n`
      <div class="tabs">
        ${[["foundation","Foundation Tokens"],["semantic","Semantic Tokens"],["preview","Preview"],["json","JSON"],["developer","Developer Details"]].map(([i,r])=>n`
            <uui-button
              class="tab"
              ?active=${this.activeTab===i}
              look=${this.activeTab===i?"primary":"secondary"}
              @click=${()=>{this.activeTab=i}}>
              ${r}
            </uui-button>
          `)}
      </div>
    `}renderFoundation(){return n`
      <theme-primitive-list
        .items=${this.state?.foundationPrimitives??[]}
        .isLoading=${this.isLoading}
        .errorMessage=${this.loadErrorMessage}
        @add-primitive=${()=>this.openAddEditor()}
        @import-json=${()=>{this.activeTab="json"}}
        @retry-load=${()=>{this.loadState()}}
        @edit-primitive=${e=>this.openEditEditor(e.detail)}
        @delete-primitive=${e=>{this.openDeleteDialog(e.detail)}}>
      </theme-primitive-list>
    `}renderSemantic(){return n`
      <div class="inline-list">
        <div class="meta">
          Active theme: ${this.state?.activeThemeKey??"default"}. V1 manages one default theme only.
        </div>
        ${(this.state?.semanticTokens??[]).map(e=>n`
            <div class="semantic-row">
              <strong>${e.label||w(e.path)}</strong>
              <div>${e.path}</div>
              <div>${e.value}</div>
              <div class="meta">Uses ${e.dependencies.join(", ")||"none"}</div>
            </div>
          `)}
      </div>
    `}renderDeveloper(){return n`
      <details>
        <summary>Show developer details</summary>
        <div class="inline-list">
          <div>
            <strong>Raw token JSON</strong>
            <pre>${this.state?.tokenJson??""}</pre>
          </div>
          <div>
            <strong>Generated CSS</strong>
            <pre>${this.state?.draftCss??""}</pre>
          </div>
          <div>
            <strong>Dependency graph</strong>
            <pre>${JSON.stringify(this.state?.dependencyGraph??{},null,2)}</pre>
          </div>
          <div>
            <strong>Validation messages</strong>
            <pre>${(this.state?.validationMessages??[]).join(`
`)||"None"}</pre>
          </div>
          <div>
            <strong>Build details</strong>
            <pre>Status: ${this.state?.status??""}</pre>
          </div>
        </div>
      </details>
    `}renderActivePanel(){switch(this.activeTab){case"foundation":return this.renderFoundation();case"semantic":return this.renderSemantic();case"preview":return n`<theme-style-preview .draftCss=${this.state?.draftCss??""}></theme-style-preview>`;case"json":return n`
          <token-json-import-export
            .json=${this.jsonDraft}
            @json-change=${e=>{this.jsonDraft=e.detail}}
            @import-json=${()=>{this.importJson()}}
            @export-json=${()=>{this.exportJson()}}>
          </token-json-import-export>
        `;case"developer":return this.renderDeveloper();default:return c}}render(){return n`
      <div class="shell">
        <div class="header">
          <div>
            <h1>Theme Workbench</h1>
            <div class="meta">
              ${this.state?n`Draft updated ${ot(this.state.updatedDateUtc)}`:"Loading"}
            </div>
          </div>
          <uui-button look="primary" color="positive" @click=${()=>{this.publish()}}>
            Publish generated CSS
          </uui-button>
        </div>

        ${this.notice?n`
              <uui-alert color=${this.notice.tone==="danger"?"danger":"positive"}>
                ${this.notice.message}
              </uui-alert>
            `:c}

        ${this.renderTabs()}
        <div class="panel">
          ${this.activeTab!=="foundation"&&this.isLoading?n`<uui-loader-bar></uui-loader-bar>`:this.renderActivePanel()}
        </div>
      </div>

      <theme-primitive-editor
        .open=${this.editorOpen}
        .errorMessage=${this.editorErrorMessage}
        .isSaving=${this.editorIsSaving}
        .title=${this.editorTitle}
        .model=${this.editorModel}
        .relationshipModel=${this.getRelationshipModel(this.editorModel.originalPath??"")}
        .existingPaths=${(this.state?.foundationPrimitives??[]).map(e=>e.path)}
        @close-editor=${()=>{this.editorOpen=!1,this.editorErrorMessage="",this.editorModel=$(),this.closeRenameDialog()}}
        @save-primitive=${e=>{this.savePrimitive(e)}}>
      </theme-primitive-editor>

      <theme-primitive-delete-dialog
        .open=${this.deleteDialogOpen}
        .item=${this.deleteDialogItem}
        .check=${this.deleteDialogCheck}
        .dependents=${this.getDeleteDialogDependents()}
        .relationshipModel=${this.getRelationshipModel(this.deleteDialogItem?.path)}
        .errorMessage=${this.deleteDialogErrorMessage}
        .isChecking=${this.deleteDialogIsChecking}
        .isDeleting=${this.deleteDialogIsDeleting}
        @close-delete-dialog=${()=>this.closeDeleteDialog()}
        @confirm-delete=${()=>{this.confirmDelete()}}>
      </theme-primitive-delete-dialog>

      <theme-primitive-rename-dialog
        .open=${this.renameDialogOpen}
        .dependents=${this.renameDialogDependents}
        .path=${this.pendingRenameModel?.path??""}
        .isSaving=${this.editorIsSaving}
        @close-rename-dialog=${()=>this.closeRenameDialog()}
        @confirm-rename=${()=>{this.confirmRename()}}>
      </theme-primitive-rename-dialog>
    `}}customElements.define("theme-workbench-section-view",xt);function kt(t,e){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Dt(t){if(!t)return new Map;try{let e=function(a,s){for(const[o,l]of Object.entries(a)){if(!l||typeof l!="object"||Array.isArray(l))continue;const u=J(s?`${s}.${o}`:o);if("$type"in l&&"$value"in l){const b=l.$extensions?.themeWorkbench?.label;r.set(u,b||w(u));continue}e(l,u)}};const i=JSON.parse(t),r=new Map;return e(i,""),r}catch{return new Map}}
//# sourceMappingURL=theme-workbench.js.map
