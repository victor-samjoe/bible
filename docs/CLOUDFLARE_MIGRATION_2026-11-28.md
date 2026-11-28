# Migração gradual para Cloudflare — 28/11/2026

## Estado atual

- O site já roda em Cloudflare Workers; o binding `ASSETS` entrega arquivos
  públicos. A Bíblia para download offline, prévias de versículos e o índice
  público de ocorrências são estáticos. O texto da leitura principal, a busca,
  os originais, definições, perfil e dados pessoais ainda consultam Postgres;
  autenticação usa Supabase Auth e SMTP próprio.
- O pacote offline corresponde ao corpus local em 66 livros, 1.189 capítulos e
  31.102 versículos. A comparação anterior com o banco publicado foi amostral,
  não uma prova integral de igualdade nem do estado editorial de produção.
- O acesso da aplicação ao Postgres usa credencial com privilégios elevados;
  RLS de `auth.uid()` não substitui a autorização explícita no servidor. Não
  migrar dados pessoais sem testar isolamento entre contas e fluxos de exclusão.

## Primeira peça preparada

Atualização: auditoria somente leitura comparou os 31.102 versículos publicados da tradução aprovada, seus textos normalizados e IDs de livro/capítulo/versículo com o corpus local; nenhuma divergência. `scripts/audit-static-production-parity.mjs` reproduz a auditoria. A rota do leitor e a navegação usam arquivos estáticos versionados e IDs por livro gerados por `scripts/build-static-reader-ids.mjs`, com fallback ao Postgres se houver indisponibilidade ou dados inválidos. A publicação editorial exige regenerar os arquivos de acordo com uma nova auditoria: o pacote é um retrato e não acompanha alterações do banco automaticamente. Pesquisa, originais e dados pessoais ainda usam Postgres. A migração não remove dados do Supabase.

`src/server/bible/static-cloudflare.ts` lê apenas o pacote público aprovado para
distribuição, com manifesto, atribuição, versão, validação de integridade e
limpeza USFM. A porta de runtime `static-cloudflare-runtime.ts` usa o binding
`ASSETS`, sem criar D1 ou consultar Postgres. A rota de leitura usa os UUIDs
verificados no retrato estático e mantém o fallback para o leitor existente.

`scripts/verify-cloudflare-static-reader.mjs` comparou os 31.102 versículos
com o corpus **local**, sem acesso de rede. Os testes verificam falha ao receber
livro adulterado. Isso não prova que o texto ou os estados de publicação do
banco remoto sejam idênticos. Antes de trocar a fonte: comparar versão e texto
com produção por método limitado e somente leitura, preservar estados editoriais
e IDs usados por outras funções, medir CPU do Worker e testar fallback e rollback.

## Proposta de divisão

1. Arquivos estáticos versionados ou R2 para textos públicos, índices e áudio;
   o usuário pode manter downloads opcionais no aparelho. R2 requer avaliação
   específica de ativação, cobrança, range e cache antes de uso.
2. D1 apenas para dados mutáveis que realmente precisem de banco, com consultas
   indexadas, medição de linhas examinadas e revisão de isolamento. D1 é SQLite,
   não substitui PostgreSQL nem suas políticas RLS automaticamente.
3. Autenticação: manter Supabase Auth durante a transição. Caso seja substituído,
   escolher uma solução de identidade para usuários do produto e projetar
   migração de sessões, contas, IDs, recuperação e entrega de e-mail. Cloudflare
   Access é uma ferramenta de controle de acesso, não uma troca automática por
   todo o fluxo atual de contas. Não alterar SES, DNS, credenciais ou SMTP.
4. Cortar o Supabase somente depois de migração completa, conciliação dos dados,
   autorização testada, backups, observabilidade e rollback; não apagar recursos
   nem desligar a origem durante o piloto.

## Limites públicos, não consumo da conta

## Léxico de Gênesis na Cloudflare

`scripts/build-static-lexicon-shards.mjs` compara somente em leitura cada um dos 50 capítulos publicados de Gênesis, todos os seus versículos e campos das ocorrências; aceita a chave lexical adicional do corpus local apenas quando todos os campos anteriormente publicados coincidem e o hash local é válido. A comparação realizada encontrou 50/50 compatíveis, 0 divergências, 3.323.175 bytes. A tentativa anterior de auditar todos os livros em uma consulta excedeu o tempo máximo; os demais livros não foram migrados por este procedimento. Os arquivos são um retrato e devem ser novamente auditados antes de atualização.

As ocorrências de Gênesis usam esses arquivos, com fallback para Postgres. As chaves adicionais permitem alcançar os verbetes BDB que já foram publicados na Cloudflare, mas não são alinhamentos aprovados entre palavras portuguesas e originais. As traduções e seu estado editorial continuam no repositório atual. Testes verificam integridade e fallback. Essa migração não altera nem apaga dados do banco.

Conforme documentação consultada em 28/11/2026, D1 Free permite 5 milhões de
linhas lidas/dia, 100 mil escritas/dia e 5 GB somados na conta; cada banco Free
tem máximo de 500 MB. Linhas examinadas e índices contam, não apenas resultados
devolvidos. Ao exceder cotas diárias as consultas podem falhar até o reset.
R2 Standard inclui 10 GB-mês e 10 milhões de operações de leitura por mês, mas
possui cobrança acima da franquia. Esses são limites do serviço, não medição da
conta atual nem garantia de que será gratuito para qualquer demanda.

Fontes: https://developers.cloudflare.com/d1/platform/pricing/ ;
https://developers.cloudflare.com/d1/platform/limits/ ;
https://developers.cloudflare.com/r2/pricing/ ;
https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ .
