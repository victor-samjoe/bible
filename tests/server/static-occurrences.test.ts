import { readFile } from 'node:fs/promises';
import { describe, expect, it, vi } from 'vitest';
import { withStaticOccurrences } from '../../src/server/lexicon/static-occurrences';
import type { LexiconRepository } from '../../src/server/lexicon/repository';

const fallback = () => ({ listOccurrences:vi.fn(async()=>[]), listTranslations:vi.fn(), listBdbEntries:vi.fn(), listSources:vi.fn() }) as unknown as LexiconRepository;
describe('ocorrências de Gênesis na Cloudflare',()=>{
  it('carrega os 50 capítulos com chaves lexicais e integridade verificada',async()=>{
    const base=fallback();
    const repo=withStaticOccurrences(base,async path=>new Response(await readFile(`public${path}`)));
    for(let chapter=1;chapter<=50;chapter++) {
      const rows=await repo.listOccurrences([`GEN ${chapter}:1`]);
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.some(row=>row.lexemeKey.length>0)).toBe(true);
    }
    expect(base.listOccurrences).not.toHaveBeenCalled();
  });
  it('recorre ao banco para outros livros e para dados corrompidos',async()=>{
    const base=fallback(), repo=withStaticOccurrences(base,async()=>new Response('{}'));
    await repo.listOccurrences(['GEN 1:1']); await repo.listOccurrences(['EXO 1:1']);
    expect(base.listOccurrences).toHaveBeenCalledTimes(2);
  });
});
