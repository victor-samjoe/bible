import { getDatabaseAsync } from "../db/client";
import { createLexiconReader } from "./reader";
import { createDrizzleLexiconRepository } from "./repository";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { withStaticBdb } from "./static-bdb";
import { withStaticOccurrences } from "./static-occurrences";

/**
 * A pré-visualização de rascunho é decidida **no servidor**, por
 * `LEXICON_PREVIEW_DRAFTS`. Não é parâmetro de consulta: se fosse, qualquer
 * visitante veria texto não revisado trocando a URL, e o aviso de revisão
 * pendente deixaria de valer para quem importa.
 */
function previewDrafts(env: Record<string, unknown> | undefined): boolean {
  const fromBinding = env?.LEXICON_PREVIEW_DRAFTS;
  const value = typeof fromBinding === "string" ? fromBinding : process.env.LEXICON_PREVIEW_DRAFTS;
  return value?.trim().toLowerCase() === "true";
}

export async function getLexiconReader() {
  const database = await getDatabaseAsync();
  let repository = database ? createDrizzleLexiconRepository(database) : null;
  if (repository) {
    try {
      const { env } = await getCloudflareContext({ async: true });
      const assets = (env as unknown as { ASSETS?: { fetch: (request: Request) => Promise<Response> } }).ASSETS;
      if (assets && typeof assets.fetch === 'function') {
        const readAsset = (path: string) => assets.fetch(new Request(`https://assets.internal${path}`));
        repository = withStaticOccurrences(withStaticBdb(repository, readAsset), readAsset);
      }
    } catch { /* fora do Worker, mantém o repositório existente */ }
  }
  return createLexiconReader(
    repository,
    { previewDrafts: previewDrafts(undefined) },
  );
}
