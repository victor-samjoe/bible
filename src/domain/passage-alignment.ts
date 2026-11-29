export type AlignmentGroup = {
  readonly id: string;
  readonly translationTerms: readonly string[];
  readonly originalPositions: readonly number[];
  /** Índice no versículo desta edição; distingue palavras repetidas. */
  readonly translationStart?: number;
};

export type DisplayWord = { readonly display: string; readonly normalized: string };
const aligned = (id: string, translationStart: number, terms: string, ...originalPositions: number[]): AlignmentGroup => ({ id, translationStart, translationTerms: terms.split(" "), originalPositions });

/**
 * Alinhamentos editoriais versionados. Não são inferidos por posição: línguas
 * diferentes não preservam a mesma quantidade nem a mesma ordem de palavras.
 * A prova vertical começa em Gênesis 1:1 e será substituída pelo repositório de
 * alinhamentos revisados quando ALIGNMENT-001 for executada.
 */
const curated: Readonly<Record<string, readonly AlignmentGroup[]>> = {
  "genesis.1.1": [
    { id: "inicio", translationTerms: ["no", "principio"], originalPositions: [1] },
    { id: "criar", translationTerms: ["criou"], originalPositions: [2] },
    { id: "deus", translationTerms: ["deus"], originalPositions: [3] },
    { id: "ceus", translationTerms: ["os", "ceus"], originalPositions: [4, 5] },
    { id: "terra", translationTerms: ["e", "a", "terra"], originalPositions: [6, 7] },
  ],
  "genesis.1.2": [
    { id:"terra", translationStart:0, translationTerms:["e","a","terra"], originalPositions:[1] },
    { id:"estava", translationStart:3, translationTerms:["estava"], originalPositions:[2] },
    { id:"desordenada", translationStart:4, translationTerms:["desordenada"], originalPositions:[3] },
    { id:"vazia", translationStart:5, translationTerms:["e","vazia"], originalPositions:[4] },
    { id:"trevas", translationStart:7, translationTerms:["e","as","trevas"], originalPositions:[5] },
    { id:"sobre-abismo", translationStart:11, translationTerms:["sobre"], originalPositions:[6] },
    { id:"face-abismo", translationStart:12, translationTerms:["a","face"], originalPositions:[7] },
    { id:"abismo", translationStart:14, translationTerms:["do","abismo"], originalPositions:[8] },
    { id:"espirito", translationStart:16, translationTerms:["e","o","espirito"], originalPositions:[9] },
    { id:"deus", translationStart:19, translationTerms:["de","deus"], originalPositions:[10] },
    { id:"movia", translationStart:21, translationTerms:["se","movia"], originalPositions:[11] },
    { id:"sobre-aguas", translationStart:23, translationTerms:["sobre"], originalPositions:[12] },
    { id:"face-aguas", translationStart:24, translationTerms:["a","face"], originalPositions:[13] },
    { id:"aguas", translationStart:26, translationTerms:["das","aguas"], originalPositions:[14] },
  ],
  "genesis.1.3": [
    { id:"disse", translationStart:0, translationTerms:["e","disse"], originalPositions:[1] },
    { id:"deus", translationStart:2, translationTerms:["deus"], originalPositions:[2] },
    { id:"haja", translationStart:3, translationTerms:["haja"], originalPositions:[3] },
    { id:"luz-haja", translationStart:4, translationTerms:["luz"], originalPositions:[4] },
    { id:"houve", translationStart:5, translationTerms:["e","houve"], originalPositions:[5] },
    { id:"luz-houve", translationStart:7, translationTerms:["luz"], originalPositions:[6] },
  ],
  "genesis.1.4": [
    { id:"viu", translationStart:0, translationTerms:["e","viu"], originalPositions:[1] },
    { id:"deus-viu", translationStart:2, translationTerms:["deus"], originalPositions:[2] },
    { id:"luz-viu", translationStart:4, translationTerms:["a","luz"], originalPositions:[3,4] },
    { id:"que", translationStart:3, translationTerms:["que"], originalPositions:[5] },
    { id:"boa", translationStart:6, translationTerms:["era","boa"], originalPositions:[6] },
    { id:"separou", translationStart:8, translationTerms:["e","separou"], originalPositions:[7] },
    { id:"deus-separou", translationStart:10, translationTerms:["deus"], originalPositions:[8] },
    { id:"luz-separou", translationStart:11, translationTerms:["a","luz"], originalPositions:[10] },
    { id:"trevas", translationStart:13, translationTerms:["das","trevas"], originalPositions:[11,12] },
  ],
  "genesis.1.5": [
    { id:"chamou-luz", translationStart:0, translationTerms:["e","chamou"], originalPositions:[1] },
    { id:"deus", translationStart:2, translationTerms:["deus"], originalPositions:[2] },
    { id:"luz", translationStart:3, translationTerms:["a","luz"], originalPositions:[3] },
    { id:"dia-luz", translationStart:5, translationTerms:["dia"], originalPositions:[4] },
    { id:"trevas", translationStart:6, translationTerms:["e","as","trevas"], originalPositions:[5] },
    { id:"chamou-noite", translationStart:9, translationTerms:["chamou"], originalPositions:[6] },
    { id:"noite", translationStart:10, translationTerms:["noite"], originalPositions:[7] },
    { id:"foi", translationStart:11, translationTerms:["e","foi"], originalPositions:[8,10] },
    { id:"tarde", translationStart:13, translationTerms:["a","tarde"], originalPositions:[9] },
    { id:"manha", translationStart:15, translationTerms:["e","a","manha"], originalPositions:[11] },
    { id:"primeiro-dia", translationStart:18, translationTerms:["o","primeiro","dia"], originalPositions:[12,13] },
  ],
  "genesis.1.6": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("haja",3,"haja",3), aligned("expansao",4,"expansao",4),
    aligned("meio",5,"em meio",5), aligned("aguas",7,"das aguas",6), aligned("separe",9,"e separe",7,8),
    aligned("aguas-primeiras",11,"as aguas",10), aligned("aguas-segundas",13,"das aguas",11),
  ],
  "genesis.1.7": [
    aligned("fez",0,"e fez",1), aligned("deus",2,"deus",2), aligned("expansao",3,"a expansao",3,4),
    aligned("separou",5,"e separou",5), aligned("aguas-baixo",7,"as aguas",7), aligned("que-baixo",9,"que",8),
    aligned("debaixo",10,"estavam debaixo",9), aligned("expansao-baixo",12,"da expansao",10),
    aligned("aguas-cima",14,"das aguas",11,12), aligned("que-cima",16,"que",13), aligned("sobre",17,"estavam sobre",14),
    aligned("expansao-cima",19,"a expansao",15), aligned("foi",21,"e foi",16), aligned("assim",23,"assim",17),
  ],
  "genesis.1.8": [
    aligned("chamou",0,"e chamou",1), aligned("deus",2,"deus",2), aligned("expansao",3,"a expansao",3), aligned("ceus",5,"ceus",4),
    aligned("foi",6,"e foi",5,7), aligned("tarde",8,"a tarde",6), aligned("manha",10,"e a manha",8), aligned("dia",13,"o dia",9), aligned("segundo",15,"segundo",10),
  ],
  "genesis.1.9": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("juntem",3,"juntem-se",3), aligned("aguas",4,"as aguas",4),
    aligned("debaixo",6,"que estao debaixo",5), aligned("ceus",9,"dos ceus",6), aligned("lugar",11,"em um lugar",7,8,9),
    aligned("descubra",14,"e descubra-se",10), aligned("seca",16,"a porcao seca",11), aligned("foi",19,"e foi",12), aligned("assim",21,"assim",13),
  ],
  "genesis.1.10": [
    aligned("chamou-terra",0,"e chamou",1), aligned("deus-chamou",2,"deus",2), aligned("seca",3,"a porcao seca",3), aligned("terra",6,"terra",4),
    aligned("reuniao",7,"e a reuniao",5), aligned("aguas",10,"das aguas",6), aligned("chamou-mares",12,"chamou",7), aligned("mares",13,"mares",8),
    aligned("viu",14,"e viu",9), aligned("deus-viu",16,"deus",10), aligned("que",17,"que",11), aligned("bom",18,"era bom",12),
  ],
  "genesis.1.11": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("produza",3,"produza",3), aligned("terra",4,"a terra",4),
    aligned("verde",6,"erva verde",5), aligned("erva",8,"erva",6), aligned("de-semente",9,"que de",7), aligned("semente",11,"semente",8),
    aligned("arvore",12,"arvore",9), aligned("de-fruto",13,"de fruto",10), aligned("de-fruto-verbo",15,"que de",11), aligned("fruto",17,"fruto",12),
    aligned("especie",18,"segundo a sua especie",13), aligned("que",22,"que",14), aligned("sua-semente",23,"sua semente",15),
    aligned("nela",25,"esteja nela",16), aligned("sobre",27,"sobre",17), aligned("terra-final",28,"a terra",18),
    aligned("foi",30,"e foi",19), aligned("assim",32,"assim",20),
  ],
  "genesis.1.12": [
    aligned("produziu",0,"e produziu",1), aligned("terra",2,"a terra",2), aligned("verde",4,"erva verde",3), aligned("erva",6,"erva",4),
    aligned("da-semente",7,"que da",5), aligned("semente",9,"semente",6), aligned("natureza",10,"segundo sua natureza",7),
    aligned("arvore",13,"e arvore",8), aligned("da-fruto",15,"que da",9), aligned("fruto",17,"fruto",10),
    aligned("cuja",18,"cuja",11), aligned("semente-arvore",19,"semente",12), aligned("nele",20,"esta nele",13),
    aligned("especie",22,"segundo a sua especie",14), aligned("viu",26,"e viu",15), aligned("deus",28,"deus",16),
    aligned("que",29,"que",17), aligned("bom",30,"era bom",18),
  ],
  "genesis.1.13": [
    aligned("foi",0,"e foi",1,3), aligned("tarde",2,"a tarde",2), aligned("manha",4,"e a manha",4), aligned("dia",7,"o dia",5), aligned("terceiro",9,"terceiro",6),
  ],
  "genesis.1.14": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("haja",3,"haja",3), aligned("luminares",4,"luminares",4), aligned("expansao",5,"na expansao",5), aligned("ceus",7,"dos ceus",6), aligned("separar",9,"para separar",7), aligned("dia",11,"o dia",9), aligned("noite",13,"e a noite",10,11), aligned("sejam",16,"e sejam",12), aligned("sinais",18,"por sinais",13), aligned("estacoes",20,"e para as estacoes",14), aligned("dias",24,"e para dias",15), aligned("anos",27,"e anos",16),
  ],
  "genesis.1.15": [
    aligned("sejam",0,"e sejam",1), aligned("luminares",2,"por luminares",2), aligned("expansao",4,"na expansao",3), aligned("ceus",6,"dos ceus",4), aligned("iluminar",8,"para iluminar",5), aligned("sobre",10,"sobre",6), aligned("terra",11,"a terra",7), aligned("foi",13,"e foi",8),
  ],
  "genesis.1.16": [
    aligned("fez",0,"e fez",1), aligned("deus",2,"deus",2), aligned("dois",3,"os dois",3,4), aligned("grandes",5,"grandes",6), aligned("luminares",6,"luminares",5), aligned("luminar-maior",7,"o luminar maior",7,8,9), aligned("dominio-dia",10,"para que exerca dominio",10), aligned("dia",14,"no dia",11), aligned("luminar-menor",16,"e o luminar menor",12,13,14), aligned("dominio-noite",20,"para que exerca dominio",15), aligned("noite",24,"na noite",16), aligned("estrelas",28,"as estrelas",17,18),
  ],
  "genesis.1.17": [
    aligned("pos",0,"e as pos",1,2), aligned("deus",3,"deus",3), aligned("expansao",4,"na expansao",4), aligned("ceus",6,"dos ceus",5), aligned("iluminar",8,"para iluminar",6), aligned("sobre",10,"sobre",7), aligned("terra",11,"a terra",8),
  ],
  "genesis.1.18": [
    aligned("dominio",0,"e para exercer dominio",1), aligned("dia",4,"no dia",2), aligned("noite",6,"e na noite",3), aligned("separar",9,"e para separar",4), aligned("luz",12,"a luz",6), aligned("trevas",14,"e as trevas",7,8), aligned("viu",17,"e viu",9), aligned("deus",19,"deus",10), aligned("que",20,"que",11), aligned("bom",21,"era bom",12),
  ],
  "genesis.1.19": [aligned("foi",0,"e foi",1,3), aligned("tarde",2,"a tarde",2), aligned("manha",4,"e a manha",4), aligned("dia",7,"o dia",5), aligned("quarto",9,"quarto",6)],
  "genesis.1.20": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("produzam",3,"produzam",3), aligned("aguas",4,"as aguas",4), aligned("repteis",6,"repteis",5), aligned("alma",7,"de alma",6), aligned("vivente",9,"vivente",7), aligned("aves",10,"e aves",8), aligned("voem",12,"que voem",9), aligned("sobre",14,"sobre",10), aligned("terra",15,"a terra",11), aligned("expansao",17,"na expansao aberta",12,13,14), aligned("ceus",20,"dos ceus",15),
  ],
  "genesis.1.21": [
    aligned("criou",0,"e criou",1), aligned("deus",2,"deus",2), aligned("criaturas",3,"as grandes criaturas marinhas",3,4,5), aligned("viva",7,"e toda coisa viva",6,7,8,9), aligned("arrastando",11,"que anda arrastando",10), aligned("que",14,"que",11), aligned("aguas",15,"as aguas",13), aligned("produziram",17,"produziram",12), aligned("especie",18,"segundo a sua especie",14), aligned("ave",22,"e toda ave",15,16,17), aligned("asas",25,"de asas",18), aligned("especie-ave",27,"segundo sua especie",19), aligned("viu",30,"e viu",20), aligned("deus-viu",32,"deus",21), aligned("que-bom",33,"que",22), aligned("bom",34,"era bom",23),
  ],
  "genesis.1.22": [
    aligned("deus",1,"deus",3), aligned("abencoou",2,"os abencoou",1,2), aligned("frutificai",5,"frutificai",5), aligned("multiplicai",6,"e multiplicai",6), aligned("enchei",8,"e enchei",7), aligned("aguas",10,"as aguas",8,9), aligned("mares",12,"nos mares",10), aligned("aves",14,"e as aves",11), aligned("multipliquem",17,"se multipliquem",12), aligned("terra",19,"na terra",13),
  ],
  "genesis.1.23": [aligned("foi",0,"e foi",1,3), aligned("tarde",2,"a tarde",2), aligned("manha",4,"e a manha",4), aligned("dia",7,"o dia",5), aligned("quinto",9,"quinto",6)],
  "genesis.1.24": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("produza",3,"produza",3), aligned("terra",4,"a terra",4), aligned("seres",6,"seres viventes",5,6), aligned("especie",8,"segundo a sua especie",7), aligned("animais",12,"animais",8), aligned("serpentes",13,"e serpentes",9), aligned("animais-terra",15,"e animais",10), aligned("da-terra",17,"da terra",11), aligned("especie-animais",19,"segundo sua especie",12), aligned("foi",22,"e foi",13), aligned("assim",24,"assim",14),
  ],
  "genesis.1.25": [
    aligned("fez",0,"e fez",1), aligned("deus",2,"deus",2), aligned("animais",3,"animais",3,4), aligned("terra",4,"da terra",5), aligned("especie",6,"segundo a sua especie",6), aligned("gado",10,"e gado",7,8), aligned("especie-gado",12,"segundo a sua especie",9), aligned("todo",16,"e todo",10,11), aligned("animal",18,"animal que anda arrastando",12), aligned("solo",22,"sobre a terra",13), aligned("especie-animal",25,"segundo sua especie",14), aligned("viu",28,"e viu",15), aligned("deus-viu",30,"deus",16), aligned("que",31,"que",17), aligned("bom",32,"era bom",18),
  ],
  "genesis.1.26": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("facamos",3,"facamos",3), aligned("humano",4,"ao ser humano",4), aligned("imagem",7,"a nossa imagem",5), aligned("semelhanca",10,"conforme nossa semelhanca",6), aligned("domine",13,"e domine",7), aligned("peixes",15,"os peixes",8), aligned("mar",17,"do mar",9), aligned("aves",19,"e as aves",10), aligned("ceus",22,"dos ceus",11), aligned("animais",24,"e os animais",12), aligned("toda",27,"e toda",13), aligned("terra",29,"a terra",14), aligned("todo",31,"e todo",15), aligned("animal",33,"animal",16), aligned("arrastando",34,"que anda arrastando",17), aligned("sobre",37,"sobre",18), aligned("terra-final",38,"a terra",19),
  ],
  "genesis.1.27": [
    aligned("criou",0,"e criou",1), aligned("deus",2,"deus",2), aligned("humano",3,"o ser humano",3,4), aligned("sua-imagem",6,"a sua imagem",5), aligned("imagem",9,"a imagem",6), aligned("deus-imagem",11,"de deus",7), aligned("criou-humano",13,"o criou",8,9), aligned("macho",15,"macho",10), aligned("femea",16,"e femea",11), aligned("criou-ambos",18,"os criou",12,13),
  ],
  "genesis.1.28": [
    aligned("deus",1,"deus",3), aligned("abencoou",2,"os abencoou",1,2), aligned("disse",4,"e disse-lhes",4,5), aligned("deus-disse",6,"deus",6), aligned("frutificai",7,"frutificai",7), aligned("multiplicai",8,"e multiplicai",8), aligned("enchei",10,"e enchei",9), aligned("terra",12,"a terra",10,11), aligned("subjugai",14,"e subjugai-a",12), aligned("dominai",16,"e dominai",13), aligned("peixes",18,"os peixes",14), aligned("mar",20,"do mar",15), aligned("aves",22,"as aves",16), aligned("ceus",24,"dos ceus",17), aligned("todos",26,"e todos",18), aligned("animais",28,"os animais",19), aligned("movem",30,"que se movem",20), aligned("sobre",33,"sobre",21), aligned("terra-final",34,"a terra",22),
  ],
  "genesis.1.29": [
    aligned("disse",0,"e disse",1), aligned("deus",2,"deus",2), aligned("eis",3,"eis",3), aligned("dei",5,"vos dei",4,5), aligned("toda",7,"toda",6,7), aligned("erva",8,"erva",8), aligned("da",9,"que da",9), aligned("semente",11,"semente",10), aligned("que",12,"que",11), aligned("sobre",13,"esta sobre",12), aligned("face",15,"a face",13), aligned("toda-terra",17,"de toda",14), aligned("terra",19,"a terra",15), aligned("toda-arvore",21,"e toda",16,17), aligned("arvore",23,"arvore",18), aligned("em-que",24,"em que ha",19,20), aligned("fruto",27,"fruto",21), aligned("de-arvore",28,"de arvore",22), aligned("da-fruto",30,"que da",23), aligned("semente-final",32,"semente",24), aligned("sera",33,"vos sera",25,26), aligned("comer",35,"para comer",27),
  ],
  "genesis.1.30": [
    aligned("todo",0,"e a todo",1), aligned("animal",3,"animal",2), aligned("terra",4,"da terra",3), aligned("todas",6,"e a todas",4), aligned("aves",9,"as aves",5), aligned("ceus",11,"dos ceus",6), aligned("tudo",13,"e a tudo",7), aligned("move",16,"o que se move",8), aligned("sobre",20,"sobre",9), aligned("terra-final",21,"a terra",10), aligned("em-que",23,"em que ha",11,12), aligned("vida",26,"vida",13,14), aligned("toda",27,"toda",15,16), aligned("erva",28,"erva verde",17,18), aligned("comer",32,"para comer",19), aligned("foi",34,"e foi",20), aligned("assim",36,"assim",21),
  ],
  "genesis.1.31": [
    aligned("viu",0,"e viu",1), aligned("deus",2,"deus",2), aligned("tudo",3,"tudo",3,4), aligned("que",4,"o que",5), aligned("feito",6,"havia feito",6), aligned("eis",8,"e eis",7), aligned("bom",10,"que era bom",8), aligned("muito",13,"em grande maneira",9), aligned("foi",16,"e foi",10,12), aligned("tarde",18,"a tarde",11), aligned("manha",20,"e a manha",13), aligned("dia",23,"o dia",14), aligned("sexto",25,"sexto",15),
  ],
  "miqueias.5.2": [
    { id: "belem", translationTerms: ["belem", "efrata"], originalPositions: [2, 3, 4] },
    { id: "pequena", translationTerms: ["pequena"], originalPositions: [5] },
    { id: "familias", translationTerms: ["familias"], originalPositions: [7] },
    { id: "juda", translationTerms: ["juda"], originalPositions: [8] },
    { id: "ti", translationTerms: ["ti"], originalPositions: [9] },
    { id: "saira", translationTerms: ["saira"], originalPositions: [11] },
    { id: "governador", translationTerms: ["governador"], originalPositions: [13] },
    { id: "israel", translationTerms: ["israel"], originalPositions: [14] },
    { id: "saidas", translationTerms: ["saidas"], originalPositions: [15] },
    { id: "principio", translationTerms: ["principio"], originalPositions: [16] },
    { id: "dias", translationTerms: ["dias"], originalPositions: [17] },
    { id: "antigos", translationTerms: ["antigos"], originalPositions: [18] },
  ],
};

export function normalizeComparisonWord(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, "")
    .toLowerCase();
}

export function tokenizeDisplayText(text: string): readonly DisplayWord[] {
  return (text.match(/\S+/gu) ?? []).map((display) => ({
    display,
    normalized: normalizeComparisonWord(display),
  }));
}

export function alignmentFor(bookSlug: string, chapter: number, verse: number): readonly AlignmentGroup[] {
  return curated[`${bookSlug}.${chapter}.${verse}`] ?? [];
}

export function translationGroupAt(words: readonly DisplayWord[], index: number, groups: readonly AlignmentGroup[]): AlignmentGroup | null {
  for (const group of groups) {
    if (group.translationStart !== undefined) {
      const start = group.translationStart;
      if (index >= start && index < start + group.translationTerms.length && group.translationTerms.every((term, offset) => words[start + offset]?.normalized === term)) return group;
      continue;
    }
    for (let start = 0; start <= words.length - group.translationTerms.length; start += 1) {
      if (!group.translationTerms.every((term, offset) => words[start + offset]?.normalized === term)) continue;
      if (index >= start && index < start + group.translationTerms.length) return group;
    }
  }
  return null;
}

export function originalGroupAt(position: number, groups: readonly AlignmentGroup[]): AlignmentGroup | null {
  return groups.find((group) => group.originalPositions.includes(position)) ?? null;
}
