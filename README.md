# interactive-iphone

Este projeto foi desenvolvido com fins de entretenimento, portanto sem fins comerciais.

interactive-phone (ou fablyphone) é um iPhone interativo sem necessidade de autenticação, com exportação/importação JSON para histórias pessoais ou links públicos para o compartilhamento (sujeito a limites de otimização).

### Acesse o site por: [fablyphone.vercel.app](https://fablyphone.vercel.app/) (sujeito a manutenções)

#### Versão atual: v1.25 — Cloud Infrastructure Update

- Publicações v3 no Cloudflare Workers + R2, com teto de 500 MB e reserva global de 8 GB.
- Mídias binárias separadas e deduplicadas por publicação, uploads segmentados retomáveis e painel Fably Cloud com chave de gerenciamento, sem cadastro.
- Otimização opcional de imagens, cache IndexedDB e leitura compatível com as mídias dos apps existentes.
- Links Firestore antigos preservados. O Firebase continua no Spark.
- **Implantação obrigatória antes de publicar:** siga [cloudflare/README.md](cloudflare/README.md), incluindo Turnstile e Wrangler. O Worker não foi implantado por este pacote.
- Limitação: o Reader ainda hidrata todas as mídias antes de renderizar; 500 MB é um teto de protocolo, não desempenho garantido em todos os navegadores. Consulte o guia cloud para limites, testes e rollback.

#### v1.24.1 — Landing Button Hotfix:
- Remoção das setas decorativas dos botões e links da Landing Page em português e inglês.

#### v1.24 — Creator Productivity Update:
- Aplicativos interativos (Instagram, Twitter, Maps...)
- Apps de Mensagens diversificados (Messages, Whatsapp e KakaoTalk)
- Criação de perfis, publicações, voicemails, chamadas fictícias
- Wallet e Bank fictícios para mais imersão
- Narração interativa (Notificações, chamadas e mensagens)
- Exportação/Importação JSON (Você salva .JSON no seu pc, depois envia novamento ao site para restaurar)
- Links públicos para leitores (Limitações de foto ao usar esta opção)
- Reader View para prévia do seu projeto
- Planejamento de História: Não perca sua linha de pensamento, não confunda horas e dias, o site te auxilia com uma tela de planejamento
- Versão Android futuramente

Acesse o site para um passo-a-passo de como iniciar seu projeto

### Atualização — LinkedIn fictício

- Abra o LinkedIn na tela inicial e use o painel **LinkedIn** do editor para criar perfis profissionais, publicações, vagas, notificações e mensagens. O primeiro perfil criado torna-se o dono do iPhone; altere-o no seletor do painel.
- Para editar a trajetória de um personagem, abra o seu perfil e use `+` ao lado de Experience, Education, Skills e Licenses & certifications. Fotos e capas são locais e seguem o recorte de imagens do editor.
- O feed, a busca, os convites de conexão, a área Jobs e as mensagens funcionam com os dados fictícios da história. No Reader View, as reações, conexões, candidaturas simuladas e compartilhamentos são temporários; o leitor não altera a história salva.
- Perfis, publicações e vagas podem ser selecionados no sistema de conexões entre apps (incluindo links em conversas e referências do planejamento). Use as opções de visibilidade e organização da tela inicial para ocultar ou mover o novo aplicativo.
- Os dados são incluídos na exportação JSON já existente. Não há autenticação real, integração com o LinkedIn ou envio de candidaturas/mensagens externas.
- Teste de lógica: `node tests/linkedin.test.cjs` a partir da raiz do projeto. O teste executa o módulo com estado simulado de editor e leitor.

## Story Timeline / Temporal Engine (v1.1)

- Open **Planning** at the top of the editor, set the first and last dates, click **Build timeline**, then **Enable day-by-day editing**. Existing single-state stories remain unchanged until enabled. Export a JSON backup first, especially for a long story.
- Use the left/right arrows or click the central date to jump directly to another day. On mobile the date picker opens as a bottom sheet. An optional public day title is editable in Planning; private notes, references and character sheets are not published.
- Edit the selected day as usual. Changes carry forward until another day changes the same property. To hide/uninstall an app, use the app-visibility panel on the Home Screen on the intended day. To reinstall, select a later day and enable it again. App data is retained unless separately deleted.
- Messages and posts authored on a day remain in later days. Numeric story timestamps already present in Messages, WhatsApp, KakaoTalk, Instagram DMs, Instagram posts, Mail, calls and notes are distributed during activation; older Twitter posts are distributed only if their optional date is an ISO date (`YYYY-MM-DD`). Undated/free-form content is initially available on the first day. New content is authored on the selected day. Select the intended day before adding a future-dated record. Legacy timestamps use the browser's local calendar (as before).
- The reader starts on the first day regardless of the editor's last selection. Reader interactions are session-only and a day switch reconstructs the authored state, not reader mutations. The published client payload includes all days; this hides future content in the normal interface but is not an access-control mechanism.
- Date range changes do not delete revisions outside the visible interval. Extending the range can reveal them again. A newly added date before the original first day uses the original baseline. Do not use range changes to erase story data.
- **History** (top bar, editor only) summarizes actual changes on the selected day and compares two arbitrary dates. Counts distinguish added, removed and edited records; apps are named. It is a comparison of authored states, not an audit log of every edit. Initial records belong to the baseline.
- **Apply change to** in Apps, General (phone time), Wallpapers, character editing and identity links offers three scopes: **From this day onward** (normal sparse revision, later authored overrides remain), **This day only** (automatic restoration next day), and **Entire story** (changes all existing revisions for the targeted field/record; a profile or character that did not exist on a day is not created retroactively). Changing dates resets app/settings scope to the forward default. New messages/posts and other narrative records remain day-specific and accumulate normally; their editing scope has not been generalized. New identity profiles start on the selected day.
- Hour-by-hour playback, automatic Story expiration, and one-time narrative-trigger behavior across date changes are not implemented. Existing scripted events retain their existing session behavior and may reset when the day changes. Free-form app dates are labels, not scheduling instructions.

### Architecture

`js/temporal-engine.js` contains calendar operations, JSON-compatible sparse diffs and replay. Each story stores one base state plus changes keyed by ISO day, not a full copy per day. Stable record keys let later array insertions survive edits to earlier days. `js/temporal-story.js` adapts existing `S`, persistence, export/import, publication and rendering. `js/temporal-ui.js` and `css/temporal.css` provide shared day navigation in both the editor and reader. The reader shell communicates with its same-origin iframe through validated messages. No extra runtime dependency is required.

```sh
node --test tests/*.test.cjs
```

The automated suite covers day boundaries, app removal/reinstallation, historical message accumulation, prior-day edits, migration, compact serialization, date range changes, editor reload, and read-only reconstruction in a mocked adapter. Browser end-to-end and Firebase publishing require verification in a normal browser; the build environment blocks browser navigation.

### Character identities

Open **Character identities** under Story in the editor. Create or edit a character (name, photo, optional email and phone), select Instagram, Twitter/X, LinkedIn or Apple ID, and either link an existing profile or create a new social profile. Enable name and photo inheritance independently. No existing profile is linked by guessing its name. A direct edit to a linked profile's name/photo makes that field independent; the other field remains linked. Unlinking preserves the current profile values, posts and relationships. For Instagram and X, new profiles require a unique username; complete the remaining app-specific fields in that app. Messages, WhatsApp, KakaoTalk and Find My use the existing character registry. Mail lets authors select a sender character; leave the sender text blank to use their saved email/name. Existing mail sender text remains unchanged. Links are data in the story, not real external accounts.

The scope engine applies targeted mutations to sparse revision dates, not every calendar day. Identity records share stable character IDs; linked name and photo are materialized in the reconstructed state for compatibility with existing renderers. There is no new dependency. The tests cover scope restoration, preserved message history, global overrides, character linking and field overrides.

### App Store — catálogo narrativo

- A loja é adicionada à tela inicial das histórias novas e migrada nas antigas, inclusive nas timelines já configuradas. Pode ser ocultada ou restaurada pelo painel Apps, como os demais aplicativos.
- Abra a App Store no iPhone para navegar entre Today, Games, Apps, Arcade e Search. A conta exibe downloads, remoções e atualizações registrados **pela loja** até o dia selecionado. Aplicativos inicialmente visíveis não recebem downloads inventados.
- No editor, use Get (ou o ícone de nuvem) para instalar/restaurar um app interativo, Open para abri-lo e Remove app na ficha para ocultá-lo. A instalação e remoção se aplicam a partir do dia selecionado, até uma alteração posterior; os dados do app não são apagados. A mudança de visibilidade também aparece no histórico temporal. Para outros escopos, use o painel Apps existente.
- Abra o painel App Store para criar uma ficha fictícia ou editar fichas de apps existentes, com ícone, subtítulo, desenvolvedor, categoria, versão, nota fictícia, descrição, destaque e até três screenshots. Uma ficha sem app interativo pode ter download fictício e histórico, mas não cria uma interface/ícone executável na tela inicial. As categorias Games e Arcade utilizam as fichas cadastradas; nenhum jogo real é instalado.
- Marque uma atualização na ficha do painel lateral para exibir Update; o botão registra uma atualização fictícia e remove a marcação. O leitor pode pesquisar, explorar fichas, consultar o histórico e abrir apps visíveis, mas não instalar ou restaurar apps ocultos nem alterar os dados do autor.
- Novos módulos: `js/app-store-model.js`, `js/app-store.js`, `css/app-store.css`; teste `node --test tests/app-store.test.cjs`. A loja utiliza somente dados da história, sem conexão com os serviços da Apple, pagamentos ou downloads reais.
- Imagens de fichas integram o JSON da história e contam para o limite de publicação já existente (850 KB); utilize imagens compactas.

### Tinder (v1.3)

Tinder is a fictional, local story app. It is hidden by default: install it using the in-phone App Store (search Tinder, then Get), or restore it through the Apps editor panel. Open it and select the Tinder editor panel to create adult profiles (18+), choose the fictional phone owner, upload photos and configure reciprocal likes. Link profiles to existing characters via Character identities, or keep their names and photos independent. Swipe or use Nope, Like and Super Like; only an authored reciprocal like creates a match. The editor can also create matches directly and add, edit or remove messages from either participant. The app includes discovery, Explore by interests/goals, Likes, matches, chats, owner profile, light/dark appearance, fictional premium settings and unmatch. Gold and Boost are simulations; no purchases or external accounts are connected.

Create changes while the relevant story day is selected. Matches and messages persist in the sparse temporal revisions, while hiding or uninstalling Tinder leaves its data intact. A Reader View can browse profiles and existing matches and try local swipes without changing the authored story or creating new matches. Tinder profile images count toward the existing publication size limit. No external dependencies were added. Tests: `node --test tests/*.test.cjs`.

## v1.4 — Multiple iPhones

- Abra **Manage / Gerenciar** abaixo da linha do tempo. Crie um iPhone vazio, renomeie o dispositivo principal ou alterne o dispositivo ativo. Cada dispositivo tem aplicativos, contatos, arquivos, configurações e conteúdo próprios. O primeiro dispositivo é preservado e o limite atual é de 12 dispositivos por história.
- O planejamento, intervalo de datas e rótulos de dias são compartilhados. A troca de aparelho mantém a data selecionada. O histórico de alterações refere-se ao aparelho em edição.
- Para sincronizar novas mensagens de texto individuais (Messages, WhatsApp e KakaoTalk), crie ou selecione um contato local e vincule-o ao outro iPhone no gerenciador. O destino recebe a mensagem com remetente invertido e um contato/conversa correspondente quando necessário. O aplicativo de destino não é instalado automaticamente. Novos registros de chamadas criados no editor ou pelo discador também são espelhados quando há exatamente um contato correspondente ao nome. A ligação é simulada. Anexos, edições/exclusões posteriores, conversas em grupo, mensagens antigas e eventos automáticos não são sincronizados nesta versão. Os demais apps continuam independentes.
- No gerenciador, escolha se um dispositivo secundário ficará disponível no Reader View e a partir de qual data. Dispositivos privados inteiros e o planejamento privado são excluídos da publicação. A liberação por data é um mecanismo narrativo do cliente, não criptografia ou controle de acesso a informações confidenciais; não publique dados privados em dispositivos que serão liberados depois.
- O formato mantém o primeiro iPhone no objeto original e armazena outros aparelhos em `multiDevices` (versão 1). Cada aparelho usa seus próprios deltas temporais. Exportação, importação, duplicação e salvamento local incluem os aparelhos; o leitor começa pelo principal. O limite de publicação de 850 KB é compartilhado pelo conjunto, incluindo imagens e mídias.
- Testes: `node --test tests/*.cjs`. A suíte inclui compatibilidade, publicação, datas compartilhadas e espelhamento retroativo.

## v1.5 — Editor Studio

Open **Editor Studio** in the panel catalog (or Ctrl/Cmd + Shift + K). On mobile, use Edit first. The workspace is author-only and follows the current device and story day.

- Search across the current phone's indexed records, messages and editor panels; filter by record collection. Open supported records directly in their editor; other results open the app. Hidden apps are not automatically installed.
- Select records individually or select the currently displayed results. Duplicate Instagram/X/LinkedIn/Tinder profiles and Instagram/X/LinkedIn posts, set post like counts in bulk, or mark supported conversations as read. Duplicates get a new ID and independent identity; post engagement is reset.
- Character templates store name, email and phone locally in the browser, not in published stories. They do not copy photos, conversations or device links.
- The image library groups identical embedded images from the current phone and day. Photo fields in the standard form can reuse an image with its original crop. The library can optimize static images to WebP (up to 900 px, if smaller). This replaces matching image values on the current day onward, subject to later explicit revisions. GIF and AVIF are skipped. It does not rewrite old days or globally deduplicate the serialized data.
- Undo/Redo covers Studio story edits only, in memory, for the current device/day. The bounded history keeps up to 12 transactions / 4 MB; changing context clears it, and conflicting external changes are blocked. Template storage and ordinary app edits are not part of this history.
- Diagnostics checks known conversation timestamps, contact/author references and identity links for the current phone/day. Publication size is estimated using the public multi-device payload and its existing gzip/base64 encoding; the Firebase limit remains 850,000 bytes. No network request is needed for the estimate.

Validation: `node --test tests/*.cjs` (36 tests). Studio component tested in Chromium at 1440, 390 and 320 px using a stubbed editor state and actual module/CSS. Full-site browser navigation was blocked by the test environment; Firebase publication was not attempted.

### v1.5 — Viewport layout fix

The editor workspace now uses a viewport-sized grid. Timeline and device switcher occupy their actual height; the phone and editing panes share the remaining space. Only the internal panels, app content and dialogs scroll. The mobile navigation stays within the viewport. The reader and landing pages are unchanged.

Validation: 36 existing Node tests passed. The editor layout was checked with the actual stylesheets and a representative DOM in Chromium at 1440×900, 1280×720, 1024×600, 768×600, 390×844, 320×568 and 390×500, with and without the device switcher, including long panels and desktop two-column mode. Full-site interactive validation was not performed for this patch.

### v1.6 — Instagram shared network

Each phone can explicitly connect one local Instagram profile to the story-wide fictional network. Open Instagram's profile editor panel → **Shared network / Connect Instagram**, or the device manager → Instagram → Shared network. Choose an existing local profile, or on a new iPhone use **Import and connect** to copy the public profile details from another device that has not already registered that username. The source's earlier posts and DMs are not migrated. Repeat for every participating device. The connection starts on the selected story day, and the phone keeps its own logged-in account. Edit an account on its originating iPhone.

Shared profiles and public posts (including public stories/highlights) are projected from the other connected devices at the selected date; copies of those projections are excluded from serialization. Previously authored local records remain local. A private account's profile details are visible, but its shared posts/stories/highlights are not; following is account-specific and does not grant private access. Public-device filtering is applied when publishing, so remote content solely on a private device is not included in the public projection. Explicitly shared messages and local aliases may remain in the recipient's data.

Likes/saved state and following are per device; shared post counts include additional likes and comments from connected accounts. New direct messages (text and ordinary photos) between connected accounts are mirrored with sender inversion, from the selected day onwards. Prior messages, changes/deletions of earlier messages, view-once attachments, app links, follower approvals, notification routing, story expiry and automatic migration of legacy posts are not supported by this release. One account per connected iPhone; changing connected accounts is not supported to avoid mixing inboxes. Other social apps are unchanged. Export a JSON backup before updating an important story.

Run `node --test tests/*.test.cjs` to verify the pure logic (41 tests). The browser flow was checked with the real editor HTML/scripts/styles inlined in Chromium because normal URL navigation was blocked. The normal hosted URL, Firebase publish and full Reader View were not tested in this environment.

### Instagram: contas privadas e pedidos de seguidores (v1.6.1)

- Conecte uma conta em cada iPhone através de **Shared network**. No aparelho de origem, edite o perfil e ative **Conta privada (exige aprovação)**.
- No outro aparelho, abra o perfil e toque em **Follow**. O botão muda para **Requested**; tocar novamente cancela o pedido.
- No aparelho que recebeu o pedido, abra o coração de notificações do Instagram (**Notifications → Follow requests**). **Confirm** aprova; **Delete** recusa. Ao voltar ao aparelho solicitante, o perfil aprovado mostra **Following** e libera o conteúdo. Tocar em Following deixa de seguir.
- A timeline registra o pedido e a aprovação nos dias selecionados. Publicações, Reels, stories e destaques privados ficam indisponíveis para não seguidores. O total de posts permanece visível. Seguidores previamente aprovados na rede continuam com acesso quando o perfil se torna privado; os números de seguidores/seguindo continuam editáveis manualmente, como nas versões anteriores.
- Para perfis fictícios locais não associados a outro iPhone, o autor pode simular uma resposta em Notifications → Simulate response · local profiles. O Reader View é somente leitura; a privacidade é uma regra narrativa da interface, não controle de acesso criptográfico aos dados publicados.

### v1.7 — Instagram Social Graph

- In the Instagram profiles panel, connect each participating iPhone via Shared network. Open **Relationships · Social graph** to select any registered profile (including fictional accounts without their own device), and set its outgoing relations to Not following, Requested, or Following (approved). Changes are tied to the selected story day. Use the graph editor to simulate events between fictional accounts.
- Profile follower/following totals include registered approved connections plus the manually entered fictional additional counts. Lists show registered profiles only, with a note about additional fictional accounts. Pending requests do not count. Follow back and mutual follower labels derive from the same graph. The Following feed filters posts and story links by the viewing account; For you retains the broader visible feed.
- Connected owners receive incoming requests via Instagram Notifications. For a fictional private account without a phone, the author may simulate its response from the requester's Notifications or use the graph editor. Private profiles still require an approved relationship to view content and lists. Reader mode is read-only.
- The graph stores sparse directed edges in their originating device, with legacy follow flags/requests interpreted as known relations; explicit graph edits override legacy data. Identical usernames resolve to a shared identity, giving priority to a connected owner. Prior posts and graph edges are retained while their original source remains in the story. Back up existing story JSON before upgrading; old manual counts become additional counts, so adjust them if they already include registered profiles. Existing disconnected device profiles retain their previous local behaviour. Deleted/renamed duplicate profiles and previous orphaned comment IDs may require manual correction. No attempt is made to invent followers or migrate old DMs automatically.
- No new dependency or page-level scrolling. Verification: `node --test tests/*.test.cjs` (51 passing); isolated Chromium integration with simulated host/storage at 320, 390 and 1440 px; real server/Firebase and full editor navigation not validated in this environment.

## v1.8 — Cross-App Events & Editor Glass

Base: v1.7.4 (v1.7.5 intentionally excluded). Open **Panels → Cross-App Events** to create a flight, purchase, meeting or custom event. Select target devices and apps. Calendar entries, emails, fictional Wallet passes, saved Maps places, Bank transactions and Lock Screen notifications are materialized in one batch on the selected story day. The appointment date may be later. The same signed amount is applied to each selected device's own bank account/currency. The system does not install hidden apps, geocode locations, trigger future time-of-day events or continuously synchronize edits of generated records. History lists the batches present in the current device/day. Individual generated records are editable via their app where supported; Wallet passes are display-only in this release.

Recovery: up to three local IndexedDB snapshots per story, automatic checkpoints at most every 10 minutes while saving, manual checkpoints and a mandatory safety checkpoint before generating cross-app events or restoring a version. Restore replaces the full story including all devices and temporal revisions. Autosave writes are serialized and status is shown in the panel catalog. Character import/export copies name, photo, phone and email only, with new IDs; no chats or cross-device links. Local recovery data is not published. Export a JSON backup before updating. No Firebase Storage migration, cloud version history, full lazy-loading rewrite or new backend rules are included. Existing Firestore payload limit remains.

Editor styling: shared glass materials for panel catalog, detail cards, fields, drawers, dialogs, timeline and device selector; separate light/dark tokens, scoped away from phone UI. Existing viewport layout preserved.

Validation: `node --test tests/*.cjs` (59 tests), inline JavaScript syntax checks, full HTML/CSS/local modules loaded into Chromium in memory with a test-only storage shim. Flight creation and Wallet display, recovery dialog and viewport dimensions at 1440x900, 390x844 and 320x568 verified. Normal site navigation was blocked by the environment; an opaque-origin URL construction error remained in the in-memory test. Real IndexedDB persistence, live Firebase publication and full hosted-site integration are not validated.

### v1.9 — Character Relationship Engine

The Characters panel has a cross-device directory at the selected story day. Existing local contact IDs are never changed. Combine records explicitly, link social profiles to contacts, create a linked contact on a different phone, or separate records. Shared details are applied explicitly from the selected day onward; phone, email and photo are opt-in. Existing per-profile name/photo inheritance is respected. Narrative relationship notes are editor-only and excluded from the published payload. Relationships are descriptive, not automatic follows/messages. Temporary chat-only participants are not directory contacts. Existing independent contacts are not automatically deduplicated.

## v1.10 — Story clock & visual narrative flow

Open **Panels → Story Flow → Story Flow Editor**. Configure the existing date timeline first if you want the optional story clock. Enable the clock and choose the starting hour for each day. The editor clock sets the fictional phone time (and the timestamp used by existing authoring tools that use `nowTs()`); the reader clock projects dated records without changing the author’s source. Old stories remain day-based unless the clock is enabled.

Add nodes, select one to edit it, move it on the canvas, and use the connection selectors to link it to its next node. Roots include unlock, date/time, app, conversation, Instagram profile and visible message. A condition checks whether a referenced node has completed; a choice presents two buttons in the reader. Delays use real elapsed seconds. Actions generate fictional incoming messages (Messages/WhatsApp/KakaoTalk, first contact in the target conversation) or lock-screen notifications, optionally on a different public iPhone. Nodes run once per reader session; advancing preserves effects, rewinding resets the session and rebuilds the projection. Runtime decisions are not saved across page reloads. Legacy scripted calls/events remain separate. Cycles are rejected; links are configured in the inspector rather than dragged between ports. Future untimestamped edits, contacts and character relationships retain day-level semantics; the clock is a presentation mechanism, not a secrecy boundary for published data.

The clock filters timestamped messages, Instagram posts, compatible X records, mail, calls, notes and Cross-App records, including newly tagged map entries and bank transactions. It does not invent timestamps for old untimed records. Choose the fictional creation time before creating Cross-App events; appointment dates can still be later.

Infrastructure: `editor.html` now references `css/editor-base.css` and `js/editor-core.js`; existing global script ordering is preserved, while the new narrative and media-storage modules have their own files. `story-storage.js` losslessly interns identical embedded raster/audio URLs in local drafts, recovery checkpoints and published payloads; old data is readable and standard JSON exports remain expanded. New compact published payloads require this version of the reader. Back up existing stories before updating. Publication filters unreachable/private-device flow nodes and checks the resulting graph. No Firebase rules/config changes are necessary for this release. Firebase Storage, cloud version history and full lazy-loading remain separate infrastructure tasks.

Tests: `node --test tests/*.cjs`. Optional real-browser test: install Python Playwright and Chromium, then run `python tests/browser-smoke.py` from the project directory (set `CHROMIUM_PATH` if using a system Chromium). This smoke test starts a local HTTP server, uses an isolated browser profile, checks IndexedDB reload, layout, and opens a local reader link without publishing anything to Firebase.

### v1.11 — ecosystem, assets, diagnostics
- Story Flow now contains Cross-App Events; character import/export is in Characters; recovery and Assets shortcuts in Saved Stories. The existing Studio has story-wide Assets and Dashboard & Diagnostics tabs. No additional catalog panels.
- Optional notification preferences live in the existing notification dialog. Automatic alerts use unread messages and email; app badges and explicit open actions use the simulator session. The Instagram download action saves the first embedded image to Photos; the chat photo viewer saves non-view-once images, and the Maps and Messages panels can save a named Maps place. Mail detail can prefill a Calendar event for the author. These are simulated actions, not real OS actions.
- Assets scans stored data and timeline patches across all phones; it does not expose private phone data to readers. Optimization is limited to the selected phone/day. Dashboard counts contact records rather than unique people. Debugger is a dry-run of a selected root and advances delays, stopping at choices; it does not simulate all reader navigation or persist effects.
- Firebase: links under 850,000 bytes still use v1 Firestore documents. Larger public payloads (max 20 MiB encoded) use a single Cloud Storage bundle and a v2 Firestore pointer, not individual cloud media objects. Existing links remain readable. Local drafts are unchanged. Enable Storage in Firebase console (Blaze billing may be required), enable anonymous Auth, deploy BOTH rule sets, enable cross-service Firestore access for Storage rules when prompted, configure bucket CORS for your Hosting origins (GET), and test with the Firebase Emulator Suite before deployment. Example rules-only CLI command: `firebase deploy --config firebase.rules-config.json --only firestore:rules,storage --project interactive-iphone`. Merge rules with any existing project rules before deploying. Do not replace Hosting configuration. Failed pointer writes can leave inaccessible orphan uploads; cleanup needs admin tools. Published links are public to anyone with the ID and immutable. Set budget alerts and abuse controls before production. No cloud deployment was performed here.

### v1.12 — Workspace (Model A)

The editor now uses six categories (Story, Characters, Timeline & flow, Devices & apps, Assets, Tools), a single contextual inspector, and the original timeline controls at the bottom. Panels are reused rather than copied. Pins stay in their category; opening an app switches to its contextual inspector. On small screens the bottom navigation switches between iPhone, Menu and Inspector. The device switcher remains available above the workspace. Preview opens a local, read-only snapshot of the saved draft using the same public-device filtering as publication; it does not upload the draft. This preview works on the same browser/origin, not as a shareable URL. Publish still uses the original confirmation and Firebase publishing flow. No story schema change is required.

### v1.13 — Interactive Media, Content & Performance

- Messages, WhatsApp, KakaoTalk and Instagram DMs: add typed media (audio/video/PDF, link, location, contact, GIF, sticker). Uses original app bubbles and attachment menus; native file playback/download is opened on demand. The reader does not need to import anything. Files are embedded in the story, with per-file limits (audio 300 KiB, video/PDF 1 MiB, GIF 512 KiB, sticker 256 KiB). Links are manual HTTP(S) cards, not scraped previews. PDF download does not validate the document's internal contents. Existing photos and iMessage audio/gallery remain intact. Normal attachments now mirror on connected one-to-one conversations; view-once images remain excluded from mirroring. This is a fictional simulation, not DRM. Unsent is a presentation state, not secure erasure; original text and media remain in the underlying story and may also be present in older revisions. Edits to already mirrored messages do not synchronize retroactively.
- In a conversation, open the attachment menu or use the media icon. Chat behaviour controls the typing indicator; edit a message to set Edited/Unsent and its delivery state. Typing is a manual story state, not a timed trigger. Delivery presentation varies by app.
- Editor Studio → Generate content: seeded local templates for KR/JP/BR/US; preview, then add to the selected device/day. Contacts, email, calls, calendar, profiles and fictional purchases. No external AI API. Existing bank currency is preserved, and the bank is not automatically enabled. Studio undo is available for supported batch sizes.
- Editor Studio → Dashboard & diagnostics: actual render duration median/P95 for up to the last 60 calls, plus cached DOM writes. Author conversations initially render the last 160 records; Load earlier messages adds 160 at a time, maintaining original indices. Reply navigation can expand the conversation. Reader rendering remains complete to preserve narrative triggers. Existing lossless media table now recognizes PDFs and videos. Lazy-loading and cached panel markup are incremental improvements, not a full engine rewrite.
- Automated tests: `node --test tests/*.cjs`. Firebase configuration unchanged; deployment and real IndexedDB are not verified by the in-memory UI tests. Back up stories before updating. Full virtual scrolling, workers, global undo/redo and PWA/offline remain future work.

### v1.14 — Performance Studio II

- Replaying appended records now uses a direct append path, avoiding a linear neighbour search for every appended message. Other patch insertion/reorder semantics remain unchanged. `TemporalStory` retains a single prior-day capture projection for the active story/device/day; scoped edits, story loads and day changes invalidate it. No changes to timeline or story schemas.
- Lazy Web Worker for lossless media-table encoding of draft/recovery writes and publication JSON serialization. It is created on demand, handles at most two pending jobs, transfers publication bytes, and falls back to the existing synchronous codec on unsupported origins, failure or timeout. The structured-clone snapshot, timeline diff, IndexedDB transaction, publication compression and localStorage emergency backup still run through the original application paths. No Firebase rule or configuration changes.
- Photos grid and filmstrip use lazy image loading and async decoding for offscreen images, retaining square crops and original full-resolution media. Unchanged home-widget DOM is reused. The existing Dashboard & Diagnostics performance section displays capture-cache hits/calculations and worker completed/fallback counts. Existing 160-message author pagination remains; reader still renders all messages for narrative trigger compatibility.
- Tests: `node --test tests/*.cjs` (93 tests). Optional microbenchmark `node tests/performance-benchmark.js [path/to/previous/temporal-engine.cjs]` measures applying 10,000 appended records to 10,000 existing ones, seven repetitions with the median. Container measurement comparing v1.13 and v1.14: 470.4 ms versus 11.5 ms; synthetic patch application only, not full UI speed or storage latency. In-memory Chromium media smoke passed with the pre-existing opaque-origin URL error. HTTP navigation was blocked, so real browser worker loading, IndexedDB persistence and Firebase publication are not validated. No service worker/PWA, full app lazy initialization, global undo/redo, full reader virtualization or cloud uploads changes in this release.

### v1.15 — Interactive Stories, native fidelity & creator tools

- Instagram: open Stories from the profile editor to create multiple slides with image/background, publication time, duration, optional 24-hour expiry, and positioned poll, quiz, question, emoji slider, link, mention, countdown, music metadata or text stickers. Old single-photo stories remain readable. The viewer has progress, previous/next, pause, activity, likes and replies. Author-mode interactions are fictional records scoped to the viewing iPhone and projected from connected devices; replies use the existing DM system. Reader interactions are session-only and do not contact Instagram or other readers. Music stickers do not play licensed tracks. Countdown uses story time. Private profile visibility still uses the existing social graph.
- Visual references: [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/), [Apple design resources](https://developer.apple.com/design/resources/), [iOS 26 UI kit](https://www.figma.com/community/file/1518643159992077767/apple-ios-26-ipados-26-ui-kit), [Instagram community kit](https://www.figma.com/community/file/1341818988006002653/instagram-ui-kit-2-0), [MacStories iOS 26 review](https://www.macstories.net/stories/ios-and-ipados-26-the-macstories-review/3/). These are visual references, not imported third-party assets. The Instagram community kit dates from 2024; it is not a verified official 2026 kit. Photos, Messages, Mail and Notes receive targeted native styling; Calendar retains the existing reference-matched design, and third-party apps retain their own visual identities. This is not a full pixel-perfect audit of every screen.
- Tools → Editor Studio → Search → Batch edit: select supported records to replace literal text, shift timestamps, or duplicate supported standalone records. Linked and mirrored records are excluded from operations that would break their relationships. Calendar entries without timestamps support whole-day shifts only. Uses the existing Studio undo/redo transaction within its history limits. Operations are scoped to the active device and selected revision, not a global cross-device undo/redo system.
- Tests: `node --test tests/*.cjs` (99 tests); `python tests/stories-fidelity-smoke.py` for browser smoke. The HTTP test was blocked in the development environment; `FABLY_IN_MEMORY=1` exercises an in-memory editor with simulated storage. In-memory validation covered story composition, poll voting, reply, Photos tabs, batch replace/undo and layout dimensions. Real IndexedDB, Firebase deployment, and complete Reader View/cross-device end-to-end execution are not verified.

## v1.16 — Narrative Runtime Update

Base: v1.15 Stories / Fidelity / Creator, preserving the existing workspace, Instagram composer and device styling. Narrative Variables and Parallel Perspectives are optional, stored in the existing story-level `storyFlow` (schema v2); old graphs and projects are normalized when loaded. No new top-level panel or Firebase configuration is required.

### Authoring

1. Open **Timeline & flow → Story Flow**; enable its narrative clock after creating a timeline if you want scheduled background actions or historical replay.
2. Click **Variables & perspectives**. Create a variable, choose its type and scope, set its initial value (JSON, e.g. `25`, `true`, `"calm"`, `["secret"]`), and click **Apply variable**. For numeric types optional bounds are supported. For enum values supply `calm|angry` and an initial JSON string. The scope/device/relationship/scene fields are author metadata; use unique IDs such as `jimin.jealousy`, `relationship.trust` or `scene.dinner.flag`. Explicit Reset nodes reset a variable to its initial value, including scene-scoped values.
3. Click **Apply to flow** to return to the graph. Add **Change variable** (`set`, `add`, `subtract`, `toggle`, `append`, `remove`, `reset`) and **Condition: variable** (`eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `contains`, `notContains`). The node operand uses plain text for string/enum/date-time and collection append/remove/contains, JSON for numeric/boolean/list values. Connect condition branches to existing Receive message, Notification, Choice, Delay or End nodes. `{{jimin.jealousy}}` interpolates a value into a notification or message at execution. Author alternative content manually by branching. Existing node-completion conditions still work.
4. **App event** nodes recognize `story-view` and `story-response` (Instagram username, lowercase without @), `notification-open` (notification title), `call` (completed scripted call direction), `calendar-end` (event title, when its ending time is reached), `arrival` (owner's named fictional location in the selected date revision; not GPS tracking), `variable-change` (variable ID), and `custom` (extension hook). A blank key matches any event of that type. Graph nodes remain one-shot per runtime, not repeating automations. A custom signal requires an integration calling `StoryFlow.signal('custom', key)`; use time/choice roots for manual authoring instead.
5. Configure **Parallel Perspectives** modes: `single` (only current character), `directed` (switch via graph), `dual` (two iPhones side by side in Reader View, optional toggle), `omniscient` (free switching, default for older stories). Choose default secondary device; optionally allow replay. Existing device public/release date settings still apply. Access conditions can require a variable value for a secondary device, app, or messenger thread. All matching rules must pass. Add **Direct perspective** nodes to change presentation mode and target device. Opening an app automatically is supported for the primary focused device when unlocked; the second phone can be navigated directly. Add additional devices and link contacts using the existing Device Manager to mirror supported one-to-one messages.
6. Save the flow. The existing **Editor Studio → Dashboard & diagnostics → Story debugger** includes simulated variable values and mutation history. The runtime logs previous/new value, timestamp, node and device. Reader View's replay opens an isolated historical projection of another currently available perspective with story flow effects limited to its chosen timestamp; it does not rerun narrative choices or change the principal progression. Historical availability rules still apply.

### Runtime and performance

- One authoritative graph/state runtime for the reader shell. A second iframe is created only for dual/replay, uses the actual app UI, and is removed when no longer needed. It receives its source once from the principal same-origin document rather than refetching Firebase. It forwards interaction triggers and choices to the principal runtime; synchronized date/time and revision tokens drive updates. No extra polling loop for narrative synchronization. Existing device rendering remains single-phone in the editor and single reader mode.
- Indexed variable definitions/state and per-device effect lists; bounded graph (150 nodes), variables (200), conditions (36), collection size (100). Existing one-shot node execution and cycle checks guard feedback; compact per-device/day metadata caches prevent repeated full temporal projections for mirrored messages and timed app signals. Source media are not kept in those caches. No dependency additions.
- Linked one-to-one iMessage, WhatsApp and KakaoTalk messages generated by the flow are mirrored idempotently as outgoing records on the other device. Group chats and unlinked contacts are not mirrored. Other legacy app-specific interaction sessions remain local to the corresponding renderer; this is not a full distributed state replication layer.
- Configurations/initial values are saved and exported with a project; reader runtime progress is session-memory only (reload starts over). Scene/relationship scopes are metadata and explicit Reset nodes control resets. Conditional availability is a storytelling UI restriction, **not an authorization boundary**: published device data can be inspected by a technically skilled reader. Keep truly secret material on unpublished devices and mark private variables accordingly; references to unpublished variables are removed or must be resolved before publication. Do not store real sensitive information in a public story.
- Test command: `node --test tests/*.test.cjs` (106 passing, including 7 new tests). `python tests/narrative-browser-smoke.py` runs in-memory Chromium with the real reader shell and two app documents, checks author variable creation, background trigger, mirrored message, clock synchronization, isolated replay and responsive viewport. `FABLY_IN_MEMORY=1 python tests/stories-fidelity-smoke.py` checks existing creator and Stories behavior. Normal localhost navigation was blocked by environment policy (`ERR_BLOCKED_BY_ADMINISTRATOR`), and in-memory documents have pre-existing opaque-origin URL diagnostics; production hosting, actual Firebase publish, and actual browser storage were not verified here. Performance changes are architectural, not a measured FPS improvement.

## v1.17 — Desktop Experience

The new `index.html` is a responsive, macOS-inspired desktop. `classic.html` preserves the previous landing page. The new interface includes a window manager (drag, resize, focus, close, minimize and maximize), Dock, menu bar, Spotlight (Ctrl/Cmd+K), project Finder, demo library, appearance settings and session notifications. On phones, windows fill the available desktop space.

Finder reads the existing `iphone-stories` IndexedDB `kv/index` record, with the existing localStorage index backup as fallback. It does not create a competing project database. Open, rename, duplicate and delete route through the existing editor functions; delete retains its existing confirmation. Import routes to Saved Stories, where the existing JSON importer can be used. Export reads the saved project and writes an existing-format JSON backup. Recents puts the active project first, then reverse index order (not a precise last-opened history). Do not edit a single local project simultaneously in multiple tabs.

`reader.html?demo=after-hours` loads an isolated bundled fictional sample without reading local project data. The original reader parameters and Narrative Runtime are retained. No Firebase configuration was changed. Original CSS/SVG artwork is used for the desktop wallpaper and new icons; some existing app icons are reused. The Mac-like controls are a web simulation, not Apple software or OS integration.

`css/workspace-neutral.css` removes the glass-heavy workspace chrome while preserving the simulated phone. The previous landing can be opened via the system menu or Notes. The logo in the editor returns to Desktop after flushing the pending save.

Validation: `node --test tests/*.test.cjs` (106 tests), `python tests/desktop-memory-smoke.py` (mocked storage, in-memory UI checks), `python tests/desktop-smoke.py` (full same-origin route test; blocked in the build environment by Chromium navigation policy, run on a normal browser). The demo integration, real IndexedDB and Firebase remain to be verified in an unrestricted browser. Spotlight supports app/project search; Finder Quick Look, custom wallpapers, drag-and-drop import and full macOS menus are future improvements.

## v1.18 — Tahoe Fidelity

Base: v1.17 Desktop Experience. Only desktop HTML, CSS, JS, desktop smoke test and documentation changed; the editor, reader, story data, Narrative Runtime and Firebase configuration are unchanged.

- Two user-supplied macOS Tahoe wallpaper references are converted to local WebP files, retaining the 2048 × 1330 resolution. The default wallpaper follows the light/dark appearance; the explicit dark wallpaper and previous alternate wallpaper choices remain available. Widgets are off by default for new preferences, but existing choices are preserved. Verify the rights to redistribute supplied Apple artwork before public deployment; no source UI-kit files or new fonts are included.
- Menu bar is transparent and compact; File, Edit, View, Go, Window and Help expose supported FablyPhone actions. The brand icon remains FablyPhone's rather than an Apple logo. Original folder/Finder vectors and existing application artwork are used; these are not exact reproductions of the system icons. Dock, window frame, menus, controls, alert, notifications and settings use consistent opaque or translucent materials based on the supplied screenshots. CSS approximates native optical glass; it does not reproduce the system renderer.
- Finder sidebar extends into the titlebar; compact toolbar uses vector symbols, grid/list selection and search. List columns show only name and kind (no fictitious metadata). Context menus on projects and empty desktop offer existing actions. Project management still delegates editing and deletion to the editor. The About alert demonstrates the new dialog styling; legacy editor confirmations remain unchanged. Full nested menus, native menu keyboard navigation, pixel-perfect macOS icon sets, and native alerts for all legacy actions are not implemented.
- Validation: 106 Node tests, `python tests/desktop-memory-smoke.py` (mocked storage; Finder list/context menu, About alert, window states, Spotlight, dark wallpaper and no global overflow at 1440/1024/390/320 widths). `python tests/desktop-smoke.py` attempted but blocked by browser navigation policy (`ERR_BLOCKED_BY_ADMINISTRATOR`). No claim of real IndexedDB, publication or end-to-end mirroring validation in this release.

### v1.18.1 — Wallpaper fix
- Migrate old desktop wallpaper preference once to Tahoe (automatic light/dark), preserving other settings. Subsequent wallpaper choices persist.
- Resolve wallpaper URLs relative to the page, including subdirectory deployments; version desktop JS/CSS URLs.
- Memory smoke passed with simulated storage; actual HTTP smoke remains blocked in the restricted environment.

### v1.18.2 — Welcome & orientation
- Always open the non-modal welcome window on arrival. Clearly distinguish the desktop site navigation from fictional iPhone stories in both languages. Provide direct actions to create, read the existing demo, or browse saved projects. Keep the existing reader routes and project data unchanged.


### v1.19 — Fably Identity
- Monochromatic fox brand, traced as scalable SVG from the approved generated brand board.
- Nine transparent grayscale WebP illustrations in `assets/brand/` (full mascot and eight expressions). The source artwork is the generated portfolio, with manually isolated silhouettes; these are not a rigged or animated character.
- Dock Studio icon, desktop menu symbol, favicon, editor wordmark icon, welcome illustration, Finder empty/no-results/storage-error states, Tips, and empty Notification Center. Native system accents and Tahoe wallpapers are unchanged. No mascot is rendered inside fictional iPhone content.
- `tests/desktop-brand-memory.py`: in-memory Chromium UI smoke, mocked storage and embedded assets. Run `node --test tests/*.test.cjs` for model tests. Real navigation, IndexedDB and Firebase publication are outside this smoke test.

## v1.20 — Fably's Creative World

The landing page replaces the macOS Desktop and the older classic landing. The new `index.html` uses the approved monochrome fox assets, editorial typography and a clickable miniature scene made from HTML, CSS and SVG (no 3D engine). Studio, the bundled `reader.html?demo=after-hours` demo and the guide have ordinary links, so the scene is optional. The landing retains the PT/EN and light/dark settings.

The Projects section reads the existing IndexedDB `iphone-stories` / `kv` / `index`, with the existing localStorage backup fallback. It does not modify stories or change the database schema; it delegates creation, opening and import to the editor. Historical desktop-specific preferences may remain in browser storage but are no longer used. Project deletion, duplication and export remain available in the editor.

Removed `classic.html`, the Desktop-only CSS/JS/wallpapers and obsolete Desktop smoke scripts, plus old landing-only scripts/art. Shared topic page styles and current help pages remain; the editor, reader, narrative runtime, Firebase and iPhone assets are unchanged. Earlier release notes above are historical. For deployment, replace the old site tree (do not just overlay files) to ensure removed assets/routes are gone.

Validation: 106 existing Node tests passed. `tests/creative-home-memory.py` checks the landing with mocked storage and embedded assets in Chromium at 320/390/768/1024/1440 widths. `tests/creative-home-smoke.py` attempts real-origin storage/navigation via local request interception; Chromium blocks origin navigation in this environment (ERR_BLOCKED_BY_ADMINISTRATOR). Real storage integration, reader/editor navigation and Firebase publication have not been end-to-end verified. The diorama is 2.5D, with click and focus interactions; it is not a freely movable 3D world.

## v1.20.1 — Creative World refinement

- Removed the annotated editorial micro-labels, introductory storage note, scene header/footer captions and feature card numbering. The scene status remains available to assistive technology; its four actions remain interactive. Retained the feature illustrations, at a smaller scale, and the approved full-body mascot and SVG mark.
- Regenerated the eight monochrome expressions using the approved character as reference; transparent WebP assets have native dimensions around 300–450 px rather than the previous ~100 px. These are new matching illustrations, not vectorizations or exact pixel-identical upscales. The original full-body asset is 382 × 360 px.
- Rebuilt `como-usar.html` with the shared Creative World palette/header/footer and `creative-guide.css`/`creative-guide.js`. Preserved all original topic IDs, grouped 36 entries into six categories, refreshed Workspace directions and added four entries covering the current runtime, Studio, interactive Stories and publication. The search is accent-insensitive and bilingual; the topic sidebar stays accessible on mobile. Other informational pages were not redesigned.
- Corrected the editor home-link tooltip; no changes to story persistence, narrative runtime or Firebase settings. Existing 106 Node tests and the Home/Guide Chromium in-memory checks passed (five viewport widths, PT/EN, theme, search; simulated storage). Local HTTP navigation was blocked by the environment. The actual-origin smoke script is included for normal browsers.

## v1.20.3 — Monochrome Studio
- Consolidates v1.20.2 Studio branding; author chrome uses graphite on light surfaces and ivory on dark surfaces. Simulated phone and reader colors are not intentionally changed.
- Neutral hello introduction, compact native site navigation dialog with save-before-leave, lowercase site branding.
- Home no longer loads or displays local projects; access stories through Studio. Existing storage schema is unchanged.
- 106 model tests passed. Home, Guide and Studio memory browser smoke tests passed. HTTP navigation blocked by environment; actual storage and deployment not verified. Mascot artwork is retained from v1.20.2.

## v1.20.4 — Creative Identity & Motion
- Restored original `assets/brand/dock.svg` in the editor header and sidebar branding; mascot expressions remain in help/empty states. No brand artwork modified.
- Features, About and Contact now share Home/Guide's monochrome palette, typography, language selector and theme. Features cards organized into four groups, with direct guide links (including Studio, Narrative Runtime and interactive Stories). Contact retains the report template; no contact endpoint is configured.
- Landing entry/reveal animations, visible-only scene floating and mascot feedback via CSS/WAAPI; reduced-motion preference respected. No new animation dependencies. Mobile navigation remains visible.
- Public-page smoke: `python tests/creative-pages-browser.py` uses inlined assets and simulated preferences, not real HTTP; `python tests/studio-brand-memory.py` verifies editor chrome. Existing storage, reader and Firebase unchanged.

## v1.21 — Narrative Information Network

Based on the supplied v1.20.4 Creative Identity & Motion. The network is a story-level extension of Story Flow and shares its runtime, clock, event signals, variable changes and perspective director. No new libraries, services or reader widgets are required. Existing projects with no information configuration load an empty network. Story Flow schema version 3 adds `information: {actors, topics, initial}`; the outer story/export/storage format remains unchanged.

### Authoring a network
1. Open **Timeline & Flow → Story Flow → Information network** (PT: Rede de informações), or **Editor Studio → Dashboard & diagnostics → Narrative Information Network**.
2. Import characters from the existing cross-device character directory, or create them manually. Link an iPhone optionally. Each network character has a stable ID; names and device associations can be edited without breaking graph references. Import is a copy of the directory identity, not an automatic name/merge synchronization. Characters without iPhones are supported.
3. Create a topic (for example, “Dinner”), add one or more claims (e.g. “Work dinner” as fact, “Romantic date” as rumor), then select the objectively true claim on the topic form, if known. Kinds: fact, lie, rumor, interpretation, outdated. The kind is authored metadata; objective accuracy compares the current claim ID against the truth ID independently of its kind.
4. Set initial knowledge per character and topic: unknown, suspects, believes, knows or rejects; a claim, confidence 0–100, optional source and channel. “Unknown” clears the entry. “Knows” is the character's subjective position; it does not guarantee objective accuracy. One current belief per character/topic is stored, with earlier versions in the session ledger.
5. Apply each form, then **Apply to flow** and **Save flow**. Closing either dialog without applying/saving discards its draft. Referenced actors/topics/claims cannot be deleted until the relevant flow references are removed. Deleting an unreferenced item removes its associated initial beliefs.

### Story Flow integration
- **Change information / Alterar informação**: choose topic, recipient and operation. `learn` sets an authored claim (optional source); `transmit` copies the source's current claim to the recipient, with the recipient's configured status/confidence/channel; `forget` removes the current belief. A missing source belief records a runtime diagnostic and leaves the recipient unchanged. No automatic propagation or NLP interpretation is performed.
- **Condition: knowledge / Condição: conhecimento**: branch by status, claim, confidence, source, channel, kind or accuracy. Accuracy is `true`, `false` or `unknown`. Numeric confidence supports ordered comparisons; other properties support equality/inequality. Connect Yes/A and No/B as with variable conditions.
- **App event → information-change**: reacts to an actual change for the selected topic (or all topics if empty). The event context uses the recipient's linked device when available, otherwise the originating device. Like existing Story Flow nodes, each node executes at most once per session. For later repeated transmissions create separate nodes.
- Combine ordinary message, conversation, Instagram Story, call, notification, calendar and time triggers with Change information. Use knowledge conditions before a variable action, send/notification, choice or Direct perspective. Example: a Story-view root → learn rumor → knowledge condition confidence >= 40 → add 15 to jealousy → direct dual perspective. No chat text or app record automatically creates a belief; the creator explicitly connects the event.

### Network, history and diagnosis
The author-only network shows objective truth, individual beliefs, confidence, claim kind, correctness and current source → recipient edges. The circular graph displays up to 16 relevant characters; the list always includes the complete cast. The optional temporal simulation runs date/time roots in an isolated runtime, without mutating the project or executing UI effects. Manual interactions, choices and real-time delay continuations are not simulated by this particular panel. The existing Studio debugger can simulate an individual root (including signals) and lists knowledge changes and runtime errors alongside variables and effects. The model provides `runtime.information.inspect(actor, topic)`, `get`, `log`, and `snapshot(at)` for session inspection, including source event sequence and historical beliefs. Time stamps use the existing story minute resolution; equal-minute entries retain execution sequence. Reader sessions reset according to the existing Story Flow rules. No new persistent reader session or replay of knowledge-driven interaction history is introduced.

### Publication, limits and performance
- Private actors/topics and actors linked to unpublished iPhones are excluded from the published information config; dependent initial entries and explicitly referenced flow nodes are removed by public-flow filtering. Verify publication branches after marking information private, because removing a dependency can truncate its path. This is author-data filtering, not a secrecy boundary for information deliberately included in client-side published data. Do not place secrets in public free-text fields.
- Bounded configuration: 100 actors, 100 topics, 30 claims/topic, 2,000 initial beliefs, existing 150 Story Flow nodes. Beliefs are indexed by actor/topic in a Map; only actual state changes add ledger entries. No per-device copies, background polling, extra animation loop, automatic simulation, media cloning, or external dependencies. The graph is rendered only in the author dialog. Objective truth is configured per topic, not dynamically changed by a node; model changing realities as separate topics or versions and update beliefs explicitly.
- Validation/test commands: `node --test tests/*.test.cjs`; `python tests/information-browser-memory.py`; `python tests/narrative-browser-smoke.py`; `python tests/studio-brand-memory.py`. Browser checks use inlined local assets, mocked storage/no network, not hosted Firebase. No FPS comparison is claimed.


## v1.22 — Device Experience (Notification & Wallet)

Base: v1.21 Information Network. Mantém as engines existentes e concentra esta atualização na interação com o aparelho.

### Controles do Studio
- Os menus de seleção flutuantes agora adotam explicitamente a paleta neutra do Workspace em Light/Dark Mode, mesmo no top layer. O destaque acompanha a opção ativa, sem deslocamento independente da linha. Checkboxes/radios usam contraste e formas consistentes, preservando os campos HTML reais, acessibilidade de teclado e estados disabled.
- As configurações dentro do iPhone continuam com controles inspirados no iOS; a correção neutra destina-se ao Studio. O novo painel do iPhone utiliza selects nativos para não interferir no formulário de pagamento e nas preferências.

### Notification Experience 2.0
- Toque no horário da barra de status ou deslize do topo esquerdo para abrir Notification Center. O topo direito continua abrindo Control Center. Na tela bloqueada, o botão All da notificação também abre a central.
- Na central, expanda grupos por app, abra ou limpe notificações individualmente, por grupo ou todas. A pilha animada da tela bloqueada continua suportando swipe para dispensar.
- **Settings → Notifications**: agrupamento por app/lista, Do Not Disturb, Silent Mode, horário do resumo e preferências de cada aplicativo (permitir, tela bloqueada, banners, badges, sons, prévias e entrega imediata/resumo). Focus e Silent Mode também são conectados aos respectivos controles do Control Center. Os novos avisos aparecem em um banner quando o telefone está desbloqueado, respeitando as preferências. O som sintetizado é opcional e depende de uma interação do usuário com o navegador.
- No Studio, abra Tela inicial e bloqueio → Editar notificações. Em Adicionadas, Preferências por aplicativo abre a tela de configurações do telefone. A prioridade Time Sensitive pode ser escolhida na criação de um aviso e ignora Focus e a fila de resumo, mas não a desativação do aplicativo.
- Quick Reply está disponível quando o dispositivo está desbloqueado e a notificação referencia uma conversa acessível de Messages, WhatsApp ou KakaoTalk. Avisos automáticos existentes podem ser ativados no editor; avisos manuais são vinculados quando o título/contato corresponde univocamente a uma conversa. Não é preciso configurar Narrative Variables ou Story Flow.
- A entrega de resumo é baseada no horário e data simulados; o centro permite visualizar avisos acumulados antes da entrega. A liberação ocorre na atualização normal do relógio/interface, sem relógio real em segundo plano. Avisos com data de chegada posterior ao corte são retidos até um próximo resumo. O banner apresenta o primeiro aviso novo elegível de uma atualização; os demais ficam na central.

### Wallet & NFC Experience
- **Studio → Wallet**: preserve os cartões existentes e crie/edite passes de embarque, ingresso, transporte, chave digital, identificação estudantil, fidelidade ou personalizado. Passes anteriores de Cross-App Events continuam acessíveis.
- **iPhone → Wallet → Tap to pay**: selecione cartão, valor e estabelecimento. Confirme a operação em uma etapa de autenticação simulada (sem coletar senha, biometria ou dados de pagamento reais). Uma operação bem-sucedida gera um histórico em Wallet, uma transação e saldo atualizado no Bank existente (`barclays`) e uma notificação Wallet. O saldo/currency são configurados no painel Bank; sem configuração própria, os dados demonstrativos legados são usados. Pagamentos sem saldo ou com valor inválido são recusados sem modificar os registros.
- **Apple Cash · Demo**: simule envio/recebimento em uma única conta fictícia, com sugestões de contatos locais. Não há transferência real nem crédito automático no dispositivo de destino.
- Abra um passe e toque em Simulate tap: ingresso/embarque é marcado como usado, transporte debita a tarifa, fidelidade acrescenta um ponto, chave/identificação exibe confirmação simulada. O padrão visual DEMO é decorativo e não é um código válido para leitura. Nenhum acesso, compra, pagamento, NFC, autenticação biométrica, operadora, instituição ou serviço externo é acionado.
- Editor salva as mudanças usando o mecanismo existente. No Reader, as interações modificam apenas a cópia em memória do dispositivo; podem ser reiniciadas ao recarregar, trocar dia/dispositivo ou refazer uma projeção do relógio narrativo. Não alteram o projeto publicado. As restrições de prévias/avisos são simuladas, não um mecanismo de segurança para dados públicos.

### Arquitetura / desempenho
`device-experience-model.js` concentra regras puras e validação; `device-experience.js` monta interfaces sob demanda dentro do telefone, sem dependências novas. O serviço Ecosystem reutiliza um índice/cache de notificações por renderização, com agrupamento e filtragem por superfície. O banner usa um único timeout, não polling. A pilha já existente é reutilizada; nenhuma nova categoria principal no Workspace. Histórico Wallet limitado a 200 registros (Bank mantém seu limite existente de 200), com identificação estável de cartões/transações e integração às revisões temporais. A entrega de resumos, sons e transações é simulada localmente.

### Testes desta versão
- `node --test tests/*.test.cjs`: 119 testes aprovados (112 anteriores + 7 novos).
- `python tests/device-experience-browser-memory.py`: Chromium em memória — autenticação e pagamento, saldo, passe de transporte, agrupamento, resposta rápida, preferências, controles nos dois temas, Reader, prévias bloqueadas e transação de sessão.
- `python tests/studio-brand-memory.py`, `python tests/information-browser-memory.py` e `python tests/narrative-browser-smoke.py`: regressão do Studio, rede de informações e perspectivas paralelas. O último mantém os avisos conhecidos de URL do ambiente in-memory.
- O ambiente de teste não verifica publicação Firebase/Vercel, hardware NFC, integração bancária nem armazenamento real; não há medição comparativa de FPS.


## v1.22.1 — Studio Select Hotfix

- A paleta neutra do seletor customizado agora é definida diretamente em `css/editor-controls.css`, inclusive nos menus inseridos no `body` ou em diálogos. As regras de menu concorrentes foram removidas de `editor-glass.css` e `studio-controls-v2.css`.
- No Studio, o destaque pertence à própria opção; a camada móvel antiga não é criada. O Reader mantém o comportamento visual anterior.
- As referências dos CSS/JS alterados receberam novos parâmetros de versão. Ao publicar, envie todos os arquivos e recarregue a página.
- Regressão específica: `python tests/studio-select-browser.py` testa o seletor real `workspace-app-picker` nos dois temas, hover, teclado, Escape e alteração do aplicativo. O teste é executado em memória, sem validar o deploy.


## v1.23 — System Refinement Update

Base: v1.22.1 Studio Select Hotfix. This release focuses on interactive iPhone behavior and consistent author tools; existing app, story, publication, narrative and storage schemas are unchanged.

### Shared iOS UI Kit

`js/ios-ui.js` and `css/ios-ui.css` define phone-only primitives: navigation header, icons, search placeholder, empty state, accessible switch and reusable button/header markup. Existing app templates now use the shared navigation/search primitives, Phone empty state, Settings Airplane Mode switch and Device Experience button/header. The kit is intentionally incremental: app-specific layouts, colors, tabs and controls continue to use their original modules. New UI should reuse the shared primitives where suitable, without changing legacy app layouts indiscriminately.

### Navigation and interactions

- Open an application from the Home Screen icon: its previous supported route and scroll position are restored within the current story projection. Opening from explicit author commands, notifications and scripted links retains the existing fresh/targeted launch semantics.
- Each app has an independent, bounded stack (24 routes maximum). Existing native back buttons continue to work and reconcile matching routes. The left-edge swipe or `Alt+Left` returns to the previous supported screen. A short or vertical gesture cancels without navigation; drag feedback is disabled under `prefers-reduced-motion`. On Twitter/X and map surfaces, existing gestures take precedence. The shared stack is available in the editor and Reader.
- Routes are lightweight view selectors; no hidden app DOM, duplicated story snapshot, new interval or storage schema. The stack is discarded when the story projection changes (e.g. switching device or day) or a story is reset. An app launched directly starts a fresh route. Deleted records and inaccessible conversations are checked when restoring supported routes. The stack is session-only, not persisted on reload.
- App-specific overlays (photo lightbox, active Instagram Story, live phone/voicemail, Wallet and Notification Center overlays), map coordinates, live media playback and arbitrary inputs retain their existing navigation and lifecycle behavior; they are not serialized into route history. Map, Find My and Settings base view are root routes. Supported selectors cover Messages/WhatsApp/KakaoTalk, Mail, Notes, Instagram, Photos tabs, Calendar, Safari, Wallet cards, Bank, YouTube, Twitter/X, Clock, Music, LinkedIn, Phone contacts/tabs, App Store, Tinder and Weather. Scroll restoration is best effort for the app's main scroll container.
- Phone-only delegated press feedback, touch/mouse edge swipe and keyboard back respect existing modal layers and reduced motion. There are no new continuous animation loops. Only active drags use a coalesced animation frame.

### Global Command Palette

In Studio, use the **Commands** button in the workspace header or `Ctrl+K` / `Cmd+K`. Search apps, panels, devices and actions (accent-insensitive search); arrows select, Enter runs, Escape closes. Available commands are resolved from the existing app registry and panel/device catalogs when opened. Includes contact, conversation, note and event creation, Notification Center/settings, Wallet pass, project content search, Reader preview and JSON export. Commands route through existing functions and are blocked while another modal is open. The palette is not available to readers. No publishing, deleting or other destructive commands are run automatically.

### Studio CSS tokens

`css/studio-tokens.css` owns the workspace palette, select popup/trigger and checkbox/radio theme values, including portal controls. `workspace-neutral.css`, `editor-controls.css`, `studio-controls-v2.css` and the command palette consume these tokens; older component styles and the phone's app-specific styles remain in place. Versioned asset URLs invalidate stale browser cache. Keep the tokens as the single source of truth for future author chrome changes, rather than layering new palette overrides on top of the old ones.

### Validation

```sh
node --test tests/*.test.cjs
node tests/performance-benchmark.js
python tests/studio-select-browser.py
python tests/system-refinement-browser.py
python tests/device-experience-browser-memory.py
python tests/information-browser-memory.py
```

The visual suite requires Python with Playwright and Pillow, and Chromium (defaults to `/usr/bin/chromium`; set `CHROMIUM_PATH` to override). It mounts the real HTML, JS and CSS in memory with external requests blocked and a fixed viewport, compares screenshots against `tests/visual-baselines/`, and writes actual/diff images to `$FABLY_PREVIEW_DIR` (defaults to `/tmp`) if a pixel threshold fails. Ten references cover both themes of the app picker, command palette, checkbox/radio fixture, plus actual Mail detail, Settings switch, Notification Center and Wallet. A pixel counts as different if any channel differs by more than 24; the test fails if over 2.5% of pixels differ or dimensions change. The test also exercises navigation, edge gesture, actual Home icon relaunch, keyboard back, Settings control, command execution, Escape, and Reader command isolation. To intentionally update reference images after reviewing the UI, run `FABLY_UPDATE_VISUAL=1 python tests/system-refinement-browser.py` and inspect the resulting PNGs, then run without the flag. Font rendering and Chromium versions may differ on other systems; review diffs before accepting changes.

Verified at release: 122/122 Node tests (119 existing plus 3 navigation model tests); the system refinement, real picker, Device Experience and Information Network in-memory Chromium tests passed. The existing temporal benchmark ran successfully; no comparative FPS, real deployed Firebase/Vercel or physical touch-device testing was performed. The visual suite is a reproducible local baseline, not a CI service or exhaustive screenshot coverage of all screens. No new runtime dependencies. Export a JSON backup before updating an important project.


## v1.23.1 — Lock Screen & Landing Hotfix

- The collapsed Lock Screen notification stack now renders only the newest card visibly; up to two content-free decorative edges indicate the remaining cards. No rear text, icon, or action button bleeds through. The front card and its expanded actions share one glass surface. Expand via the count button, card, wheel, or vertical gesture; swipe horizontally to dismiss. A single notification keeps its actions; an empty stack is hidden.
- Removed the Studio screenshot export button, dialog, JS, CSS, and mounting hooks. This does not remove the separate automated visual regression tests.
- Home (`index.html`) disables native text selection and image/link/button dragging while preserving clicks, keyboard focus, mascot interactions, and editable inputs. Other pages, the Studio, and the virtual iPhone are unaffected.
- Cache versions updated for the affected HTML, CSS and JS. No new production dependencies or timers.
- Validation: `node --test tests/*.test.cjs` (122 passed); `python tests/lock-stack-browser.py` (two new screenshot baselines plus collapsed/expanded geometry, dismissal, single/empty state, and capture removal); `python tests/creative-home-memory.py` (selection/drag behavior, theme, mascot, languages and five viewport sizes); `python tests/system-refinement-browser.py` (existing ten baselines and Editor/Reader navigation). Browser tests use in-memory Chromium, not a deployed site.

## v1.23.2 — Site Theme Sync

- Landing, Studio, Features, About, Contact e Guide utilizam `js/site-theme.js` e a mesma preferência local `fablyphone:site-theme`. O script é carregado antes das folhas de estilo para reduzir flashes do tema incorreto.
- Mudanças são propagadas pelo evento `storage` entre abas da mesma origem; páginas restauradas do histórico também consultam a preferência. Não há polling nem dependência externa. A animação de troca de tema do Studio foi preservada.
- Preferências legadas são migradas automaticamente: se as duas forem válidas e conflitantes, a preferência da Landing tem prioridade na primeira abertura. Na ausência de preferência válida, o padrão permanece Light. O Reader e os dados/configurações dos iPhones não são modificados pelo novo serviço.
- Testes: `node --test tests/*.test.cjs` (128 testes); `python tests/studio-brand-memory.py`, `python tests/creative-home-memory.py`, `python tests/creative-guide-memory.py`, `python tests/creative-pages-browser.py`, `python tests/system-refinement-browser.py` e `python tests/lock-stack-browser.py`. O teste `python tests/site-theme-browser.py` requer Chromium com navegação permitida para uma origem HTTPS interceptada localmente. A execução desse último teste no ambiente de desenvolvimento foi bloqueada por `ERR_BLOCKED_BY_ADMINISTRATOR`; a lógica de sincronização foi testada com eventos simulados, e as interfaces foram testadas em memória.

## v1.24 — Creator Productivity Update

The Studio now includes a shared productivity layer (`js/productivity-model.js`, `js/productivity.js`, `css/productivity.css`). These tools operate on the selected author's iPhone/day, not on a published Reader. Existing story formats are unchanged; export a JSON backup before bulk changes.

### How to use

- **Direct Visual Editing:** use **Interact / Inspect** in the device preview header. In Inspect mode, click a supported item, then **Edit element** in the Inspector. The action delegates to existing app forms. Supported targets include chat messages, Mail, Notes, Photos, local Instagram posts, Phone contacts, Wallet cards, saved Lock Screen notifications, the Settings owner, Calendar list/detail, Home icons and the existing weather/calendar widgets. Home icons/widgets route to their editing panels. Unsupported targets continue to behave normally. Escape or Interact exits inspection; the selection is cleared on rerender/context change. Synthetic notifications, remotely shared posts and call-log bubbles are not edited through this inspector.
- **Quick Composer:** open Editor Studio → Quick Composer or press Ctrl/Cmd+K and search for Quick Composer. Select an app and paste one line per record. Preview is limited to the first 15 valid entries, but the total count and errors are calculated for the entire import (max 500 lines, 200,000 characters). Import is all-or-nothing and does not create a conversation automatically. For messaging, select a conversation; `Me` or the owner's name indicates outgoing messages, while an exact, unique participant name identifies incoming messages. Optional `[HH:mm]` prefixes set explicit local times; otherwise the interval is used. Linked-device chats use the existing messenger editor to protect mirroring. Select the proper day before importing future records. Supported formats:

  ```text
  Messages / WhatsApp / KakaoTalk:
  Me: Hello
  Minjeong: Hi
  [10:30] Me: See you

  Contacts: Name | email | phone
  Notes: Title | Body
  Mail: From | Subject | Body
  Calendar: YYYY-MM-DD | HH:mm | Title | Location
  Instagram: local_username | Caption
  Music: Title | Artist | Duration in seconds
  ```

  Media, reactions and advanced message behavior remain available in each application's existing editor. Instagram imports captions without media. Music imports fictional metadata, not audio files. Contact emails/phones and calendar location are optional. Quick Composer does not use an external service.
- **Content Manager:** Editor Studio's existing search is expanded to include Photos, Wallet cards/passes and Music songs. Use filters, search, selection and the existing edit forms. Messages open the relevant conversation and editor; some app-level records navigate to their app. Search operates on the selected device/day. Results are paginated, and selection uses an indexed lookup.
- **Smart Bulk Editor:** select records in Content Manager to use the existing find/replace, timestamp shift, supported duplication, likes and read-state tools. New Delete selected action is limited to compatible local notes, mails, events, calls and notifications; linked records and conversations are preserved. Explicit confirmation is required. This is not a generic cascading delete.
- **Smart Contact Linking:** open Contact links. The tool suggests exact, unambiguous name matches to existing local contacts, excluding already-linked profiles. Select each suggestion and choose name/photo inheritance. Existing identity manager remains accessible for manual linking, unlinking, overrides and creation. No automatic merges are performed.
- **Global Undo & Redo:** device preview arrows, Editor Studio history buttons, Command Palette commands and Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z (or Ctrl/Cmd+Y). Native text-field undo keeps priority. Local saved state is recorded as reversible sparse TemporalEngine patches with an integrity check. Up to 40 entries and ~4 million JSON characters of patches are retained in memory; a current-state baseline is retained only when the selected state is at most 12 million JSON characters. History is session- and device/day-specific, not a persisted version-control system. Switching projects/devices/days or loading a new context resets history; cross-device mirroring, scoped timeline changes and Story Flow saves are history barriers. The history does not restore independent graph configuration, multi-device topology, preferences, external effects, or previous published data. Existing temporal history and local deletion notices are retained. Text edits in inputs can create several history entries. No state is restored if the changed field fails the integrity check.
- **Workspace:** Editor Studio → Workspace allows Default, Focus and Advanced layouts. On screens at least 1100 px wide, Advanced allows adjusting Explorer/Inspector widths; Focus reduces the Explorer. Layout and width preferences are browser-local, not embedded in the project. The existing mobile workspace remains unchanged. This version provides presets and sliders, not freely dockable panels.
- **Smart Defaults:** remembers a bounded set of valid categorical options from supported new-record forms (e.g. call direction or mail read status). No free text, contact IDs, dates, files, passwords, or values from explicitly edited records are stored. Disable or reset in Workspace. Browser-local only.
- **Project Cleanup:** detects exact duplicate strings in Photos, Safari searches and saved places; select duplicates and confirm deletion. Duplicate names in local contacts/profiles are review-only. Shared media references, historical days and other devices are left alone; there is no automatic orphaned-asset purge. Existing Dashboard diagnostics and Asset Library remain available for inspecting problems and media usage.

### Validation

- `node --test tests/*.test.cjs` — previous 128 tests plus 10 new productivity tests (138 total at release).
- `python tests/productivity-browser.py` — in-memory Chromium interaction regression, including inspector, local Undo/Redo, timeline serialization and context changes, Quick Composer, Content Manager, bulk deletion, contact linking, workspace, defaults, cleanup and the new visual references. The test requires Playwright, Pillow and Chromium. Set `CHROMIUM_PATH` if Chromium is not at `/usr/bin/chromium`.
- `python tests/system-refinement-browser.py`, `python tests/lock-stack-browser.py`, `python tests/device-experience-browser-memory.py`, `python tests/information-browser-memory.py` — existing integration/regression suites. Visual reference comparisons run without updating baselines unless `FABLY_UPDATE_VISUAL=1` is explicitly set.
- `node tests/performance-benchmark.js` — existing temporal patch benchmark (not a complete Studio FPS benchmark).

Browser integration tests use an in-memory HTML harness; hosted deployment, real IndexedDB persistence and physical mobile devices were not tested for this update. The Editor adds no production dependency and no continuous polling. History adds bounded memory and save-time computation; very large device states disable that history rather than attempting an expensive rollback.

### v1.25.1 — Reader boot hotfix
Corrige montagem antecipada do seletor de dispositivos no iframe e evita substituir histórias por dados vazios em caso de erro. Apenas frontend; não requer deploy do Worker.

### v1.25.2 — Cloud Manager UI hotfix
- Dedicated responsive Cloud Manager styles; grouped copy actions, full-width destructive action and separate footer.
- Studio light/dark palette and versioned UI assets; no backend changes.
- All 146 existing Node tests passed; browser visual verification not performed.

### v1.25.3 — Cloud Manager launcher hotfix

Replaces the unhandled inline dynamic import with a delegated launcher, absolute module URL, versioned assets, and visible error feedback. Prevents duplicate dialogs and cleans up failed modal mounting. No backend or database changes. 148 Node tests passed (including two new launcher tests); deployed browser behavior remains to be validated.
