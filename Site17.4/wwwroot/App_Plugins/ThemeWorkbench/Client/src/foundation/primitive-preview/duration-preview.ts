import { html, type TemplateResult } from "@umbraco-cms/backoffice/external/lit";

export function renderDurationPreview(value: string, unit?: string): TemplateResult {
  return html`
    <span class="primitive-preview primitive-preview--duration" aria-hidden="true">
      <span class="primitive-preview__glyph">
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="0.5">
          <circle cx="6" cy="6.5" r="3.25"></circle>
          <path d="M6 1.5v1.5"></path>
          <path d="M6 6.5 7.8 5.2"></path>
        </svg>
      </span>
    </span>
  `;
}

function formatDurationValue(value: string, unit?: string): string {
  const trimmedValue = value.trim() || "0";
  const trimmedUnit = unit?.trim() || "ms";
  return `${trimmedValue} ${trimmedUnit}`;
}
