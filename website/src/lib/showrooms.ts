import "server-only";

/**
 * The showrooms and their websites, in the shared Supabase database. The functions called here are in supabase/admin_websites.sql.
 * The secret key opens the whole database: it stays on the server, and only pages and actions that called hasSession() come here.
 */
export type WebsiteStatus = "online" | "hidden" | "off" | "ended" | "none";

export type Showroom = {
  id: string;
  name: string;
  phone: string;
  synced_at: string;
  vehicles: number;
  address: string | null;
  /** The last day online, or null without an end date. */
  ends_on: string | null;
  status: WebsiteStatus;
};

export type WebsiteCode = {
  hash: string;
  address: string;
  ends_on: string | null;
  created_at: string;
  expires_at: string;
  used_at: string | null;
  used_by: string | null;
  /** The address already has a website: the code renews it, or moves it to another PC. */
  renews: boolean;
};

const settings = () => ({ url: process.env.SUPABASE_URL?.trim().replace(/\/+$/, ""), key: process.env.SUPABASE_SECRET_KEY?.trim() });

export const isDatabaseConfigured = () => Boolean(settings().url && settings().key);

async function call<T>(name: string, values: Record<string, string | boolean | null> = {}): Promise<T> {
  const { url, key } = settings();
  if (!url || !key) throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is missing");
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(values),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const body = await response.text();
  if (!response.ok) {
    let message = body;
    try { message = JSON.parse(body).message ?? body; } catch { /* Not JSON: a gateway page. */ }
    throw new Error(message || `HTTP ${response.status}`);
  }
  return (body ? JSON.parse(body) : null) as T;
}

export const listShowrooms = () => call<Showroom[]>("admin_showrooms");
export const listCodes = () => call<WebsiteCode[]>("admin_website_codes");
export const setWebsiteEnd = (showroomId: string, endsOn: string | null) => call<null>("admin_set_website_end", { p_showroom_id: showroomId, p_ends_on: endsOn });
export const turnWebsite = (showroomId: string, on: boolean) => call<null>("admin_turn_website", { p_showroom_id: showroomId, p_on: on });
/** The only time the code can be read. */
export const createCode = (address: string, endsOn: string | null) => call<string>("admin_create_website_code", { p_address: address, p_ends_on: endsOn });
export const cancelCode = (hash: string) => call<null>("admin_cancel_website_code", { p_hash: hash });
