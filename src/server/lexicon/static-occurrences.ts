import type { OccurrenceRow } from '../../domain/lexicon/word-analysis-view';
import type { LexiconRepository } from './repository';

type CompactRow = [number,string,string,string,string|null,string|null,string|null,string|null,string|null,string|null,string];
/** Gênesis foi comparado campo a campo com os capítulos publicados. */
export function withStaticOccurrences(base: LexiconRepository, readAsset: (path:string)=>Promise<Response>): LexiconRepository {
  return { ...base, async listOccurrences(refs) {
    if (!refs.length) return [];
    const parsed=refs.map(ref => /^GEN ([1-9]\d?):([1-9]\d{0,2})$/u.exec(ref));
    if (parsed.some(x=>!x || Number(x[1])>50)) return base.listOccurrences(refs);
    try {
      const chapters=[...new Set(parsed.map(x=>Number(x?.[1])))];
      const chunks=await Promise.all(chapters.map(async chapter=>{
        const response=await readAsset(`/lexico-capitulos/v1/hbo/GEN-${chapter}.json`);
        if (!response.ok) throw Error('bloco indisponível');
        const data=await response.json() as { l:string;b:string;c:number;h:string;p:{v:Record<string,CompactRow[]>} };
        if (data.l!=='hbo' || data.b!=='GEN' || data.c!==chapter || !/^[a-f0-9]{64}$/u.test(data.h) || !data.p?.v) throw Error('bloco inválido');
        const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data.p)));
        const hash=[...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
        if (hash!==data.h) throw Error('integridade inválida');
        return data;
      }));
      const requested=new Set(refs); const rows:OccurrenceRow[]=[];
      for(const shard of chunks) for(const [verse,items] of Object.entries(shard.p.v)) {
        const canonicalRef=`GEN ${shard.c}:${verse}`;
        if (!requested.has(canonicalRef)) continue;
        if (!Array.isArray(items)) throw Error('ocorrências inválidas');
        for(const row of items) {
          if (!Array.isArray(row) || row.length!==11 || typeof row[0]!=='number' || typeof row[1]!=='string' || typeof row[2]!=='string' || typeof row[3]!=='string' || typeof row[10]!=='string') throw Error('ocorrência inválida');
          rows.push({ sourceWordId:row[1], language:'hbo', canonicalRef, wordPosition:row[0], surface:row[2], lexemeKey:row[10], lemma:row[3], morphology:row[6], partOfSpeech:row[7], semanticDomain:row[8], gloss:row[9], entryTransliteration:row[5], entryStrongId:row[4], translation:null, bdb:[] });
        }
      }
      console.info(JSON.stringify({event:'lexicon_occurrences_source',source:'cloudflare_assets'}));
      return rows.sort((a,b)=>a.canonicalRef.localeCompare(b.canonicalRef) || (a.wordPosition ?? 0)-(b.wordPosition ?? 0) || a.sourceWordId.localeCompare(b.sourceWordId));
    } catch {
      console.info(JSON.stringify({event:'lexicon_occurrences_source',source:'supabase_fallback'}));
      return base.listOccurrences(refs);
    }
  } };
}
