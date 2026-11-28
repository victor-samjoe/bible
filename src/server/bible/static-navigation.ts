import { z } from 'zod';
import { OFFLINE_MANIFEST_PATH, verifyManifest } from '../../domain/offline/package';

const schema = z.object({ version: z.string().length(64), books: z.array(z.object({
  id: z.string().uuid(), code: z.string().min(1), slug: z.string().regex(/^[a-z0-9-]+$/u),
  name: z.string().min(1), orderNo: z.number().int().min(1).max(66), chapters: z.number().int().min(1).max(150),
})).length(66) });

export async function readStaticNavigation(readAsset: (path: string) => Promise<Response>) {
  try {
    const [manifestResponse, navigationResponse] = await Promise.all([
      readAsset(OFFLINE_MANIFEST_PATH), readAsset('/biblia-offline/reader-ids/navigation.json'),
    ]);
    if (!manifestResponse.ok || !navigationResponse.ok) return null;
    const manifest = verifyManifest(await manifestResponse.json());
    const navigation = schema.safeParse(await navigationResponse.json());
    if (!manifest.ok || !navigation.success || navigation.data.version !== manifest.manifest.version) return null;
    const books = navigation.data.books;
    if (manifest.manifest.files.length !== books.length || books.some((book, index) => {
      const file = manifest.manifest.files[index];
      return !file || book.code !== file.book || book.slug !== file.slug || book.name !== file.name || book.orderNo !== file.order || book.chapters !== file.chapters;
    })) return null;
    return { books: books.map(({ id, code, slug, name, orderNo }) => ({ id, code, slug, name, orderNo })), chapterCounts: Object.fromEntries(books.map(b => [b.slug, b.chapters])) };
  } catch { return null; }
}
