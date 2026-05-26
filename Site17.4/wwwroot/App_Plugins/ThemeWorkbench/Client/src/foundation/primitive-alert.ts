import { html, nothing } from "@umbraco-cms/backoffice/external/lit";

export function renderPrimitiveErrorAlert(message: string) {
  return message
    ? html`<uui-alert color="danger">${message}</uui-alert>`
    : nothing;
}
