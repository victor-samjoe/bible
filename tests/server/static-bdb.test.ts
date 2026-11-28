import { readFile } from 'node:fs/promises';
import { describe, expect, it, vi } from 'vitest';
import { withStaticBdb } from '../../src/server/lexicon/static-bdb';
import type { LexiconRepository } from '../../src/server/lexicon/repository';

const fallback = () => ({ listOccurrences: vi.fn(), listTranslations: vi.fn(), listSources: vi.fn(), listBdbEntries: vi.fn(async () => new Map()) }) as unknown as LexiconRepository;
describe('BDB na Cloudflare', () => {
  it('recupera verbetes e suas ligações reais sem consultar o banco', async () => {
    const base=fallback();
    const repo=withStaticBdb(base, async path => new Response(await readFile(`public${path}`)));
    const words=await repo.listBdbEntries(['hbo:H7225', 'hbo:H2822', 'hbo:H7121']);
    for (const key of ['hbo:H7225','hbo:H2822','hbo:H7121']) expect(words.get(key)?.length).toBeGreaterThan(0);
    expect(words.get('hbo:H7225')?.[0]?.senseCount).toBeGreaterThan(0);
    expect(base.listBdbEntries).not.toHaveBeenCalled();
  });
  it('usa o banco quando um arquivo estiver indisponível', async () => {
    const base=fallback();
    await withStaticBdb(base, async () => new Response(null,{status:503})).listBdbEntries(['hbo:H7225']);
    expect(base.listBdbEntries).toHaveBeenCalledOnce();
  });
});
