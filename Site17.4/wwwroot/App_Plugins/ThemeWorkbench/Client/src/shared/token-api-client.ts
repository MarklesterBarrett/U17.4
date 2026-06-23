import type {
  DeleteCheck,
  DtcgImportPreviewResult,
  DtcgImportResponse,
  DtcgImportStrategy,
  SemanticTokenEditorModel,
  ThemeWorkbenchState,
  TokenEditorModel
} from "./token-types";
import { UMB_AUTH_CONTEXT } from "@umbraco-cms/backoffice/auth";
import type { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";

const baseUrl = "/umbraco/management/api/v1/theme-workbench";

interface DeleteRequestParams {
  id?: string;
  path: string;
  type?: string;
}

class ApiError extends Error {
  status: number;
  bodyText: string;
  url: string;
  method: string;
  requestBody?: string;

  constructor(message: string, status: number, bodyText: string, url: string, method: string, requestBody?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.bodyText = bodyText;
    this.url = url;
    this.method = method;
    this.requestBody = requestBody;
  }
}

async function readJson<T>(
  response: Response,
  requestDetails: { url: string; method: string; requestBody?: string },
): Promise<T> {
  if (response.ok) {
    return (await response.json()) as T;
  }

  const bodyText = await response.text();
  let responseData: Record<string, unknown> | undefined;

  if (bodyText) {
    try {
      responseData = JSON.parse(bodyText) as Record<string, unknown>;
    } catch {
      responseData = undefined;
    }
  }

  let message = getResponseMessage(responseData) ?? (response.statusText || "Request failed.");
  const conflictAlias = getConflictAlias(bodyText, requestDetails.requestBody);
  const requestKind = getRequestKind(requestDetails);

  if (response.status === 400 && requestKind === "save" && !message.trim() && conflictAlias) {
    message = `A token with the alias "${conflictAlias}" already exists.`;
  } else if (response.status === 400 && requestKind === "save" && !getResponseMessage(responseData)) {
    message = "The token could not be saved. Check the highlighted fields.";
  } else if (response.status === 409 || /already exists/i.test(bodyText)) {
    message = conflictAlias
      ? `A token with the alias "${conflictAlias}" already exists.`
      : "A token with this alias already exists.";
  } else if (response.status >= 500) {
    message = getServerErrorMessage(requestKind);
  }

  console.error("Theme Workbench API request failed.", {
    url: requestDetails.url,
    method: requestDetails.method,
    requestBody: requestDetails.requestBody,
    status: response.status,
    statusText: response.statusText,
    bodyText,
    responseData
  });

  throw new ApiError(
    message,
    response.status,
    bodyText,
    requestDetails.url,
    requestDetails.method,
    requestDetails.requestBody,
  );
}

function getRequestKind(requestDetails: { url: string; method: string }): "save" | "delete" | "import" | "publish" | "load" {
  if (
    requestDetails.method === "DELETE" &&
    (requestDetails.url.includes("/foundation-primitives") || requestDetails.url.includes("/semantic-tokens"))
  ) {
    return "delete";
  }

  if (requestDetails.method === "POST" && requestDetails.url.endsWith("/foundation-primitives")) {
    return "save";
  }

  if (requestDetails.method === "POST" && requestDetails.url.endsWith("/semantic-tokens")) {
    return "save";
  }

  if (requestDetails.method === "POST" && requestDetails.url.endsWith("/import")) {
    return "import";
  }

  if (requestDetails.method === "POST" && requestDetails.url.endsWith("/publish")) {
    return "publish";
  }

  return "load";
}

function getServerErrorMessage(requestKind: "save" | "delete" | "import" | "publish" | "load"): string {
  switch (requestKind) {
    case "delete":
      return "The token could not be deleted because of a server error.";
    case "import":
      return "The token JSON could not be imported because of a server error.";
    case "publish":
      return "Generated CSS could not be published because of a server error.";
    case "load":
      return "The workbench request failed because of a server error.";
    case "save":
    default:
      return "The token could not be saved because of a server error.";
  }
}

function getResponseMessage(responseData?: Record<string, unknown>): string | undefined {
  const message = responseData?.message;
  if (typeof message === "string" && message.trim()) {
    return message;
  }

  const detail = responseData?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  const title = responseData?.title;
  if (typeof title === "string" && title.trim()) {
    return title;
  }

  return undefined;
}

function getConflictAlias(bodyText: string, requestBody?: string): string | undefined {
  if (!/already exists/i.test(bodyText)) {
    return undefined;
  }

  const pathMatch = bodyText.match(/[a-z-]+\.([a-z0-9.-]+)/i);
  if (pathMatch?.[1]) {
    return pathMatch[1];
  }

  if (!requestBody) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(requestBody) as { path?: string };
    if (!parsed.path) {
      return undefined;
    }

    const separatorIndex = parsed.path.indexOf(".");
    return separatorIndex >= 0 ? parsed.path.slice(separatorIndex + 1) : parsed.path;
  } catch {
    return undefined;
  }
}

async function getAuthHeaders(host: UmbLitElement): Promise<Record<string, string>> {
  const authContext = await host.getContext(UMB_AUTH_CONTEXT);
  const token = await authContext?.getLatestToken();

  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function requestJson<T>(
  host: UmbLitElement,
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const method = init.method ?? "GET";
  const requestBody = typeof init.body === "string" ? init.body : undefined;
  const authHeaders = await getAuthHeaders(host);

  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      ...authHeaders,
      ...(init.headers ?? {})
    }
  });

  return readJson<T>(response, { url, method, requestBody });
}

export const tokenApiClient = {
  async getState(host: UmbLitElement): Promise<ThemeWorkbenchState> {
    return requestJson<ThemeWorkbenchState>(host, `${baseUrl}/state`);
  },

  async savePrimitive(host: UmbLitElement, model: TokenEditorModel): Promise<ThemeWorkbenchState> {
    const requestBody = JSON.stringify(model);
    console.debug("Theme Workbench save request.", {
      url: `${baseUrl}/foundation-primitives`,
      method: "POST",
      payload: model
    });

    return requestJson<ThemeWorkbenchState>(host, `${baseUrl}/foundation-primitives`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: requestBody
    });
  },

  async saveSemantic(host: UmbLitElement, model: SemanticTokenEditorModel): Promise<ThemeWorkbenchState> {
    const requestBody = JSON.stringify(model);

    return requestJson<ThemeWorkbenchState>(host, `${baseUrl}/semantic-tokens`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: requestBody
    });
  },

  async reorderTokens(host: UmbLitElement, orderedPaths: string[]): Promise<ThemeWorkbenchState> {
    return requestJson<ThemeWorkbenchState>(host, `${baseUrl}/reorder`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ orderedPaths })
    });
  },

  async deletePrimitive(host: UmbLitElement, params: DeleteRequestParams): Promise<ThemeWorkbenchState> {
    return requestJson<ThemeWorkbenchState>(
      host,
      `${baseUrl}/foundation-primitives?${buildDeleteQuery(params)}`,
      {
        method: "DELETE",
      },
    );
  },

  async deleteSemantic(host: UmbLitElement, params: DeleteRequestParams): Promise<ThemeWorkbenchState> {
    return requestJson<ThemeWorkbenchState>(
      host,
      `${baseUrl}/semantic-tokens?${buildDeleteQuery(params)}`,
      {
        method: "DELETE",
      },
    );
  },

  async getDeleteCheck(host: UmbLitElement, params: DeleteRequestParams): Promise<DeleteCheck> {
    return requestJson<DeleteCheck>(
      host,
      `${baseUrl}/foundation-primitives/delete-check?${buildDeleteQuery(params)}`,
      {},
    );
  },

  async getSemanticDeleteCheck(host: UmbLitElement, params: DeleteRequestParams): Promise<DeleteCheck> {
    return requestJson<DeleteCheck>(
      host,
      `${baseUrl}/semantic-tokens/delete-check?${buildDeleteQuery(params)}`,
      {},
    );
  },

  async importJson(host: UmbLitElement, json: string): Promise<ThemeWorkbenchState> {
    return requestJson<ThemeWorkbenchState>(host, `${baseUrl}/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ json })
    });
  },

  async previewDtcgImport(host: UmbLitElement, json: string): Promise<DtcgImportPreviewResult> {
    return requestJson<DtcgImportPreviewResult>(host, `${baseUrl}/dtcg/preview`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ json })
    });
  },

  async importDtcg(host: UmbLitElement, json: string, strategy: DtcgImportStrategy): Promise<DtcgImportResponse> {
    return requestJson<DtcgImportResponse>(host, `${baseUrl}/dtcg/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ json, strategy })
    });
  },

  async exportJson(host: UmbLitElement): Promise<Blob> {
    const authHeaders = await getAuthHeaders(host);
    const response = await fetch(`${baseUrl}/export`, {
      credentials: "include",
      headers: authHeaders
    });

    if (!response.ok) {
      throw new Error("Export failed.");
    }

    return response.blob();
  },

  async publish(host: UmbLitElement): Promise<ThemeWorkbenchState> {
    return requestJson<ThemeWorkbenchState>(host, `${baseUrl}/publish`, {
      method: "POST",
      headers: {}
    });
  }
};

function buildDeleteQuery(params: DeleteRequestParams): string {
  const query = new URLSearchParams({ path: params.path });

  if (params.id) {
    query.set("id", params.id);
  }

  if (params.type) {
    query.set("type", params.type);
  }

  return query.toString();
}
