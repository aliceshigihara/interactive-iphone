# Fably Cloud v1.25 — implantação

Este diretório contém o Worker e a configuração do Wrangler. Não cole o código isoladamente no Quick Editor: a publicação utiliza um Durable Object SQLite para coordenar reservas de cota, chaves de gerenciamento e uploads concorrentes. O Wrangler registra essa classe e o binding automaticamente.

## Antes de implantar

- Worker existente: `fablyphone-api`.
- Bucket R2 existente (privado): `fablyphone-storage`, binding `FABLY_STORAGE`, classe Standard (confirme em Settings → Default Storage Class).
- Origem autorizada: `https://fablyphone.vercel.app`.
- Endpoint: `https://fablyphone-api.aliceshigihara.workers.dev`.
- Firebase Spark e a coleção `publishedStories` devem continuar intactos. Não ative Firebase Storage nem altere as regras.

## 1. Turnstile (uma configuração adicional)

No Cloudflare Dashboard, abra Turnstile e crie um widget Managed. Nome sugerido: `fablyphone-publish`. Adicione o hostname `fablyphone.vercel.app` (sem `https://`). O leitor não verá esse widget; ele é utilizado somente ao iniciar uma publicação, não cria uma conta e pode apresentar uma verificação de segurança ao criador.

Copie a **Site Key** (pública) para `TURNSTILE_SITE_KEY` no arquivo `wrangler.toml`. Guarde a **Secret Key** localmente; nunca a coloque no código, no Git, no Vercel ou no chat. O Worker verifica o token, o hostname e a ação `publish` com Siteverify antes de reservar armazenamento.

## 2. Worker

A partir da raiz `interactive-phone` do ZIP, no terminal (Node.js e npm disponíveis):

```sh
cd cloudflare
npx wrangler@latest login
npx wrangler@latest whoami
npx wrangler@latest deploy --dry-run
npx wrangler@latest deploy
npx wrangler@latest secret put TURNSTILE_SECRET
```

Selecione a conta Cloudflare em que o bucket já foi criado. Quando solicitado pelo último comando, cole a Secret Key do Turnstile. O deploy registra o Durable Object SQLite `CloudCoordinator` e o rate limiter `FABLY_RATE`; não crie outro bucket ou outro Worker manualmente. O nome do namespace de rate limit `12501` deve ser único na conta.

Confira `https://fablyphone-api.aliceshigihara.workers.dev/health`. A resposta esperada é `{"service":"Fably Cloud","version":"1.25","ready":true}`. `ready: true` significa que os bindings e as configurações essenciais foram encontrados, não que um upload real já foi validado. Até configurar Turnstile, novas publicações falham com segurança.

## 3. Frontend Vercel

Depois de o Worker estar pronto, substitua os arquivos do projeto Vercel pelos arquivos da nova versão, preservando a raiz `interactive-phone`, e faça o deploy pelo fluxo que você já utiliza (Git ou Vercel CLI). Nenhuma variável secreta é necessária no frontend. A `.vercelignore` mantém o backend e os testes fora da publicação estática via CLI. Se seu fluxo de hospedagem não aplicar esse arquivo, use um diretório de saída estático que não inclua `cloudflare/` ou `tests/`; nunca inclua segredos no repositório.

Não é necessário migrar domínio, configurar Zero Trust ou abrir o acesso público do R2. O Worker responde CORS para a origem de produção. Previews do Vercel e localhost não podem publicar no endpoint de produção; para testes locais, use ambiente separado com bucket, namespace e widget próprios.

## 4. Teste de aceitação em produção (ainda não realizado)

1. Abra uma história publicada anteriormente (ID alfanumérico de 20 caracteres) e confirme o Reader.
2. Crie uma história de teste com duas referências à mesma foto, uma mensagem e um segundo dispositivo se desejado; publique sem cadastro. Complete o Turnstile se solicitado.
3. Abra o novo link (ID hexadecimal de 32 caracteres) em aba anônima. Confirme os apps, as fotos, a leitura e o tema.
4. Abra `Histórias salvas → Fably Cloud`; copie a chave e o ID e guarde-os. Verifique que a chave não está na URL pública.
5. Para testar retomada, interrompa a rede após iniciar o upload. Reconecte e publique novamente exatamente o mesmo rascunho, com a mesma opção de otimização, em até 24 h. O progresso reaproveita partes confirmadas. Se perder o navegador/IndexedDB, retomar exige uma chave e o mesmo conteúdo; o painel recupera o gerenciamento, mas não vincula automaticamente o upload a um rascunho em outro navegador.
6. Apague a publicação de teste pelo painel; atualize o link em nova aba e confirme que não abre. O rascunho local não é removido. Conteúdo já baixado por leitores não pode ser recolhido retroativamente.
7. Faça um teste progressivo de tamanhos maiores (por exemplo 5, 20, 50 e 100 MB), antes de testar o teto de 500 MB. Verifique memória do navegador e consumo no dashboard. Não use uma história real como primeiro teste.

## Limites e arquitetura

- 500.000.000 bytes por publicação (dados JSON + mídias binárias únicas); manifesto de até 50 MB, cada mídia até 100 MB e até 349 arquivos de mídia. Os limites específicos de cada aplicativo no Studio continuam existentes; não foram ampliados indiscriminadamente.
- 8.000.000.000 bytes de reservas globais no namespace v1.25, incluindo publicações, partes pendentes e margem para metadados. A cota é coordenada pelo Durable Object e não é uma cota nativa de faturamento. Arquivos adicionados manualmente ao bucket ou fora deste protocolo não entram nessa contagem. Não apague o estado do Durable Object enquanto mantiver os objetos do R2.
- Partes de até 4 MB; manifesto e mídias são armazenados separadamente. A deduplicação SHA-256 é por publicação, e inclui MIME na identidade para evitar confusão de formato. Não há deduplicação global de objetos no R2.
- Chaves de gerenciamento de 256 bits, armazenadas localmente em IndexedDB; apenas seu SHA-256 é persistido no servidor. A chave permite consultar, cancelar ou excluir. Republicar gera um novo link; não há substituição no mesmo endereço nesta versão.
- Upload pendente expira após 24 horas. Alarme do Durable Object limpa partes expiradas e repete exclusões interrompidas; não exclui histórias publicadas automaticamente. A limpeza é eventual, não instantânea. A reserva é liberada depois da exclusão no R2.
- Limites de criação: 5 por IP/dia, 100 global/dia e 20.000 partes reservadas por dia, além do rate limiter por IP de 600 requisições/minuto por localização Cloudflare (aproximado). Não são garantia de proteção contra ataques distribuídos ou ausência de cobrança. Monitorar R2, Workers, Durable Objects e faturamento.
- Reader carrega o manifesto primeiro, depois reconstrói mídias referenciadas como data URLs, com cache público local limitado a 64 MB/24 h e verificação de hash. Revalida a existência da publicação a cada abertura. O Reader ainda precisa hidratar todas as referências antes de renderizar os apps; lazy loading por aplicativo e streaming de vídeo não estão implementados. Publicações próximas do teto podem exceder a memória de dispositivos modestos.
- Otimização de imagens é opcional: JPEG/PNG/WebP grandes podem ser redimensionados para até 1600px no maior lado e reencodificados se a economia for superior a 10%; originais locais não são alterados. GIF/AVIF, vídeos, áudios e PDFs são preservados.
- O painel mostra uso das publicações gerenciadas neste navegador, não o consumo global real do R2. Use o dashboard Cloudflare para métricas e custos. O leitor continua sem autenticação; acesso direto aos endpoints de leitura é público por ID, mas objetos R2 não são públicos diretamente. Não publique dados privados.
- Não foram feitas mudanças nas regras do Firebase. O protocolo anterior continua no código apenas para leitura de links legados; as novas publicações usam o Worker. Antes de desabilitar criação no Firestore, verifique se ainda existem clientes antigos e faça rollout separado.
- Não há auditoria completa de segurança dos aplicativos/HTML narrativo existente. Valide a nova infraestrutura e avalie exposição a conteúdo malicioso antes de abrir a publicação para grande público.

## Testes locais

Na raiz do projeto:

```sh
node --test tests/*.test.cjs tests/cloud-storage.test.mjs
CHROMIUM_PATH=/usr/bin/chromium python tests/browser-smoke.py
CHROMIUM_PATH=/usr/bin/chromium python tests/workspace-smoke.py
```

Os testes do Worker usam armazenamento simulado (não consomem sua conta). Os testes reais no Cloudflare/Vercel são responsabilidade da etapa de aceitação acima.

## Rollback

Reimplante o ZIP original v1.24.1 no Vercel em caso de regressão. Isso preserva a leitura antiga, mas a versão anterior não entende IDs v1.25. Não delete o Worker, o bucket ou o Durable Object: os links novos voltam a funcionar após restaurar a v1.25. Para um rollback do Worker, preserve a versão que entende o protocolo v1.25 e o estado do Durable Object; não remova a migração SQLite.

Documentação oficial: https://developers.cloudflare.com/turnstile/get-started/ ; https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/ ; https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ ; https://developers.cloudflare.com/r2/get-started/workers-api/ .
