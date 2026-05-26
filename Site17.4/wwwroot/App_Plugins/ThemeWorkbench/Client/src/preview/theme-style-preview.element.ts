import { css, html, LitElement } from "@umbraco-cms/backoffice/external/lit";
import "@umbraco-cms/backoffice/external/uui";
import { cssDeclarationsFromRootCss } from "../shared/token-formatters";

export class ThemeStylePreviewElement extends LitElement {
  static properties = {
    draftCss: { type: String }
  };

  static styles = css`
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
  `;

  declare draftCss: string;

  constructor() {
    super();
    this.draftCss = "";
  }

  render() {
    return html`
      <div class="preview" style=${cssDeclarationsFromRootCss(this.draftCss)}>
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
    `;
  }
}

customElements.define("theme-style-preview", ThemeStylePreviewElement);
