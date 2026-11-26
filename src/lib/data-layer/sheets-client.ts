import { getSheetsWebAppUrl } from "./server-db";

export async function sheetsGet<T>(
  resource: string,
  params: Record<string, string> = {}
): Promise<T> {
  const baseUrl = getSheetsWebAppUrl();
  if (!baseUrl) {
    throw new Error("GOOGLE_SHEETS_WEBAPP_URL belum diatur.");
  }

  const url = new URL(baseUrl);
  url.searchParams.set("resource", resource);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") {
      url.searchParams.set(k, v);
    }
  }

  const res = await fetch(url.toString(), {
    method: "GET",
    cache: "no-store",
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`Google Sheets merespons dengan status ${res.status}.`);
  }

  const body = (await res.json()) as { ok?: boolean; data?: T; error?: string };
  if (body.error) {
    throw new Error(body.error);
  }
  return (body.data !== undefined ? body.data : body) as T;
}

export async function sheetsPost<T>(
  resource: string,
  action: "create" | "update" | "delete",
  payload: Record<string, unknown>
): Promise<T> {
  const baseUrl = getSheetsWebAppUrl();
  if (!baseUrl) {
    throw new Error("GOOGLE_SHEETS_WEBAPP_URL belum diatur.");
  }

  const res = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resource, action, payload }),
    cache: "no-store",
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`Google Sheets merespons dengan status ${res.status}.`);
  }

  const body = (await res.json()) as { ok?: boolean; data?: T; error?: string };
  if (body.error) {
    throw new Error(body.error);
  }
  return (body.data !== undefined ? body.data : body) as T;
}
