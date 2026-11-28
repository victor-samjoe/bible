import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const corpus = JSON.parse(await readFile('data/generated/blivre.json', 'utf8'));
const manifest = JSON.parse(await readFile('public/biblia-offline/manifest.json', 'utf8'));
const chapters = new Map(corpus.chapters.map(c => [c.id, c]));
const books = new Map(corpus.books.map(b => [b.id, b]));
const bySlug = {};
for (const b of corpus.books) bySlug[b.slug] = { id:b.id, code:b.code, name:b.name, orderNo:b.order_no, chapters:{} };
for (const c of corpus.chapters) { const b=books.get(c.book_id); if (!b) throw Error('Livro ausente'); bySlug[b.slug].chapters[c.number]={id:c.id, verses:{}}; }
for (const v of corpus.verses) { const c=chapters.get(v.chapter_id), b=c && books.get(c.book_id); if (!b) throw Error('Capítulo ausente'); bySlug[b.slug].chapters[c.number].verses[v.number]=v.id; }
const directory='public/biblia-offline/reader-ids';
await mkdir(directory,{recursive:true});
let bytes=0;
for (const [slug,book] of Object.entries(bySlug)) {
  const output=JSON.stringify({version:manifest.version, translationId:corpus.books[0].translation_id, book});
  await writeFile(`${directory}/${slug}.json`,output); bytes+=Buffer.byteLength(output);
}
const navigation = manifest.files.map(item => {
  const book = bySlug[item.slug];
  if (!book || book.code !== item.book || Object.keys(book.chapters).length !== item.chapters) throw Error('Navegação divergente');
  return { id:book.id, code:book.code, slug:item.slug, name:book.name, orderNo:book.orderNo, chapters:item.chapters };
});
await writeFile(`${directory}/navigation.json`,JSON.stringify({version:manifest.version,books:navigation}));
console.log('IDs',corpus.books.length,corpus.chapters.length,corpus.verses.length,'bytes',bytes,'manifest',createHash('sha256').update(manifest.version).digest('hex'));
