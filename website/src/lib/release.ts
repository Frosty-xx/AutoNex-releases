import { SITE } from "./site";

export type Release = { version: string; url: string; size: string | null; date: string | null };

/**
 * The newest installer, read from the same latest.yml that installed copies use for their updates.
 * A new release therefore shows up here by itself. Null when GitHub cannot be reached.
 */
export async function latestRelease(): Promise<Release | null> {
  try {
    const response = await fetch(`${SITE.releases}/latest/download/latest.yml`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    const yml = await response.text();
    const field = (name: string) => yml.match(new RegExp(`^\\s*${name}:\\s*'?([^'\\r\\n]+)'?`, "m"))?.[1].trim();

    const version = field("version");
    const file = field("path");
    if (!version || !file || !/^\d+\.\d+\.\d+$/.test(version) || !/^[\w.-]+\.exe$/.test(file)) return null;

    const bytes = Number(field("size"));
    const date = new Date(field("releaseDate") ?? "");
    return {
      version,
      url: `${SITE.releases}/download/v${version}/${file}`,
      size: bytes ? `${Math.round(bytes / 1_000_000)}\u00a0Mo` : null,
      date: Number.isNaN(date.getTime())
        ? null
        : new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Africa/Algiers" }).format(date),
    };
  } catch {
    return null;
  }
}
