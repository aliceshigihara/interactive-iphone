# interactive-iphone

Este projeto foi desenvolvido com fins de entretenimento, portanto sem fins comerciais.

interactive-phone (ou fablyphone) é um iPhone interativo sem necessidade de autenticação, com exportação/importação JSON para histórias pessoais ou links públicos para o compartilhamento (sujeito a limites de otimização).

### Acesse o site por: [fablyphone.vercel.app](https://fablyphone.vercel.app/) (sujeito a manutenções)

#### Versão atual: v1.0:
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
