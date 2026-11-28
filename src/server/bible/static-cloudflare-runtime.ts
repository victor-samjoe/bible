import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createStaticCloudflareReader } from "./static-cloudflare";
import { createStaticChapterReading } from "./static-chapter-reading";
import { readStaticNavigation } from "./static-navigation";

/** Preparação para o Worker; ainda não substitui o leitor em produção. */
export async function getStaticCloudflareBibleReader() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const assets = (env as unknown as { ASSETS?: { fetch: (request: Request) => Promise<Response> } }).ASSETS;
    if (!assets || typeof assets.fetch !== "function") return null;
    return createStaticCloudflareReader((path) => assets.fetch(new Request(`https://assets.internal${path}`)));
  } catch { return null; }
}

export async function getStaticCloudflareChapter(book: string, chapter: string) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const assets = (env as unknown as { ASSETS?: { fetch: (request: Request) => Promise<Response> } }).ASSETS;
    if (!assets || typeof assets.fetch !== 'function') return null;
    return await createStaticChapterReading(path => assets.fetch(new Request(`https://assets.internal${path}`)))(book, chapter);
  } catch { return null; }
}

export async function getStaticCloudflareNavigation() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const assets = (env as unknown as { ASSETS?: { fetch: (request: Request) => Promise<Response> } }).ASSETS;
    if (!assets || typeof assets.fetch !== 'function') return null;
    return await readStaticNavigation(path => assets.fetch(new Request(`https://assets.internal${path}`)));
  } catch { return null; }
}
