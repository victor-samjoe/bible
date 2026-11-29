import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { alignmentFor, originalGroupAt, tokenizeDisplayText, translationGroupAt } from '../../src/domain/passage-alignment';

const manifest=JSON.parse(readFileSync('public/biblia-offline/manifest.json','utf8'));
const book=JSON.parse(readFileSync(`public${manifest.files.find((item:{book:string})=>item.book==='GEN').path}`,'utf8'));
const originals=JSON.parse(readFileSync('public/lexico-capitulos/v1/hbo/GEN-1.json','utf8')).p.v;

describe('amarrações na Bíblia Livre, Gênesis 1:2–31',()=>{
  it('tem trechos válidos, sem sobreposição e posições existentes no original',()=>{
    for(let verse=2;verse<=31;verse++) {
      const words=tokenizeDisplayText(book.chapters[0][verse-1]);
      const groups=alignmentFor('genesis',1,verse);
      const positions=new Set<number>(originals[String(verse)].map((row:unknown[])=>row[0] as number));
      const used=new Set<number>();
      const originalsUsed=new Set<number>();
      for(const group of groups) {
        expect(group.translationStart).toBeDefined();
        for(let i=group.translationStart!;i<group.translationStart!+group.translationTerms.length;i++) {
          expect(used.has(i)).toBe(false); used.add(i);
          expect(translationGroupAt(words,i,[group])?.id).toBe(group.id);
        }
        for(const pos of group.originalPositions) {
          expect(positions.has(pos)).toBe(true);
          expect(originalsUsed.has(pos)).toBe(false);
          originalsUsed.add(pos);
        }
      }
    }
  });
  it('distingue as duas luzes e os dois chamados',()=>{
    const light=tokenizeDisplayText(book.chapters[0][2]);
    const lightGroups=alignmentFor('genesis',1,3);
    expect(translationGroupAt(light,4,lightGroups)?.originalPositions).toEqual([4]);
    expect(translationGroupAt(light,7,lightGroups)?.originalPositions).toEqual([6]);
    const called=tokenizeDisplayText(book.chapters[0][4]);
    const callGroups=alignmentFor('genesis',1,5);
    expect(translationGroupAt(called,1,callGroups)?.originalPositions).toEqual([1]);
    expect(translationGroupAt(called,9,callGroups)?.originalPositions).toEqual([6]);
    expect(originalGroupAt(6,callGroups)?.id).toBe('chamou-noite');
  });
});
