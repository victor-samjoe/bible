"use client";
import { useState } from "react";
import styles from "./chapter-context.module.css";

export function ChapterContext({ bookName }: { bookName: string }) {
  const [open, setOpen] = useState(false);
  const genesis = bookName.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase() === "genesis";
  return <>
    <button className={styles.trigger} type="button" onClick={() => setOpen(true)}>Contexto</button>
    {open ? <div className={styles.backdrop} onClick={() => setOpen(false)} role="presentation">
      <section className={styles.sheet} role="dialog" aria-modal="true" aria-label={`Contexto de ${bookName}`} onClick={(e)=>e.stopPropagation()}>
        <header><h2>{bookName}</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Fechar contexto">×</button></header>
        {genesis ? <div className={styles.content}>
          <p className={styles.intro}>Gênesis abre a Bíblia com narrativas sobre as origens e sobre a família de Abraão.</p>
          <h3>Como o livro se organiza</h3>
          <p><strong>Gênesis 1–11</strong> apresenta a criação, a humanidade, o dilúvio e Babel. <strong>Gênesis 12–50</strong> acompanha Abraão, Sara e seus descendentes, incluindo as histórias de Jacó e José.</p>
          <h3>Autoria e período</h3>
          <p>A tradição judaica e cristã associa o Pentateuco a Moisés. Na pesquisa histórica, há diferentes propostas sobre a formação do texto, suas fontes e sua redação; não há uma data única apresentada aqui como definitiva.</p>
          <h3>Para observar na leitura</h3>
          <p>O livro retoma temas como criação, bênção, promessa, família e terra. Gênesis 1:1–2:3 apresenta a criação em uma sequência de dias; a narrativa que começa em 2:4 dá destaque ao ser humano e ao jardim.</p>
          <p className={styles.source}>Fonte para aprofundar: <a href="https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/genesis-book" target="_blank" rel="noreferrer">Genesis, Book of — Encyclopaedia Judaica</a>. Organização e texto introdutório: Bíblia Bereanos.</p>
        </div> : <div className={styles.content}><p>Informações de autoria, destinatários, período e temas serão exibidas aqui conforme forem revisadas pela curadoria.</p><p>Este texto ainda não substitui uma ficha histórica validada para este livro.</p></div>}
      </section>
    </div> : null}
  </>;
}
