import { css, html, LitElement, nothing } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import type {
  DtcgImportPreviewResult,
  DtcgImportResult,
  DtcgImportStrategy
} from "../shared/token-types";

export class TokenJsonImportExportElement extends LitElement {
  static properties = {
    json: { type: String },
    dtcgFileName: { type: String },
    dtcgStrategy: { type: String },
    dtcgPreview: { attribute: false },
    dtcgSummary: { attribute: false },
    dtcgErrorMessage: { type: String },
    dtcgIsPreviewLoading: { type: Boolean },
    dtcgIsImporting: { type: Boolean }
  };

  static styles = css`
    :host {
      display: grid;
      gap: 1rem;
    }

    .stack,
    .section,
    .summary,
    .summary-list,
    .issue-list {
      display: grid;
      gap: 0.75rem;
    }

    .heading {
      display: grid;
      gap: 0.2rem;
    }

    .heading h2,
    .heading h3,
    .summary-list p,
    .issue-list p,
    .issue-list ul,
    .token-counts,
    .validation-copy,
    .file-name,
    .label {
      margin: 0;
    }

    .heading h2,
    .heading h3 {
      font-size: 1rem;
      color: #172033;
    }

    .file-name,
    .token-counts,
    .validation-copy,
    .label,
    .summary-list p,
    .issue-list p {
      color: #435066;
      font-size: 0.9rem;
    }

    .count-grid {
      display: grid;
      gap: 0.5rem;
    }

    .dropzone-browse {
      margin-top: 9px;
    }

    .count-row {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      color: #172033;
      font-size: 0.94rem;
    }

    .count-row strong {
      font-weight: 700;
    }

    .strategy-group {
      display: grid;
      gap: 0.5rem;
    }

    .radio-option {
      display: flex;
      gap: 0.65rem;
      align-items: start;
      padding: 0.75rem 0.875rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.5rem;
      cursor: pointer;
      background: #fff;
    }

    .radio-option:focus-within {
      border-color: var(--uui-color-interactive-emphasis, #2152a3);
      box-shadow: 0 0 0 1px var(--uui-color-interactive-emphasis, #2152a3);
    }

    .radio-option input {
      margin: 0.18rem 0 0;
    }

    .radio-copy {
      display: grid;
      gap: 0.15rem;
      min-width: 0;
    }

    .radio-title {
      color: #172033;
      font-size: 0.94rem;
      font-weight: 600;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .textarea-wrap {
      display: grid;
      gap: 0.75rem;
    }

    .issue-list ul {
      list-style: none;
      padding: 0;
      max-height: 12rem;
      overflow: auto;
      border: 1px solid #eceef2;
      border-radius: 0.5rem;
      background: #f9fafb;
    }

    .issue-list li {
      padding: 0.55rem 0.75rem;
      border-top: 1px solid #eceef2;
      color: #435066;
      font-size: 0.88rem;
      line-height: 1.35;
    }

    .issue-list li:first-child {
      border-top: 0;
    }
  `;

  declare json: string;
  declare dtcgFileName: string;
  declare dtcgStrategy: DtcgImportStrategy;
  declare dtcgPreview?: DtcgImportPreviewResult;
  declare dtcgSummary?: DtcgImportResult;
  declare dtcgErrorMessage: string;
  declare dtcgIsPreviewLoading: boolean;
  declare dtcgIsImporting: boolean;

  constructor() {
    super();
    this.json = "{}";
    this.dtcgFileName = "";
    this.dtcgStrategy = "importAsIs";
    this.dtcgPreview = undefined;
    this.dtcgSummary = undefined;
    this.dtcgErrorMessage = "";
    this.dtcgIsPreviewLoading = false;
    this.dtcgIsImporting = false;
  }

  private onInput(event: Event) {
    const element = event.target as HTMLTextAreaElement;
    this.json = element.value;
    this.dispatchEvent(new CustomEvent("json-change", { detail: this.json }));
  }

  private async onDtcgFileChange(event: Event) {
    const detail = (event as CustomEvent<{
      files?: Array<File | FileSystemFileEntry>;
    }>).detail;
    const detailFile = detail?.files?.[0];
    const file = detailFile instanceof File
      ? detailFile
      : detailFile && "isFile" in detailFile && typeof detailFile.file === "function"
        ? await getFileFromEntry(detailFile)
        : null;

    if (!file) {
      return;
    }

    this.dispatchEvent(new CustomEvent("dtcg-file-selected", {
      detail: {
        fileName: file.name,
        json: await file.text()
      }
    }));
  }

  private onStrategyChange(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    const strategy = target.value as DtcgImportStrategy;
    this.dispatchEvent(new CustomEvent("dtcg-strategy-change", { detail: strategy }));
  }

  private onBrowseClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();

    const dropzone = this.renderRoot.querySelector<{
      browse?: () => void;
    }>("#browse-dropzone");

    dropzone?.browse?.();
  }

  private renderPreview() {
    if (this.dtcgIsPreviewLoading) {
      return html`<uui-loader-bar></uui-loader-bar>`;
    }

    if (!this.dtcgPreview) {
      return nothing;
    }

    return html`
      <div class="summary">
        <div class="heading">
          <h3>Import DTCG Tokens</h3>
          <p class="token-counts">Found ${formatCount(getDetectedTokenCount(this.dtcgPreview))} tokens</p>
        </div>

        <div class="count-grid">
          <p class="label">Types</p>
          ${this.dtcgPreview.typeCounts.map((item) => html`
            <div class="count-row">
              <span>${formatCount(item.count)} ${formatTypeName(item.type)}</span>
            </div>
          `)}
        </div>

        <div class="count-grid">
          <p class="label">References</p>
          <div class="count-row">
            <span>${formatCount(this.dtcgPreview.detectedReferenceCount)} detected</span>
          </div>
        </div>

        <div class="count-grid">
          <p class="label">Validation</p>
          <div class="count-row">
            <span>${formatCount(getSupportedTokenCount(this.dtcgPreview))} supported</span>
          </div>
          <div class="count-row">
            <span>${formatCount(getUnsupportedTokenCount(this.dtcgPreview))} unsupported</span>
          </div>
          <p class="validation-copy">Detected format appears to be: ${getDetectedFormatLabel(this.dtcgPreview)}</p>
        </div>
      </div>
    `;
  }

  private renderValidation() {
    if (!this.dtcgPreview || getCanImportFromPreview(this.dtcgPreview)) {
      return nothing;
    }

    return html`
      <uui-alert color="warning">
        <p class="validation-copy">${getValidationMessage(this.dtcgPreview)}</p>
        <p class="validation-copy">Detected format appears to be: ${getDetectedFormatLabel(this.dtcgPreview)}</p>
      </uui-alert>
    `;
  }

  private renderSummary() {
    if (!this.dtcgSummary) {
      return nothing;
    }

    return html`
      <uui-box>
        <div class="summary-list">
          <div class="heading">
            <h3>Import Summary</h3>
          </div>
          <p>Imported primitives: ${formatCount(this.dtcgSummary.importedPrimitiveCount)}</p>
          <p>Imported semantics: ${formatCount(this.dtcgSummary.importedSemanticCount)}</p>
          <p>Skipped: ${formatCount(this.dtcgSummary.skippedCount)}</p>
          <p>Unresolved references: ${formatCount(this.dtcgSummary.unresolvedReferenceCount)}</p>
          <p>Duplicate conflicts: ${formatCount(this.dtcgSummary.duplicateConflictCount)}</p>
          ${renderIssueSection("Skipped tokens", this.dtcgSummary.skippedTokens)}
          ${renderIssueSection("Unresolved references", this.dtcgSummary.unresolvedReferences)}
          ${renderIssueSection("Conflicts", this.dtcgSummary.conflicts)}
        </div>
      </uui-box>
    `;
  }

  render() {
    const canImportDtcg = !!this.dtcgStrategy &&
      !!this.dtcgPreview &&
      getCanImportFromPreview(this.dtcgPreview) &&
      !this.dtcgIsPreviewLoading &&
      !this.dtcgIsImporting;

    return html`
      <uui-box>
        <div class="stack">
          <div class="heading">
            <h2>Import DTCG Tokens</h2>
            ${this.dtcgFileName
              ? html`<p class="file-name">${this.dtcgFileName}</p>`
              : nothing}
          </div>

          ${this.dtcgErrorMessage
            ? html`<uui-alert color="danger">${this.dtcgErrorMessage}</uui-alert>`
            : nothing}

          ${this.renderValidation()}

          <uui-file-dropzone
            id="browse-dropzone"
            label="Choose DTCG JSON file"
            accept="application/json,.json"
            @change=${this.onDtcgFileChange}>
            Drop files here
            <uui-button
              class="dropzone-browse"
              look="primary"
              label="Browse"
              @click=${this.onBrowseClick}>
              Browse
            </uui-button>
          </uui-file-dropzone>

          ${this.renderPreview()}

          <div class="section">
            <p class="label">Import Strategy</p>
            <div class="strategy-group" role="radiogroup" aria-label="Import strategy">
              <label class="radio-option">
                <input
                  type="radio"
                  name="dtcg-import-strategy"
                  value="importAsIs"
                  ?checked=${this.dtcgStrategy === "importAsIs"}
                  @change=${this.onStrategyChange}>
                <span class="radio-copy">
                  <span class="radio-title">Import everything as-is</span>
                </span>
              </label>
              <label class="radio-option">
                <input
                  type="radio"
                  name="dtcg-import-strategy"
                  value="convertReferencesToSemantic"
                  ?checked=${this.dtcgStrategy === "convertReferencesToSemantic"}
                  @change=${this.onStrategyChange}>
                <span class="radio-copy">
                  <span class="radio-title">Convert references to Semantic Tokens</span>
                </span>
              </label>
            </div>
          </div>

          <div class="actions">
            <uui-button
              label=${this.dtcgIsImporting ? "Importing..." : "Import"}
              look="primary"
              color="positive"
              ?disabled=${!canImportDtcg}
              @click=${() => this.dispatchEvent(new CustomEvent("import-dtcg"))}>
              ${this.dtcgIsImporting ? "Importing..." : "Import"}
            </uui-button>
          </div>
        </div>
      </uui-box>

      ${this.renderSummary()}

      <uui-box>
        <div class="textarea-wrap">
          <div class="actions">
            <uui-button label="Import JSON" look="secondary" @click=${() => this.dispatchEvent(new CustomEvent("import-json"))}>
              Import JSON
            </uui-button>
            <uui-button label="Export JSON" look="secondary" @click=${() => this.dispatchEvent(new CustomEvent("export-json"))}>
              Export JSON
            </uui-button>
          </div>
          <uui-textarea label="Token JSON" .value=${this.json} rows="20" @input=${this.onInput}></uui-textarea>
        </div>
      </uui-box>
    `;
  }
}

customElements.define("token-json-import-export", TokenJsonImportExportElement);

function formatCount(value: number) {
  return new Intl.NumberFormat("en-GB").format(value);
}

function formatTypeName(type: string) {
  switch (type) {
    case "fontWeight":
      return "FontWeight";
    default:
      return type.charAt(0).toUpperCase() + type.slice(1);
  }
}

function renderIssueSection(title: string, issues: Array<{ tokenName: string; reason: string }>) {
  if (issues.length === 0) {
    return nothing;
  }

  return html`
    <div class="issue-list">
      <p>${title}</p>
      <ul>
        ${issues.map((issue) => html`<li><strong>${issue.tokenName}</strong>: ${issue.reason}</li>`)}
      </ul>
    </div>
  `;
}

function getDetectedTokenCount(preview: DtcgImportPreviewResult) {
  if (Number.isFinite(preview.totalTokenCount)) {
    return preview.totalTokenCount;
  }

  return preview.typeCounts.reduce((sum, item) => sum + item.count, 0);
}

function getSupportedTokenCount(preview: DtcgImportPreviewResult) {
  if (Number.isFinite(preview.supportedTokenCount) && preview.supportedTokenCount > 0) {
    return preview.supportedTokenCount;
  }

  return preview.typeCounts.reduce((sum, item) => sum + (isClientSupportedTokenType(item.type) ? item.count : 0), 0);
}

function getUnsupportedTokenCount(preview: DtcgImportPreviewResult) {
  if (Number.isFinite(preview.unsupportedTokenCount)) {
    return preview.unsupportedTokenCount;
  }

  return Math.max(0, getDetectedTokenCount(preview) - getSupportedTokenCount(preview));
}

function getDetectedFormatLabel(preview: DtcgImportPreviewResult) {
  return preview.detectedFormat?.trim() || "Unknown";
}

function getValidationMessage(preview: DtcgImportPreviewResult) {
  return preview.validationMessage?.trim() || "No supported tokens were found in this file.";
}

function getCanImportFromPreview(preview: DtcgImportPreviewResult) {
  const supportedTokenCount = getSupportedTokenCount(preview);
  if (supportedTokenCount > 0) {
    return true;
  }

  if (typeof preview.canImport === "boolean") {
    return preview.canImport;
  }

  return false;
}

function isClientSupportedTokenType(type: string) {
  switch (type.trim().toLowerCase()) {
    case "color":
    case "dimension":
    case "number":
    case "fontweight":
      return true;
    default:
      return false;
  }
}

async function getFileFromEntry(entry: FileSystemFileEntry): Promise<File | null> {
  return new Promise((resolve) => {
    entry.file(
      (file) => resolve(file),
      () => resolve(null),
    );
  });
}
