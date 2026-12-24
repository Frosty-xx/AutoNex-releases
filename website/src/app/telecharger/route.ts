import { latestRelease } from "@/lib/release";
import { SITE } from "@/lib/site";

/** A stable link to the newest installer. Falls back to the releases page on GitHub. */
export async function GET() {
  const release = await latestRelease();
  return new Response(null, {
    status: 302,
    headers: { Location: release?.url ?? `${SITE.releases}/latest`, "Cache-Control": "no-store" },
  });
}
