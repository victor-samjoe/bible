import { z } from 'zod';
import { BLIVRE_TRANSLATION_ID } from './blivre';
import { createStaticCloudflareReader } from './static-cloudflare';
import type { ChapterReading } from '../contracts/bible';

const uuid = z.string().uuid();
const idsSchema = z.object({
  version: z.string().length(64), translationId: uuid,
  book: z.object({ id: uuid, code: z.string().min(1), name: z.string().min(1), orderNo: z.number().int().min(1).max(66),
    chapters: z.record(z.string(), z.object({ id: uuid, verses: z.record(z.string(), uuid) })) }),
});

/** Dados estáticos apenas; falha fechada permite voltar ao leitor do banco. */
export function createStaticChapterReading(readAsset: (path: string) => Promise<Response>) {
  const reader = createStaticCloudflareReader(readAsset);
  return async (slug: string, chapter: string): Promise<ChapterReading | null> => {
    if (!/^[a-z0-9-]{1,32}$/u.test(slug) || !/^[1-9][0-9]{0,2}$/u.test(chapter)) return null;
    try {
      const [result, response] = await Promise.all([
        reader.readChapter(slug, Number(chapter)),
        readAsset(`/biblia-offline/reader-ids/${slug}.json`),
      ]);
      if (!result.ok || !response.ok) return null;
      const ids = idsSchema.safeParse(await response.json());
      if (!ids.success || ids.data.version !== result.chapter.version || ids.data.translationId !== BLIVRE_TRANSLATION_ID) return null;
      const book = ids.data.book, chapterIds = book.chapters[chapter];
      if (!chapterIds || book.code !== result.chapter.book.code || book.name !== result.chapter.book.name) return null;
      const verses = result.chapter.verses.map(v => ({ ...v, id: chapterIds.verses[String(v.number)] }));
      if (verses.some(v => !v.id) || Object.keys(chapterIds.verses).length !== verses.length) return null;
      return { ok: true, translation: { id: ids.data.translationId, name: 'Bíblia Livre', attribution: result.chapter.attribution },
        book: { id: book.id, code: book.code, slug, name: book.name, orderNo: book.orderNo },
        chapter: { id: chapterIds.id, number: Number(chapter) }, verses };
    } catch { return null; }
  };
}
