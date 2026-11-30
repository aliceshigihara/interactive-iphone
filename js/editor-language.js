/* English editor chrome. The simulator and authored story content are not translated. */
(() => {
  const {lang, reader, text, dictionary, translate} = SiteLanguage;
  if (reader) return;
  const choice = document.createElement('div');
  choice.className = 'language-choice';
  choice.setAttribute('role','group');
  choice.setAttribute('aria-label', text('Idioma','Language'));
  choice.innerHTML = '<a data-language-choice="pt" href="?lang=pt" lang="pt-BR" aria-label="Português">PT</a><a data-language-choice="en" href="?lang=en" lang="en" aria-label="English">EN</a>';
  document.querySelector('#editor-theme-toggle').before(choice);
  if (lang !== 'en') return;
  document.title = 'Editor — fablyphone';
  const copy = dictionary(`
Navegação do editor|Editor navigation
Crie fichas fictícias, personalize aplicativos e simule downloads. Instalações pela loja valem a partir do dia em edição e preservam os dados.|Create fictional listings, customize apps and simulate downloads. Store installations apply from the selected day onward and preserve app data.
＋ Criar ficha fictícia|＋ New fictional listing
Tirar print|Take screenshot
Salve a tela atual do iPhone para usar na sua história.|Save the current iPhone screen to use in your story.
Formato da imagem|Image format
Só a tela|Screen only
Prévia do print|Screenshot preview
Tentar novamente|Try again
Compartilhar|Share
Baixar PNG|Download PNG
Editar|Edit
Narração|Narration
Histórias|Stories
Narração interativa|Interactive storytelling
Gerenciar histórias|Manage stories
Categoria da narração|Narration category
Programe o que acontece no iPhone durante a leitura. Cada evento ocorre uma vez por sessão.|Schedule what happens on the iPhone as someone reads. Each event runs once per session.
Mensagens e notificações|Messages and notifications
Chamadas|Calls
+ Mensagem|+ Message
+ Notificação|+ Notification
+ Nova chamada|+ New call
Pular guia|Skip guide
Voltar|Back
Próximo|Next
Link de leitura|Reading link
Antes de publicar|Before you publish
Você está prestes a publicar|You’re about to publish
. Qualquer pessoa com o link poderá ler a cópia publicada.|. Anyone with the link can read the published copy.
Até 850 KB por história publicada|Up to 850 KB per published story
O limite inclui textos e todas as imagens: fotos, capas, avatares e anexos. Em uma história leve, isso pode dar cerca de|The limit includes text and all images: photos, covers, avatars, and attachments. For a short story, that may be around
6 a 12 fotos comprimidas|6 to 12 compressed photos
, mas não existe um número fixo.|, but there’s no fixed number.
Se passar do limite, reduza ou remova imagens e tente novamente. Esse limite não se aplica ao rascunho salvo no navegador.|If you reach the limit, resize or remove images and try again. This limit doesn’t apply to the draft saved in your browser.
Cancelar|Cancel
Publicar e copiar link|Publish and copy link
Painel da história|Story panel
Abrir Reader View|Open Reader View
Como usar|Quick guide
Planejamento da história|Story planner
Geral|General
Toque para abrir ou fechar|Tap to expand or collapse
Hora|Time
Data|Date
Ordem da lista|Sort order
Recentes primeiro|Newest first
Antigas primeiro|Oldest first
Mais recentes no topo (como no iPhone)|Newest at the top (like on iPhone)
Mais antigos no topo|Oldest at the top
Modo apagar|Delete mode
Permite apagar itens editáveis com um toque.|Delete editable items with a single tap.
Desativado|Off
Ativo|On
Bloquear tela|Lock screen
Deletar|Delete
Segure por 2 segundos|Hold for 2 seconds
Histórias salvas|Saved stories
Salvas automaticamente neste navegador. Use ↗ ao lado de cada história para criar um link próprio.|Stories are saved automatically in this browser. Use ↗ next to a story to create its own link.
＋ Nova|＋ New
Duplicar|Duplicate
Renomear|Rename
Exportar arquivo|Export file
Importar|Import
Copiar link|Copy link
Link da história selecionada|Selected story link
Clique em “Publicar e copiar link”|Click “Publish and copy link”
Publicar envia uma cópia da história ao Firebase Firestore. O link é público e somente para leitura; após editar, publique novamente para gerar uma nova versão. Histórias locais continuam salvas neste navegador. Não publique informações privadas.|Publishing sends a copy of the story to Firebase Firestore. The link is public and read-only. Publish again after editing to create a new version. Local stories remain in this browser. Do not publish private information.
Ações da conversa|Conversation actions
Identidades|Character identities
Vincule personagens aos perfis sociais e Apple ID.|Link characters to social profiles and Apple ID.
Gerenciar identidades|Manage identities
Aplicativos|Apps
Escolha quais aparecem no iPhone|Choose which apps appear on the iPhone
App principal no Dock|Main chat app in the Dock
Organizar tela inicial|Organize Home Screen
Senha da tela de bloqueio|Lock Screen passcode
Toque para configurar|Tap to configure
4 a 6 dígitos. Deixe vazio para desbloquear sem senha. Sem senha por padrão.|Enter 4 to 6 digits, or leave blank to unlock without a passcode. No passcode by default.
Senha|Passcode
Sem senha definida|No passcode set
Digite de 4 a 6 dígitos|Enter 4 to 6 digits
Bloquear com esta senha|Lock with this passcode
Cidade|City
Temperatura|Temperature
Condição|Condition
Clima rápido|Quick weather
Máxima|High
Mínima|Low
O widget e o app Weather usam estes mesmos dados.|The widget and the Weather app use the same information.
Tela inicial|Home Screen
Tela de bloqueio|Lock Screen
Resetar início|Reset Home Screen
Resetar bloqueio|Reset Lock Screen
Notificações|Notifications
Tela de bloqueio · prévia ao vivo|Lock Screen · live preview
Editar notificações|Edit notifications
Personagens|Characters
Eles viram contatos e grupos nas conversas. Para criar uma conversa, use o ＋ no app.|Characters become contacts and groups in conversations. To create a conversation, use ＋ in the app.
Fechar|Close
Abrir|Open
＋ Adicionar personagem|＋ Add character
Adicionar personagem|Add character
Nome e foto do personagem|Character name and photo
Programe eventos durante a leitura|Schedule events for the reader
Conversas|Conversations
Marcar como lida ou não lida|Mark as read or unread
Não lida|Unread
Lida|Read
Nenhuma conversa ainda.|No conversations yet.
＋ Criar canal|＋ Create channel
＋ Adicionar vídeo|＋ Add video
Criar canal|Create channel
Adicionar vídeo|Add video
Nome, foto e banner do canal|Channel name, photo, and banner
Título, capa e detalhes do vídeo|Video title, thumbnail, and details
Cartões fictícios para a história. Não utilize dados bancários reais.|Fictional cards for your story. Do not use real banking information.
＋ Adicionar cartão|＋ Add card
Adicionar cartão|Add card
Configure um cartão fictício|Set up a fictional card
O Internet Banking fictício agora fica em um app separado:|Fictional online banking now lives in a separate app:
App de Internet Banking fictício, chique, minimalista e com suporte a várias moedas.|A clean, fictional banking app with support for multiple currencies.
Configurar conta|Set up account
＋ Adicionar transação|＋ Add transaction
Adicionar transação|Add transaction
Titular, saldo e moeda|Account holder, balance, and currency
Adicione um movimento ao extrato|Add an entry to the statement
O que você quer criar?|What would you like to create?
Perfil|Profile
Nome, foto e biografia|Name, photo, and bio
Publicação|Post
Texto, imagem e métricas|Text, image, and metrics
Notícia|News
Categoria e destaque em Explore|Category and Explore spotlight
Notificação|Notification
Curtida em um post da história|A like on a post in your story
Conversa|Conversation
Mensagem direta fictícia|Fictional direct message
Edite posts e crie respostas na tela do próprio post.|Edit posts and write replies on the post itself.
Perfis do Instagram|Instagram profiles
Independentes dos personagens. Para postar, use o ＋ no topo do perfil.|Profiles are separate from characters. To create a post, use ＋ at the top of the profile.
Seu perfil (dono do iPhone)|Your profile (iPhone owner)
＋ Criar perfil|＋ Create profile
Criar perfil|Create profile
Remetente, assunto e mensagem|Sender, subject, and message
Edite as informações do portal fictício|Edit the fictional portal’s information
Crie ou edite as notícias do site|Create or edit the site’s news
Escolha onde o dono do iPhone está|Choose where the iPhone owner is
Marque um lugar da história|Pin a place in the story
Inclua alguém no mapa da história|Add someone to the story map
Adicione outra cidade ao relógio|Add another city to the clock
Configure horário e nome|Set the time and name
Adicione uma entrada ao histórico|Add an entry to the call history
Programe uma chamada durante a leitura|Schedule a call for the reader
Adicione um compromisso ao calendário|Add an appointment to the calendar
Adicionar dia|Add day
Inclua mais um dia na previsão|Add another day to the forecast
Adicionar data e hora|Add date and time
Remover dos favoritos|Remove from favorites
Adicionar aos favoritos|Add to favorites
Marcar como não lida|Mark as unread
Anexar link entre apps|Attach a link between apps
Nota aberta|Open note
Abra uma nota para editar a data e fixá-la.|Open a note to edit its date or pin it.
Data e hora da nota (define a seção automaticamente)|Note date and time (sets the section automatically)
Fixar nota (Pinned)|Pin note
Você também pode criar e-mails pelo botão de escrever no app.|You can also create emails with the compose button in the app.
Novo e-mail|New email
Marcar todos como lidos|Mark all as read
Todos não lidos|Mark all as unread
Favoritos e pesquisas|Favorites and searches
Sites fictícios|Fictional websites
Sistema acadêmico nos favoritos|Show Academic Portal in Favorites
Configurar sistema acadêmico|Set up Academic Portal
News Portal nos favoritos|Show News Portal in Favorites
Configurar News Portal|Set up News Portal
Nova pesquisa recente|New recent search
Adicionar pesquisa|Add search
Definir localização do dono|Set the owner’s location
Selecionar local no mapa|Choose a place on the map
Toque no mapa para marcar um endereço ou local da história.|Tap the map to mark an address or a location in the story.
Novo lugar recente|New recent place
Adicionar lugar pelo nome|Add a place by name
Adicionar pessoa|Add person
Definir minha localização|Set my location
Os horários seguem a hora definida em Geral.|Times use the clock set in General.
Novo relógio mundial|New world clock
Novo alarme|New alarm
Adicionar fotos|Add photos
Dono do iPhone|iPhone owner
Aparece no topo de Settings. Tocar no cartão do perfil dentro do app também edita.|Shown at the top of Settings. You can also edit it by tapping the profile card in the app.
Nome|Name
Foto|Photo
Bateria (%) — também muda a barra de status|Battery (%) — also updates the status bar
Dentro do app, "Edit" apaga ligações e o ⓘ edita. A bolinha vermelha do ícone conta as perdidas.|In the app, “Edit” removes calls and ⓘ edits them. The red badge shows how many calls were missed.
Registrar ligação|Log a call
Criar voicemail|Create voicemail
Crie um recado de voz com transcrição|Create a voice message with a transcript
País inicial do Maps|Maps starting country
Escolha o país que aparece ao abrir Maps|Choose the country shown when Maps opens
País ou território|Country or territory
Chamadas interativas|Interactive calls
Toque num dia no app e adicione eventos pelo ＋. Toque num evento para editar. Eventos de hoje aparecem no widget.|Tap a day and use ＋ to add events. Tap an event to edit it. Today’s events appear in the widget.
Novo evento|New event
Use os campos abaixo para montar o app de clima do iPhone. O widget também será atualizado.|Fill in the fields below to set up Weather. The widget updates too.
Previsão de 10 dias|10-day forecast
+ Adicionar dia|+ Add day
Monte sua notificação e confira como ela fica antes de adicionar.|Set up your notification and preview it before adding it.
Prévia|Preview
Adicionadas|Saved
Nova notificação|New notification
Escolha o aplicativo|Choose an app
Título|Title
Contato para o título|Contact for the title
Horário exibido|Displayed time
Mensagem|Message
Contato ou grupo (opcional)|Contact or group (optional)
＋ Adicionar à tela bloqueada|＋ Add to Lock Screen
Notificações adicionadas|Saved notifications
Prévia da tela bloqueada|Lock Screen preview
Aplicativo da notificação|Notification app
Área de notificações|Notifications area
Fechar notificações|Close notifications
Notificações anteriores|Previous notifications
Próximas notificações|Next notifications
Prévia das notificações|Notification preview
Ex.: Nome do contato|E.g. Contact name
O que vai aparecer na tela?|What will appear on the screen?
Se diferente do título|If different from the title
Nenhuma notificação adicionada.|No notifications added.
Caderno da história|Story notebook
Organize datas e personagens sem alterar o que aparece no iPhone.|Organize dates and characters without changing what appears on the iPhone.
Linha do tempo|Timeline
Data inicial|Start date
Data final|End date
Próximos dias|Next days
O que aconteceu neste dia? Escreva os eventos, horários ou ideias que quiser lembrar.|What happened on this day? Add events, times, or ideas you want to remember.
Montar linha|Build timeline
Escolha o começo e o fim da história. Você pode anotar apenas os dias importantes.|Choose when the story starts and ends. You only need to make notes for important days.
Referências deste dia|References for this day
Vincule registros já criados no iPhone, sem mudar suas datas.|Link items already on the iPhone without changing their dates.
+ Adicionar referência|+ Add reference
Fichas de personagens|Character sheets
+ Nova ficha|+ New sheet
Crie uma ficha aqui ou use um personagem que já existe na história.|Create a new sheet or use an existing character.
Trocar foto|Change photo
Remover foto|Remove photo
Aniversário|Birthday
Data importante (opcional)|Important date (optional)
Ex.: início do curso ou do trabalho.|E.g. first day of school or work.
Trabalho ou curso|Work or studies
Outras informações|Other information
Idade, relações, detalhes importantes…|Age, relationships, important details…
Próxima ficha|Next sheet
Excluir ficha|Delete sheet
Conexões no iPhone|iPhone connections
Salvo neste navegador e incluído no backup JSON. Não aparece no modo leitor nem no link publicado.|Saved in this browser and included in JSON backups. It doesn’t appear in Reader View or in published stories.
Conteúdo da história|Story content
Escolher registro|Choose an item
Tipo de conteúdo|Content type
Pesquisar|Search
Nome, título ou app|Name, title, or app
Contatos conectados|Connected contacts
Conexões|Connections
Nova história|New story
Renomear história|Rename story
História|Story
Preferências|Preferences
Link copiado.|Link copied.
Publicar história|Publish story
Publicando no Firebase…|Publishing to Firebase…
História publicada! Link copiado.|Story published! Link copied.
História publicada! Copie o endereço no campo acima.|Story published! Copy the address above.
Excluir história|Delete story
Excluir esta história?|Delete this story?
Mantenha ao menos uma história.|Keep at least one story.
Apagar tudo desta história e recomeçar do zero?|Delete this story’s contents and start over?
Crie um link de leitura primeiro.|Create a reading link first.
Selecione e copie o endereço exibido acima.|Select and copy the address shown above.
Prévia ao vivo|Live preview
PRÉVIA AO VIVO|LIVE PREVIEW
Salvar|Save
Adicionar|Add
Excluir|Delete
Selecionar foto|Select photo
Escolher foto|Choose photo
Escolher arquivo|Choose file
Recortar imagem|Crop image
Aplicar|Apply
Girar|Rotate
Centralizar|Center
Nenhum evento programado.|No events scheduled.
Nenhuma chamada interativa ainda.|No interactive calls yet.
Mensagem programada|Scheduled message
Notificação dinâmica|Scheduled notification
Aplicativo de destino|Destination app
Remetente|Sender
Primeiro participante|First participant
Selecione|Select
Texto|Text
Quando acontece|When it happens
Após desbloquear|After unlocking
Ao abrir aplicativo|When an app opens
Ao abrir conversa|When a conversation opens
Após visualizar mensagem|After a message is viewed
Aplicativo gatilho|Trigger app
Conversa gatilho|Trigger conversation
Mensagem gatilho|Trigger message
Atraso em segundos|Delay in seconds
Salvar evento|Save event
Configurar chamada|Set up call
Personagem|Character
Nome personalizado|Custom name
Nome de quem liga|Caller’s name
Nome do contato|Contact name
Quando tocar|When it rings
Após visualizar uma mensagem|After viewing a message
Ao abrir uma conversa|When a conversation opens
Ao abrir um aplicativo|When an app opens
Após desbloquear o iPhone|After unlocking the iPhone
Aplicativo|App
Selecionar conversa|Select a conversation
Selecionar mensagem|Select a message
A chamada começa quando a mensagem estiver visível na conversa, depois do atraso escolhido.|The call begins after the selected delay once the message is visible in the conversation.
Atraso (segundos)|Delay (seconds)
Roteiro da ligação|Call script
Chamada passada|Past call
As legendas aparecem automaticamente. O leitor também pode avançar manualmente.|Captions appear automatically. The reader can also advance them manually.
Quem fala|Speaker
Quem liga|Caller
Duração em segundos|Duration in seconds
Salvar chamada|Save call
+ Adicionar fala|+ Add line
Buscar app|Find an app
Limpar busca|Clear search
Mover apps filtrados|Move filtered apps
Modo rápido|Quick mode
Escolha um destino e toque nos apps abaixo.|Choose a destination and tap the apps below.
Escolha a página ou pasta de cada aplicativo. O Dock permanece fixo.|Choose a page or folder for each app. The Dock stays in place.
+ Página|+ Page
+ Pasta|+ Folder
Nenhum app encontrado.|No apps found.
Remover última página|Remove last page
Novo destaque|New highlight
Nome do destaque|Highlight title
Foto do destaque|Highlight photo
Música do perfil|Profile music
Nome da música|Song title
Artista|Artist
Passos do guia|Guide steps
Fechar planejamento|Close planner
Dias anteriores|Previous days
Dias da linha do tempo|Timeline days
Ficha anterior|Previous sheet
Selecionar ficha|Select a sheet
Ex.: 24/11|E.g. Nov 24
Ex.: estudante de arquitetura|E.g. architecture student
Aplicativo e conteúdo|App and content
Nome ou título|Name or title
Tipos de conteúdo|Content types
Vincular conteúdo|Link item
Monte a biblioteca musical fictícia do personagem. A reprodução é simulada, sem áudio real.|Build your character’s fictional music library. Playback is simulated and does not use real audio.
Adicionar música|Add song
Título, artista, capa, duração e letra|Title, artist, artwork, duration, and lyrics
Criar álbum|Create album
Capa, artista e faixas|Artwork, artist, and tracks
Criar playlist|Create playlist
Organize músicas da biblioteca|Organize songs in the library
Criar estação de rádio|Create radio station
Crie uma estação fictícia|Create a fictional station
Músicas|Songs
Álbuns|Albums
Estações|Stations
Artista / descrição|Artist / description
Capa (quadrada)|Artwork (square)
Letra original ou autorizada (opcional)|Original or authorized lyrics (optional)
Músicas da coleção|Songs in this collection
Personagens existentes|Existing characters
Figurantes temporários (separados por vírgula)|Temporary characters (comma-separated)
Fotos dos figurantes|Temporary character photos
Nome do grupo|Group name
Configurar portal|Set up portal
Nome do jornal|Newspaper name
Subtítulo|Subtitle
Subtítulo (opcional)|Subtitle (optional)
Notícia fictícia|Fictional news article
Manchete|Headline
Categoria|Category
Data e hora|Date and time
Autor|Author
Resumo|Summary
Texto da notícia|Article text
Imagem (opcional)|Image (optional)
Conta fictícia|Fictional account
Nome do banco|Bank name
Titular|Account holder
Moeda|Currency
Saldo inicial (antes das transações)|Opening balance (before transactions)
Transação fictícia|Fictional transaction
Descrição / estabelecimento|Description / merchant
Valor (negativo = saída, positivo = entrada)|Amount (negative for outgoing, positive for incoming)
Observação|Note
Observação (opcional)|Note (optional)
Bank · Conta|Bank · Account
Nova transação Bank|New bank transaction
Editar transação Bank|Edit bank transaction
Nome do banco / conta|Bank or account name
Subtítulo da conta|Account subtitle
Moeda da conta|Account currency
Sort code / agência|Sort code / branch
Número da conta|Account number
Saldo disponível|Available balance
Estabelecimento|Merchant
Quando aparece (Today, Yesterday...)|Displayed date (Today, Yesterday…)
Nome do local|Place name
Nome do local (opcional)|Place name (optional)
Descrição (opcional)|Description (optional)
Enviar imagem|Send image
Visualização|Viewing mode
Visualização única|View once
Nenhum|None
Não|No
Sim|Yes
Perfil marcado|Tagged profile
Republicado por|Reposted by
Informações do grupo|Group info
Editar contato|Edit contact
Telefone|Phone
E-mail|Email
Novo personagem|New character
Editar personagem|Edit character
Foto (opcional)|Photo (optional)
Nova foto (opcional)|New photo (optional)
Novo perfil do Instagram|New Instagram profile
Bio (várias linhas)|Bio (multiple lines)
Link na bio|Bio link
Seguidores|Followers
Seguindo|Following
Foto de perfil|Profile photo
Story (opcional)|Story (optional)
Nome do personagem|Character name
Adicionar cartão fictício|Add fictional card
Editar cartão fictício|Edit fictional card
Excluir este cartão fictício?|Delete this fictional card?
Bandeira|Card network
Categoria / visual|Type / appearance
Nome do banco (fictício ou real)|Bank name (fictional or real)
Últimos 4 dígitos fictícios|Last 4 fictional digits
Canal do YouTube|YouTube channel
Nome do canal|Channel name
Inscritos (ex.: 120K)|Subscribers (e.g. 120K)
Descrição|Description
Vídeo fictício|Fictional video
Canal|Channel
Visualizações (ex.: 1.2M)|Views (e.g. 1.2M)
Curtidas (ex.: 25K)|Likes (e.g. 25K)
Publicado (ex.: 2 days ago)|Published (e.g. 2 days ago)
Duração (ex.: 12:45)|Duration (e.g. 12:45)
Comentário fictício|Fictional comment
Comentário|Comment
Curtidas|Likes
Perfil do Twitter|Twitter profile
Username (sem @)|Username (without @)
Localização (opcional)|Location (optional)
Site (opcional)|Website (optional)
Entrou em (ex.: May 2026)|Joined (e.g. May 2026)
Seguido pelo dono do iPhone|Followed by the iPhone owner
Proteger publicações (cadeado)|Protect posts (lock)
Mostrar selo de verificação|Show verification badge
Capa|Cover
Horário|Time
Data (opcional)|Date (optional)
Visualizações|Views
Imagem|Image
Resposta|Reply
Confirmar localização|Confirm location
Pessoa no Find My|Person in Find My
Local|Place
Última atualização|Last updated
Adicionar favorito|Add favorite
Contato|Contact
Remetente personalizado|Custom sender
Nome ou número (se não usar um contato)|Name or number (if not using a contact)
Transcrição da mensagem|Message transcript
Pôster (opcional, usa a foto do contato se vazio)|Poster (optional; defaults to the contact photo)
Mostrar cadeado no perfil|Show a lock on the profile
Música do perfil (opcional)|Profile music (optional)
Artista (opcional)|Artist (optional)
Link do Threads (opcional)|Threads link (optional)
Notícia do Twitter|Twitter news article
Horário (ex.: 3h)|Time (e.g. 3h)
Volume (ex.: 1.1K posts)|Volume (e.g. 1.1K posts)
Destaque em Explore|Feature in Explore
Notificação de curtida|Like notification
Quem curtiu|Who liked it
Horário (ex.: 2h)|Time (e.g. 2h)
Horário (ex.: 41m)|Time (e.g. 41m)
Quem enviou?|Who sent it?
Mensagem do Twitter|Twitter message
Nova conversa do Twitter|New Twitter conversation
Enviar próxima mensagem como|Send next message as
Ferramentas da conversa|Conversation tools
Abra uma conversa para editar suas ações.|Open a conversation to edit its actions.
Nenhum personagem ainda.|No characters yet.
Nenhum perfil ainda.|No profiles yet.
Editar clima|Edit weather
Visualização do formulário|Form view
Tirar print|Take screenshot
Salve a tela atual do iPhone para usar na sua história.|Save the current iPhone screen to use in your story.
Formato da imagem|Image format
Só a tela|Screen only
Prévia do print|Screenshot preview
Tentar novamente|Try again
Compartilhar|Share
Baixar PNG|Download PNG
Não lido|Unread
Assunto|Subject
O texto do e-mail aparece aqui.|The email body appears here.
Foto da publicação|Post photo
Legenda da publicação|Post caption
Nome do perfil|Profile name
Bio do perfil|Profile bio
Texto da publicação|Post text
Nova conversa|New chat
Data e hora da conversa|Conversation date and time
Foto do story|Story photo
Título do vídeo|Video title
Título do evento|Event title
Pessoa|Person
Local não definido|Location not set
Local da história|Story location
Pesquisar no Safari|Search Safari
Resumo da notícia|Article summary
Transação|Transaction
Adicionar referência|Add reference
Selecione um dia para escrever.|Select a day to write.
Atualizar linha|Update timeline
Personagem da história · ficha de planejamento|Story character · planning sheet
Ficha de planejamento|Planning sheet
A data final precisa ser igual ou posterior à data inicial.|The end date must be on or after the start date.
Arquivo inválido|Invalid file
Esta história é grande demais para o plano atual do Firestore. Remova ou reduza algumas fotos ou áudios.|This story is too large for the current Firestore plan. Remove or reduce some photos or audio clips.
Excluir este item?|Delete this item?
Excluir esta chamada?|Delete this call?
Excluir notícia?|Delete this article?
Excluir transação?|Delete this transaction?
Escreva um texto ou adicione uma imagem.|Enter some text or add an image.
Escolha um personagem ou informe um nome.|Choose a character or enter a name.
Selecione uma conversa.|Select a conversation.
Selecione uma mensagem.|Select a message.
Adicione pelo menos uma fala.|Add at least one line.
Preencha o texto e o título quando necessário.|Enter the text and, if required, a title.
Selecione a conversa de destino.|Select the destination conversation.
Selecione a conversa gatilho.|Select the trigger conversation.
Selecione a mensagem gatilho.|Select the trigger message.
Remover a última página? Os aplicativos e pastas irão para a página anterior.|Remove the last page? Apps and folders will move to the previous page.
Excluir pasta? Os aplicativos voltarão para a página da pasta.|Delete this folder? Its apps will move back to the folder’s page.
Crie um acontecimento em vários aplicativos e iPhones.|Create an event across multiple apps and iPhones.
Criar acontecimento|Create event
Histórico de acontecimentos|Event history
Versões e recuperação|Versions and recovery
Exportar personagens|Export characters
Importar personagens|Import characters
Central de personagens|Character directory
Organize contatos, perfis e relacionamentos de todos os iPhones.|Organize contacts, profiles and relationships across all iPhones.
Abrir central de personagens|Open character directory
Gerenciar perfis do iPhone atual|Manage current iPhone profiles
Crie perfis e histórias profissionais fictícias. Abra o perfil para adicionar experiências, formação, habilidades e certificados.|Create fictional professional profiles and stories. Open a profile to add experience, education, skills and certificates.
Criar publicação|Create post
Criar vaga|Create job listing
Criar notificação|Create notification
Criar mensagem|Create message
Visual diário, agenda por hora, visual mensal e detalhes do evento. Use o ＋ no app ou este atalho para criar compromissos.|Day view, hourly schedule, month view and event details. Use ＋ in the app or this shortcut to create appointments.
Defina os dias da história. Ative a linha do tempo para editar o iPhone por dia; anotações e fichas continuam privadas.|Set story days. Enable the timeline to edit the iPhone by day; notes and character sheets stay private.
Escolha o começo e o fim da história. A linha do tempo preserva o histórico e aplica mudanças a partir do dia editado.|Choose the beginning and end of the story. The timeline preserves history and applies changes from the edited day onward.
Título público do dia (opcional)|Public day title (optional)
As anotações, fichas e referências são privadas. Apenas os dias e o conteúdo do iPhone aparecem no modo leitor.|Notes, character sheets and references are private. Only days and iPhone content appear in Reader View.
Informe título, data, horários válidos e pelo menos um aplicativo.|Enter a title, date, valid times and at least one app.
Informe o local para Maps.|Enter a location for Maps.
Informe um valor válido na moeda da conta.|Enter a valid amount in the account currency.
Informe a origem e o destino do voo.|Enter the flight origin and destination.
Limite de 200 transações Bank.|Bank limit: 200 transactions.
Selecione pelo menos um iPhone válido.|Select at least one valid iPhone.
Selecionar|Select
Crie um link de leitura primeiro.|Create a reading link first.
Link copiado.|Link copied.
Selecione e copie o endereço exibido acima.|Select and copy the address shown above.
`);
  SiteLanguage.editorText = value => copy.get(value) ?? value;
  // Authored text and option labels (names, records, etc.) stay untouched.
  const ignored = [
    '#nl .notif-existing', '#stl .cr > span', '#stl .collection-name', '#lock-preview-notices',
    '#mqa .conv-current b', '#cl .cr > span', '#cul .cr:not(.empty) > span', '#pl2 .cr > span',
    '#story-publish-name', '.cr-record [data-story-text]', '.cr-directory [data-story-text]', '#story-picker-selection', '#story-contact-title', '#planner-person-name',
    '.planner-day-preview', '.fp-device', 'input', 'textarea', '[contenteditable]',
    '.story-connected-identity', '.story-ref-row', '.story-picker-item', '[data-story-text]'
  ].join(',');
  const fixedOptions = [
    '#pord', '#f_followed', '#f_protected', '#f_verified', '#f_private', '#f_feature', '#f_mode', '#f_unread', '#f_out',
    '#f_igTagged option[value=""]', '#f_igRepost option[value=""]', '#f_person option[value=""]', '#f_personId option[value=""]',
    '#nar-form select[onchange^="narDraft.trigger="]', '#sc-editor select[onchange^="scDraft.trigger="]',
    '#sc-editor select[aria-label="Quem fala"]', '#sc-editor select[aria-label="Speaker"]',
    '#narration option[value=""]', '#narration option[value="-1"]'
  ].join(',');
  const canTranslate = (element, node) => Boolean(element && element.closest('.pc,.story-drawer,dialog,#pm,#md,#editor-panel-nav,#editor-panel-content,.mobile-editor-nav,.temporal-wrap') &&
    !element.closest('script,style,svg,.editor-select-trigger,.editor-select-list,#sc-speed-sample') &&
    !(node && element.closest(ignored)) &&
    !(element.matches('option') && !element.closest(fixedOptions) && !(element.value==='' && copy.has(element.textContent.trim()))));
  const areas = [document.body];
  const scan = node => translate(node, copy, canTranslate);
  areas.forEach(scan);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (!record.target.isConnected) continue;
      if (record.type === 'attributes') translate(record.target, copy, canTranslate, false);
      else if (record.type === 'characterData') scan(record.target);
      else for (const node of record.addedNodes) {
        if (node.isConnected) scan(node);
      }
    }
  });
  for (const area of areas) observer.observe(area, {childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['title','aria-label','placeholder','alt','data-title','data-copy']});
})();
