import { countSenses, senseDepth, type BdbSense } from '../../domain/lexicon/records';
import type { BdbEntryView } from '../../domain/lexicon/word-analysis-view';
import type { LexiconRepository } from './repository';

/** Mantém a revisão editorial no banco; apenas BDB público vem dos arquivos. */
export function withStaticBdb(base: LexiconRepository, readAsset: (path: string) => Promise<Response>): LexiconRepository {
  return {
    ...base,
    async listBdbEntries(keys) {
      const wanted = [...new Set(keys)].filter(key => /^hbo:H\d+[a-z]?$/i.test(key));
      if (!wanted.length) return new Map();
      const parts = new Map<string, string[]>();
      for (const key of wanted) {
        const match = /^hbo:H(\d+)/i.exec(key);
        if (!match) continue;
        const part=String(Math.floor(Number(match[1])/100)).padStart(3,'0');
        parts.set(part, [...(parts.get(part) ?? []), key]);
      }
      try {
        const all = await Promise.all([...parts].map(async ([part, requested]) => {
          const response = await readAsset(`/lexico-bdb/v1/${part}.json`);
          if (response.status === 404) return [] as [string, BdbEntryView[]][];
          if (!response.ok) throw Error('arquivo indisponível');
          const payload = await response.json() as { schema?: string; shard?: string; records?: Record<string, unknown> };
          if (payload.schema !== 'bereanos.bdb/1' || payload.shard !== part || !payload.records || typeof payload.records !== 'object') throw Error('arquivo inválido');
          return requested.flatMap(key => {
            const values = payload.records?.[key];
            if (values === undefined) return [];
            if (!Array.isArray(values)) throw Error('verbete inválido');
            const entries: BdbEntryView[] = values.map(value => {
              const entry = value as { bdbId?: unknown; lemma?: { value?: unknown }; partOfSpeech?: {value?: unknown} | null; isRoot?: unknown; definitions?: { value?: unknown }[]; senses?: BdbSense[] };
              if (typeof entry.bdbId !== 'string' || typeof entry.lemma?.value !== 'string' || typeof entry.isRoot !== 'boolean' || !Array.isArray(entry.definitions) || !Array.isArray(entry.senses) || entry.definitions.some(x => typeof x.value !== 'string')) throw Error('verbete inválido');
              const senses=entry.senses;
              return { bdbId:entry.bdbId, lemma:entry.lemma.value, partOfSpeech: typeof entry.partOfSpeech?.value === 'string' ? entry.partOfSpeech.value : null, isRoot:entry.isRoot,
                definitions:entry.definitions.map(x => x.value as string), senses, senseCount:countSenses(senses), maxDepth:senseDepth(senses) };
            });
            entries.sort((a,b)=>a.bdbId.localeCompare(b.bdbId));
            return [[key, entries] as [string, BdbEntryView[]]];
          });
        }));
        console.info(JSON.stringify({ event: 'lexicon_bdb_source', source: 'cloudflare_assets' }));
        return new Map(all.flat());
      } catch {
        console.info(JSON.stringify({ event: 'lexicon_bdb_source', source: 'supabase_fallback' }));
        return base.listBdbEntries(keys);
      }
    },
  };
}
