/* Wayback to Deci — language picker.
   English is the text written in the HTML; other languages come from I18N below. */
(function () {
    var FORM = '<a href="https://forms.gle/pPYbdjCQ6P5Wa6CH9" target="_blank" rel="noopener">Google Form</a>';
    var REQUIEM = '<a href="https://discord.gg/eGAmnQsYCA" target="_blank" rel="noopener">Requiem - Decimation | v2.5</a>';

    var LANGS = [
        ['en', 'English'], ['it', 'Italiano'], ['fr', 'Français'], ['ru', 'Русский'],
        ['pt', 'Português (Brasil)'], ['de', 'Deutsch'], ['es', 'Español'],
        ['zh', '中文'], ['ja', '日本語'], ['ar', 'العربية']
    ];

    var GUILD = 'https://discord.com/channels/1540712073472905288/';
    function channel(id) { return '<a class="mention" href="' + GUILD + id + '" target="_blank" rel="noopener"># Discord</a>'; }
    var SUBS = {
        '{form}': FORM,
        '{requiem}': REQUIEM,
        '{everyone}': '<span class="mention">@everyone</span>',
        '{bugs}': channel('1541740146129502259'),
        '{sugg}': channel('1540806582357594166'),
        '{ask}': channel('1540712074072825908'),
        '{a}': '<a href="' + GUILD + '1558806224173015091/1558809137499086859" target="_blank" rel="noopener">',
        '{/a}': '</a>'
    };

    function v3(a, b, c) { return '<rect width="8" height="16" fill="' + a + '"/><rect x="8" width="8" height="16" fill="' + b + '"/><rect x="16" width="8" height="16" fill="' + c + '"/>'; }
    function h3(a, b, c) { return '<rect width="24" height="5.34" fill="' + a + '"/><rect y="5.33" width="24" height="5.34" fill="' + b + '"/><rect y="10.66" width="24" height="5.34" fill="' + c + '"/>'; }
    var stripes = '';
    for (var s = 0; s < 7; s++) stripes += '<rect x="12" y="' + (s * 16 / 7).toFixed(2) + '" width="12" height="' + (16 / 7 + 0.05).toFixed(2) + '" fill="' + (s % 2 ? '#fff' : '#B22234') + '"/>';
    var FLAGS = {
        /* left half England, right half USA */
        en: '<rect width="12" height="16" fill="#fff"/><rect x="4.7" width="2.6" height="16" fill="#CE1124"/><rect y="6.7" width="12" height="2.6" fill="#CE1124"/>' +
            stripes + '<rect x="12" width="6.2" height="6.9" fill="#3C3B6E"/>' +
            '<g fill="#fff"><circle cx="13.6" cy="1.6" r=".5"/><circle cx="15.1" cy="1.6" r=".5"/><circle cx="16.6" cy="1.6" r=".5"/><circle cx="14.35" cy="3.4" r=".5"/><circle cx="15.85" cy="3.4" r=".5"/><circle cx="13.6" cy="5.2" r=".5"/><circle cx="15.1" cy="5.2" r=".5"/><circle cx="16.6" cy="5.2" r=".5"/></g>',
        fr: v3('#0055A4', '#fff', '#EF4135'),
        it: v3('#009246', '#fff', '#CE2B37'),
        de: h3('#000', '#DD0000', '#FFCE00'),
        /* left half Portugal, right half Brazil */
        pt: '<rect width="4.8" height="16" fill="#046A38"/><rect x="4.8" width="7.2" height="16" fill="#DA291C"/><circle cx="4.8" cy="8" r="2.3" fill="#FFE900"/><circle cx="4.8" cy="8" r="1.2" fill="#DA291C"/><circle cx="4.8" cy="8" r=".6" fill="#fff"/>' +
            '<rect x="12" width="12" height="16" fill="#009739"/><path d="M18 2.6 23 8l-5 5.4L13 8z" fill="#FEDD00"/><circle cx="18" cy="8" r="2.5" fill="#012169"/><path d="M15.6 7.5c1.7-.5 3.4-.1 4.8 1" stroke="#fff" stroke-width=".55" fill="none"/>',
        ru: h3('#fff', '#0039A6', '#D52B1E'),
        es: '<rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/>',
        ar: '<rect width="24" height="16" fill="#007A3D"/><text x="12" y="12.4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff" font-family="Geeza Pro, Noto Sans Arabic, Arial, sans-serif">ع</text>',
        ja: '<rect width="24" height="16" fill="#fff"/><circle cx="12" cy="8" r="4.8" fill="#BC002D"/>',
        zh: '<rect width="24" height="16" fill="#DE2910"/><path d="M5.5 2.2l.95 2.9h3.05L7.03 6.9l.95 2.9L5.5 8l-2.48 1.8.95-2.9L1.5 5.1h3.05z" fill="#FFDE00"/><g fill="#FFDE00"><circle cx="10.6" cy="1.9" r=".75"/><circle cx="12.4" cy="3.9" r=".75"/><circle cx="12.4" cy="6.6" r=".75"/><circle cx="10.6" cy="8.6" r=".75"/></g>'
    };
    function flag(code) { return '<svg class="flag" viewBox="0 0 24 16" aria-hidden="true">' + FLAGS[code] + '</svg>'; }

    var I18N = {
 "it": {
  "nav_about": "Chi siamo",
  "nav_community": "Community e Server List",
  "nav_building": "Entra nel Building Team",
  "nav_news": "Ultime news e aggiornamenti",
  "home": "Home",
  "prev": "Precedente",
  "next": "Successiva",
  "lang": "Lingua",
  "badge": "Coming Soon",
  "tagline": "Ricreiamo l'autentica esperienza classica di Decimation su Minecraft, con la mappa originale di Bukovka.",
  "cta": "Entra nel Discord ufficiale",
  "about_p1": "Wayback to Deci è un server gestito dalla community, nato per ricreare l'autentica esperienza classica di Decimation. Dopo la chiusura dei server ufficiali di Decimation, molti progetti hanno provato a emergere e a diventare i nuovi server giocabili, ma sono finiti tutti in poco tempo e nessuno ha saputo ritrovare le vecchie vibes. Da giocatori veterani che quei server li hanno vissuti in prima persona, abbiamo deciso di riportare in vita il gameplay e l'atmosfera che manca a tutti noi.",
  "about_label": "A cosa stiamo lavorando ora:",
  "about_p2": "Ricostruzione di Bukovka: stiamo ricostruendo con cura la mappa ufficiale di Bukovka partendo da video e foto, per garantire la massima fedeltà. Il progetto è ancora in sviluppo, quindi il server non è ancora pubblico. Entra nel nostro server Discord per restare aggiornato!",
  "disc_label": "Disclaimer:",
  "disc": "Questo è un progetto indipendente della community e non è affiliato a BoehMod, Mojang o Microsoft. Usiamo la mod Decimation solo per il server.",
  "owner": "Discord dell'owner:",
  "community_intro": "Puoi trovare e votare Wayback to Deci sulle varie piattaforme e server list qui sotto:",
  "req_label": "Requisiti per entrare nel building team:",
  "req": [
   "È gradito che tu sia bravo a costruire.",
   "Devi saper ricostruire con precisione da video, screenshot ecc., perché stiamo ricostruendo la mappa nel modo più preciso possibile (e fidati, non è facile).",
   "Devi avere Minecraft Premium (Java).",
   "Devi essere affidabile.",
   "È molto gradito che tu abbia giocato parecchio sui server ufficiali.",
   "Probabilmente non accetteremo chi è del tutto nuovo a Decimation; se però sei davvero forte nei requisiti precedenti, potresti essere accettato lo stesso."
  ],
  "contact": "Se ti interessa, contattami in DM oppure tramite {form}.",
  "page_community": "Social media, Community e Server List",
  "social_label": "Social media",
  "nav_status": "Status",
  "st_wip": "Work in Progress",
  "st_ready": "Pronte",
  "st_todo": "Non ancora iniziate",
  "st_todo_note": "(include modifiche minori o minime, modifiche massicce e costruzioni da zero)",
  "st_map": "Mappa: Builds/Zones/Turfs",
  "st_updated": "Ultimo aggiornamento",
  "nav_map": "Mappa di Bukovka (Beta)",
  "mp_search": "Cerca un luogo",
  "mp_sat": "Satellite",
  "mp_map": "Mappa",
  "mp_none": "Non nella lista dello Status",
  "mp_unplaced": "Non ancora segnata sulla mappa",
  "mp_empty": "Nessun luogo trovato",
  "mp_metro": "Accesso alla metro",
  "mp_tunnel": "Accesso a un tunnel sotterraneo",
  "mp_radio": "Zona radioattiva",
  "mp_link": "Copia il link",
  "mp_copied": "Link copiato",
  "mp_dir": "Indicazioni",
  "mp_from": "Punto di partenza",
  "mp_to": "Destinazione",
  "mp_tip": "Cerca, oppure tocca un punto sulla mappa",
  "mp_beta": "La mappa è ancora imprecisa: luoghi, confini e strade sono approssimativi.",
  "mp_point": "Punto sulla mappa",
  "mp_off": "Prosegui fuori strada",
  "mp_water": "Attraversa l'acqua",
  "mp_go": "Parti",
  "mp_left": "Gira a sinistra",
  "mp_right": "Gira a destra",
  "mp_by": "Passando per",
  "mp_stop": "Tappa",
  "mp_add": "Aggiungi tappa",
  "mp_rev": "Inverti",
  "mp_order": "Ordine migliore",
  "mp_best": "Percorso migliore",
  "mp_longer": "#% più lungo",
  "mp_shorter": "#% più corto",
  "mp_same": "Stessa lunghezza",
  "mp_via": "via #",
  "mp_join": "Prendi la strada",
  "mp_near": "vicino a #"
 },
 "fr": {
  "nav_about": "À propos",
  "nav_community": "Communauté et listes de serveurs",
  "nav_building": "Rejoindre la Building Team",
  "nav_news": "Dernières news et mises à jour",
  "home": "Accueil",
  "prev": "Précédent",
  "next": "Suivant",
  "lang": "Langue",
  "badge": "Bientôt disponible",
  "tagline": "Nous recréons l'expérience authentique et classique de Decimation sur Minecraft, avec la map originale de Bukovka.",
  "cta": "Rejoindre le Discord officiel",
  "about_p1": "Wayback to Deci est un serveur communautaire qui a pour but de recréer l'expérience authentique et classique de Decimation. Après la fermeture des serveurs officiels de Decimation, de nombreux projets ont tenté d'émerger et de devenir les nouveaux serveurs jouables, mais tous se sont arrêtés très vite et aucun n'a retrouvé les vibes d'autrefois. En tant que joueurs vétérans ayant connu ces serveurs de l'intérieur, nous avons décidé de faire revivre le gameplay et l'ambiance qui nous manquent à tous.",
  "about_label": "Ce sur quoi nous travaillons en ce moment :",
  "about_p2": "Reconstruction de Bukovka : nous reconstruisons avec soin la map officielle de Bukovka à partir de vidéos et de photos, pour une fidélité totale. Le projet étant encore en développement, le serveur n'est pas encore public. Rejoins notre serveur Discord pour suivre les nouveautés !",
  "disc_label": "Avertissement :",
  "disc": "Ceci est un projet communautaire indépendant, sans aucune affiliation avec BoehMod, Mojang ou Microsoft. Nous utilisons le mod Decimation uniquement pour le serveur.",
  "owner": "Discord de l'owner :",
  "community_intro": "Tu peux retrouver Wayback to Deci et voter pour lui sur les plateformes et listes de serveurs ci-dessous :",
  "req_label": "Conditions pour rejoindre la building team :",
  "req": [
   "C'est un plus si tu es doué en construction.",
   "Tu dois savoir reconstruire avec précision à partir de vidéos, de screenshots, etc., car nous reconstruisons la map de la façon la plus précise possible (et crois-moi, ce n'est pas facile).",
   "Tu dois avoir Minecraft Premium (Java).",
   "Tu dois être fiable.",
   "C'est un vrai plus si tu as beaucoup joué sur les serveurs officiels.",
   "Nous n'accepterons probablement pas les personnes qui découvrent totalement Decimation ; cependant, si tu es vraiment bon sur les points précédents, tu pourras quand même être accepté."
  ],
  "contact": "Si ça t'intéresse, contacte-moi en DM ou via {form}.",
  "page_community": "Réseaux sociaux, communauté et listes de serveurs",
  "social_label": "Réseaux sociaux",
  "nav_status": "Statut",
  "st_wip": "En cours",
  "st_ready": "Prêt",
  "st_todo": "Pas encore commencé",
  "st_todo_note": "(comprend les changements mineurs ou très légers, les changements massifs et les constructions à partir de zéro)",
  "st_map": "Map : Builds/Zones/Turfs",
  "st_updated": "Dernière mise à jour",
  "nav_map": "Carte de Bukovka (Beta)",
  "mp_search": "Rechercher un lieu",
  "mp_sat": "Satellite",
  "mp_map": "Plan",
  "mp_none": "Absent de la liste du Statut",
  "mp_unplaced": "Pas encore placé sur la carte",
  "mp_empty": "Aucun lieu trouvé",
  "mp_metro": "Accès au métro",
  "mp_tunnel": "Accès à un tunnel souterrain",
  "mp_radio": "Zone radioactive",
  "mp_link": "Copier le lien",
  "mp_copied": "Lien copié",
  "mp_dir": "Itinéraire",
  "mp_from": "Point de départ",
  "mp_to": "Destination",
  "mp_tip": "Cherchez ou touchez un point sur la carte",
  "mp_beta": "La carte est encore imprécise : lieux, limites et routes sont approximatifs.",
  "mp_point": "Point sur la carte",
  "mp_off": "Continuez hors route",
  "mp_water": "Traversez l'eau",
  "mp_go": "Départ",
  "mp_left": "Tournez à gauche",
  "mp_right": "Tournez à droite",
  "mp_by": "En passant par",
  "mp_stop": "Étape",
  "mp_add": "Ajouter une étape",
  "mp_rev": "Inverser",
  "mp_order": "Meilleur ordre",
  "mp_best": "Meilleur itinéraire",
  "mp_longer": "#% plus long",
  "mp_shorter": "#% plus court",
  "mp_same": "Même longueur",
  "mp_via": "via #",
  "mp_join": "Prenez la route",
  "mp_near": "près de #"
 },
 "de": {
  "nav_about": "Über uns",
  "nav_community": "Community & Serverlisten",
  "nav_building": "Dem Building Team beitreten",
  "nav_news": "News & Updates",
  "home": "Start",
  "prev": "Zurück",
  "next": "Weiter",
  "lang": "Sprache",
  "badge": "Coming Soon",
  "tagline": "Wir bringen das authentische, klassische Decimation-Erlebnis in Minecraft zurück – mit der originalen Bukovka-Map.",
  "cta": "Zum offiziellen Discord",
  "about_p1": "Wayback to Deci ist ein von der Community getragener Server, der das authentische, klassische Decimation-Erlebnis wieder aufleben lässt. Nachdem die offiziellen Decimation-Server abgeschaltet wurden, haben viele Projekte versucht, die neuen spielbaren Server zu werden – doch alle waren nach kurzer Zeit wieder vorbei, und keines hat die alten Vibes eingefangen. Als Veteranen, die diese Server selbst erlebt haben, haben wir beschlossen, das Gameplay und die Atmosphäre zurückzubringen, die wir alle vermissen.",
  "about_label": "Woran wir gerade arbeiten:",
  "about_p2": "Wiederaufbau von Bukovka: Wir bauen die offizielle Bukovka-Map sorgfältig anhand von Videos und Fotos nach, damit sie absolut originalgetreu wird. Da sich das Projekt noch in Entwicklung befindet, ist der Server noch nicht öffentlich. Komm auf unseren Discord-Server, um auf dem Laufenden zu bleiben!",
  "disc_label": "Disclaimer:",
  "disc": "Dies ist ein unabhängiges Community-Projekt und steht in keiner Verbindung zu BoehMod, Mojang oder Microsoft. Wir nutzen die Decimation-Mod ausschließlich für den Server.",
  "owner": "Discord des Owners:",
  "community_intro": "Auf den folgenden Plattformen und Serverlisten kannst du Wayback to Deci finden und dafür voten:",
  "req_label": "Voraussetzungen für das Building Team:",
  "req": [
   "Schön, wenn du gut bauen kannst.",
   "Du musst präzise nach Videos, Screenshots usw. nachbauen können, denn wir bauen die Map so genau wie möglich nach (und glaub mir, das ist nicht einfach).",
   "Du brauchst Minecraft Premium (Java).",
   "Du musst zuverlässig sein.",
   "Ein großes Plus, wenn du viel auf den offiziellen Servern gespielt hast.",
   "Leute, die Decimation überhaupt nicht kennen, nehmen wir wahrscheinlich nicht auf; wenn du die übrigen Voraussetzungen aber richtig gut erfüllst, kannst du trotzdem angenommen werden."
  ],
  "contact": "Bei Interesse schreib mir per DM oder über das {form}.",
  "page_community": "Social Media, Community & Serverlisten",
  "social_label": "Social Media",
  "nav_status": "Status",
  "st_wip": "In Arbeit",
  "st_ready": "Fertig",
  "st_todo": "Noch nicht begonnen",
  "st_todo_note": "(umfasst kleine bis minimale Änderungen, massive Änderungen und komplette Neubauten)",
  "st_map": "Map: Builds/Zones/Turfs",
  "st_updated": "Letztes Update",
  "nav_map": "Bukovka-Map (Beta)",
  "mp_search": "Ort suchen",
  "mp_sat": "Satellit",
  "mp_map": "Karte",
  "mp_none": "Nicht in der Status-Liste",
  "mp_unplaced": "Noch nicht auf der Karte",
  "mp_empty": "Kein Ort gefunden",
  "mp_metro": "Metro-Zugang",
  "mp_tunnel": "Zugang zum unterirdischen Tunnel",
  "mp_radio": "Radioaktive Zone",
  "mp_link": "Link kopieren",
  "mp_copied": "Link kopiert",
  "mp_dir": "Route",
  "mp_from": "Startpunkt",
  "mp_to": "Ziel",
  "mp_tip": "Suchen oder einen Punkt auf der Karte antippen",
  "mp_beta": "Die Karte ist noch ungenau: Orte, Grenzen und Straßen sind nur ungefähr.",
  "mp_point": "Punkt auf der Karte",
  "mp_off": "Weiter querfeldein",
  "mp_water": "Das Wasser überqueren",
  "mp_go": "Start",
  "mp_left": "Links abbiegen",
  "mp_right": "Rechts abbiegen",
  "mp_by": "Vorbei an",
  "mp_stop": "Zwischenstopp",
  "mp_add": "Stopp hinzufügen",
  "mp_rev": "Umkehren",
  "mp_order": "Beste Reihenfolge",
  "mp_best": "Beste Route",
  "mp_longer": "#% länger",
  "mp_shorter": "#% kürzer",
  "mp_same": "Gleiche Länge",
  "mp_via": "über #",
  "mp_join": "Auf die Straße",
  "mp_near": "bei #"
 },
 "pt": {
  "nav_about": "Sobre nós",
  "nav_community": "Comunidade e listas de servidores",
  "nav_building": "Entrar no Building Team",
  "nav_news": "Últimas notícias e atualizações",
  "home": "Início",
  "prev": "Anterior",
  "next": "Próxima",
  "lang": "Idioma",
  "badge": "Em breve",
  "tagline": "Recriando a experiência autêntica e clássica do Decimation no Minecraft, com o mapa original de Bukovka.",
  "cta": "Entrar no Discord oficial",
  "about_p1": "Wayback to Deci é um servidor feito pela comunidade, dedicado a recriar a experiência autêntica e clássica do Decimation. Depois que os servidores oficiais do Decimation foram encerrados, muitos projetos tentaram surgir e se tornar os novos servidores jogáveis, mas todos acabaram em pouco tempo e nenhum conseguiu captar as vibes de antigamente. Como jogadores veteranos que viveram aqueles servidores de perto, decidimos trazer de volta o gameplay e a atmosfera de que todos nós sentimos falta.",
  "about_label": "No que estamos trabalhando agora:",
  "about_p2": "Reconstrução de Bukovka: estamos reconstruindo com todo o cuidado o mapa oficial de Bukovka a partir de vídeos e fotos, para garantir precisão total. Como o projeto ainda está em desenvolvimento, o servidor ainda não é público. Entre no nosso servidor do Discord para ficar por dentro das novidades!",
  "disc_label": "Aviso:",
  "disc": "Este é um projeto independente da comunidade e não tem afiliação com a BoehMod, a Mojang ou a Microsoft. Usamos o mod Decimation apenas para o servidor.",
  "owner": "Discord do owner:",
  "community_intro": "Você pode encontrar o Wayback to Deci e votar nele nas plataformas e listas de servidores abaixo:",
  "req_label": "Requisitos para entrar no building team:",
  "req": [
   "É bom que você construa bem.",
   "Você precisa saber reconstruir com precisão a partir de vídeos, screenshots etc., já que estamos reconstruindo o mapa da forma mais precisa possível (e, acredite, não é fácil).",
   "Você precisa ter Minecraft Premium (Java).",
   "Você precisa ser confiável.",
   "É muito bom se você jogou bastante nos servidores oficiais.",
   "Provavelmente não vamos aceitar quem é totalmente novo no Decimation; mas, se você for muito bom nos requisitos anteriores, também pode ser aceito."
  ],
  "contact": "Se tiver interesse, fale comigo por DM ou pelo {form}.",
  "page_community": "Redes sociais, comunidade e listas de servidores",
  "social_label": "Redes sociais",
  "nav_status": "Status",
  "st_wip": "Em andamento",
  "st_ready": "Pronto",
  "st_todo": "Ainda não iniciado",
  "st_todo_note": "(inclui mudanças pequenas ou mínimas, mudanças enormes e construções do zero)",
  "st_map": "Mapa: Builds/Zones/Turfs",
  "st_updated": "Última atualização",
  "nav_map": "Mapa de Bukovka (Beta)",
  "mp_search": "Buscar um lugar",
  "mp_sat": "Satélite",
  "mp_map": "Mapa",
  "mp_none": "Fora da lista do Status",
  "mp_unplaced": "Ainda não marcado no mapa",
  "mp_empty": "Nenhum lugar encontrado",
  "mp_metro": "Acesso ao metrô",
  "mp_tunnel": "Acesso a túnel subterrâneo",
  "mp_radio": "Zona radioativa",
  "mp_link": "Copiar link",
  "mp_copied": "Link copiado",
  "mp_dir": "Rotas",
  "mp_from": "Ponto de partida",
  "mp_to": "Destino",
  "mp_tip": "Busque ou toque em um ponto do mapa",
  "mp_beta": "O mapa ainda é impreciso: lugares, limites e estradas são aproximados.",
  "mp_point": "Ponto no mapa",
  "mp_off": "Siga fora da estrada",
  "mp_water": "Atravesse a água",
  "mp_go": "Saída",
  "mp_left": "Vire à esquerda",
  "mp_right": "Vire à direita",
  "mp_by": "Passando por",
  "mp_stop": "Parada",
  "mp_add": "Adicionar parada",
  "mp_rev": "Inverter",
  "mp_order": "Melhor ordem",
  "mp_best": "Melhor rota",
  "mp_longer": "#% mais longa",
  "mp_shorter": "#% mais curta",
  "mp_same": "Mesmo comprimento",
  "mp_via": "via #",
  "mp_join": "Pegue a estrada",
  "mp_near": "perto de #"
 },
 "ru": {
  "nav_about": "О нас",
  "nav_community": "Сообщество и списки серверов",
  "nav_building": "Вступить в команду билдеров",
  "nav_news": "Новости и обновления",
  "home": "Главная",
  "prev": "Назад",
  "next": "Далее",
  "lang": "Язык",
  "badge": "Скоро",
  "tagline": "Воссоздаём настоящий классический Decimation в Minecraft — с оригинальной картой Bukovka.",
  "cta": "Перейти в официальный Discord",
  "about_p1": "Wayback to Deci — это сервер, созданный сообществом, чтобы воссоздать настоящий классический Decimation. После закрытия официальных серверов Decimation многие проекты пытались занять их место и стать новыми игровыми серверами, но все они быстро закрывались, и ни один не передал ту самую атмосферу. Мы — ветераны, которые сами играли на тех серверах, и мы решили вернуть геймплей и атмосферу, по которым все скучают.",
  "about_label": "Над чем мы сейчас работаем:",
  "about_p2": "Восстановление Bukovka: мы тщательно воссоздаём официальную карту Bukovka по видео и фотографиям, чтобы добиться полной точности. Проект пока в разработке, поэтому сервер ещё не открыт для всех. Заходи на наш Discord-сервер, чтобы следить за новостями!",
  "disc_label": "Дисклеймер:",
  "disc": "Это независимый проект сообщества, он не связан с BoehMod, Mojang или Microsoft. Мы используем мод Decimation только для сервера.",
  "owner": "Discord владельца:",
  "community_intro": "Найти Wayback to Deci и проголосовать за него можно на площадках и в списках серверов ниже:",
  "req_label": "Требования для вступления в команду билдеров:",
  "req": [
   "Хорошо, если ты умеешь строить.",
   "Ты должен уметь точно воссоздавать постройки по видео, скриншотам и т. д., потому что мы восстанавливаем карту максимально точно (и поверь, это непросто).",
   "У тебя должен быть Minecraft Premium (Java).",
   "Ты должен быть надёжным.",
   "Очень хорошо, если ты много играл на официальных серверах.",
   "Скорее всего, мы не возьмём тех, кто совсем не знаком с Decimation, но если ты действительно хорошо соответствуешь предыдущим требованиям, тебя тоже могут принять."
  ],
  "contact": "Если тебе интересно, напиши мне в личные сообщения (DM) или заполни {form}.",
  "page_community": "Соцсети, сообщество и списки серверов",
  "social_label": "Соцсети",
  "nav_status": "Статус",
  "st_wip": "В работе",
  "st_ready": "Готово",
  "st_todo": "Ещё не начато",
  "st_todo_note": "(включая мелкие и совсем небольшие правки, масштабные изменения и строительство с нуля)",
  "st_map": "Карта: Builds/Zones/Turfs",
  "st_updated": "Последнее обновление",
  "nav_map": "Карта Bukovka (Beta)",
  "mp_search": "Найти место",
  "mp_sat": "Спутник",
  "mp_map": "Схема",
  "mp_none": "Нет в списке статуса",
  "mp_unplaced": "Ещё не отмечено на карте",
  "mp_empty": "Ничего не найдено",
  "mp_metro": "Вход в метро",
  "mp_tunnel": "Вход в подземный тоннель",
  "mp_radio": "Радиоактивная зона",
  "mp_link": "Скопировать ссылку",
  "mp_copied": "Ссылка скопирована",
  "mp_dir": "Маршрут",
  "mp_from": "Откуда",
  "mp_to": "Куда",
  "mp_tip": "Введите название или нажмите на точку карты",
  "mp_beta": "Карта пока неточная: места, границы и дороги указаны приблизительно.",
  "mp_point": "Точка на карте",
  "mp_off": "Дальше без дороги",
  "mp_water": "Переправьтесь через воду",
  "mp_go": "Старт",
  "mp_left": "Поверните налево",
  "mp_right": "Поверните направо",
  "mp_by": "Мимо:",
  "mp_stop": "Остановка",
  "mp_add": "Добавить остановку",
  "mp_rev": "Наоборот",
  "mp_order": "Лучший порядок",
  "mp_best": "Лучший маршрут",
  "mp_longer": "длиннее на #%",
  "mp_shorter": "короче на #%",
  "mp_same": "Такая же длина",
  "mp_via": "через #",
  "mp_join": "Выезжайте на дорогу",
  "mp_near": "рядом с #"
 },
 "es": {
  "nav_about": "Sobre nosotros",
  "nav_community": "Comunidad y listas de servidores",
  "nav_building": "Únete al Building Team",
  "nav_news": "Últimas noticias y novedades",
  "home": "Inicio",
  "prev": "Anterior",
  "next": "Siguiente",
  "lang": "Idioma",
  "badge": "Próximamente",
  "tagline": "Recreamos la experiencia auténtica y clásica de Decimation en Minecraft, con el mapa original de Bukovka.",
  "cta": "Únete al Discord oficial",
  "about_p1": "Wayback to Deci es un servidor impulsado por la comunidad y dedicado a recrear la experiencia auténtica y clásica de Decimation. Tras el cierre de los servidores oficiales de Decimation, muchos proyectos intentaron surgir y convertirse en los nuevos servidores jugables, pero todos terminaron en poco tiempo y ninguno captó las vibes de antes. Como jugadores veteranos que vivimos aquellos servidores en primera persona, decidimos traer de vuelta el gameplay y la atmósfera que todos echamos de menos.",
  "about_label": "En qué estamos trabajando ahora:",
  "about_p2": "Reconstrucción de Bukovka: estamos reconstruyendo con cuidado el mapa oficial de Bukovka a partir de vídeos y fotos para garantizar una fidelidad total. Como el proyecto está en desarrollo, el servidor todavía no es público. ¡Únete a nuestro servidor de Discord para estar al día!",
  "disc_label": "Aviso:",
  "disc": "Este es un proyecto independiente de la comunidad y no está afiliado a BoehMod, Mojang ni Microsoft. Solo usamos el mod Decimation para el servidor.",
  "owner": "Discord del owner:",
  "community_intro": "Puedes encontrar Wayback to Deci y votar por él en las plataformas y listas de servidores de abajo:",
  "req_label": "Requisitos para unirte al building team:",
  "req": [
   "Se valora que se te dé bien construir.",
   "Debes saber reconstruir con precisión a partir de vídeos, screenshots, etc., ya que estamos reconstruyendo el mapa de la forma más precisa posible (y créeme, no es fácil).",
   "Debes tener Minecraft Premium (Java).",
   "Debes ser una persona fiable.",
   "Se valora mucho que hayas jugado bastante en los servidores oficiales.",
   "Probablemente no aceptemos a gente totalmente nueva en Decimation; aun así, si eres muy bueno en los requisitos anteriores, también podrías ser aceptado."
  ],
  "contact": "Si te interesa, escríbeme por DM o a través del {form}.",
  "page_community": "Redes sociales, comunidad y listas de servidores",
  "social_label": "Redes sociales",
  "nav_status": "Estado",
  "st_wip": "En progreso",
  "st_ready": "Listo",
  "st_todo": "Aún no empezado",
  "st_todo_note": "(incluye cambios menores o muy pequeños, cambios masivos y construcciones desde cero)",
  "st_map": "Mapa: Builds/Zones/Turfs",
  "st_updated": "Última actualización",
  "nav_map": "Mapa de Bukovka (Beta)",
  "mp_search": "Buscar un lugar",
  "mp_sat": "Satélite",
  "mp_map": "Mapa",
  "mp_none": "No está en la lista de Estado",
  "mp_unplaced": "Aún no marcado en el mapa",
  "mp_empty": "Ningún lugar encontrado",
  "mp_metro": "Acceso al metro",
  "mp_tunnel": "Acceso a un túnel subterráneo",
  "mp_radio": "Zona radiactiva",
  "mp_link": "Copiar enlace",
  "mp_copied": "Enlace copiado",
  "mp_dir": "Cómo llegar",
  "mp_from": "Punto de partida",
  "mp_to": "Destino",
  "mp_tip": "Busca o toca un punto del mapa",
  "mp_beta": "El mapa aún es impreciso: lugares, límites y carreteras son aproximados.",
  "mp_point": "Punto en el mapa",
  "mp_off": "Sigue fuera de la carretera",
  "mp_water": "Cruza el agua",
  "mp_go": "Salida",
  "mp_left": "Gira a la izquierda",
  "mp_right": "Gira a la derecha",
  "mp_by": "Pasando por",
  "mp_stop": "Parada",
  "mp_add": "Añadir parada",
  "mp_rev": "Invertir",
  "mp_order": "Mejor orden",
  "mp_best": "Mejor ruta",
  "mp_longer": "#% más larga",
  "mp_shorter": "#% más corta",
  "mp_same": "Misma longitud",
  "mp_via": "por #",
  "mp_join": "Toma la carretera",
  "mp_near": "cerca de #"
 },
 "ar": {
  "nav_about": "من نحن",
  "nav_community": "المجتمع وقوائم السيرفرات",
  "nav_building": "الانضمام إلى فريق البناء",
  "nav_news": "آخر الأخبار والتحديثات",
  "home": "الرئيسية",
  "prev": "السابق",
  "next": "التالي",
  "lang": "اللغة",
  "badge": "قريبًا",
  "tagline": "نعيد إحياء تجربة Decimation الكلاسيكية الأصيلة في Minecraft مع خريطة Bukovka الأصلية.",
  "cta": "انضم إلى Discord الرسمي",
  "about_p1": "Wayback to Deci سيرفر يقوده المجتمع، هدفه إعادة إحياء تجربة Decimation الكلاسيكية الأصيلة. بعد إغلاق سيرفرات Decimation الرسمية، حاولت مشاريع كثيرة أن تظهر وتصبح السيرفرات الجديدة القابلة للعب، لكنها انتهت كلها خلال وقت قصير ولم ينجح أي منها في استعادة الأجواء القديمة. وبصفتنا لاعبين قدامى عشنا تلك السيرفرات بأنفسنا، قررنا أن نعيد أسلوب اللعب والأجواء التي نفتقدها جميعًا.",
  "about_label": "ما نعمل عليه حاليًا:",
  "about_p2": "إعادة بناء Bukovka: نعيد بناء خريطة Bukovka الرسمية بعناية اعتمادًا على مقاطع الفيديو والصور لضمان دقة تامة. ولأن المشروع ما زال قيد التطوير، فالسيرفر غير متاح للعامة بعد. انضم إلى سيرفر Discord الخاص بنا لتبقى على اطلاع!",
  "disc_label": "تنويه:",
  "disc": "هذا مشروع مجتمعي مستقل وغير تابع لـ BoehMod أو Mojang أو Microsoft. نحن نستخدم مود Decimation للسيرفر فقط.",
  "owner": "Discord المالك:",
  "community_intro": "يمكنك العثور على Wayback to Deci والتصويت له عبر المنصات وقوائم السيرفرات التالية:",
  "req_label": "شروط الانضمام إلى فريق البناء:",
  "req": [
   "يُفضَّل أن تكون جيدًا في البناء.",
   "يجب أن تجيد إعادة البناء بدقة اعتمادًا على مقاطع الفيديو ولقطات الشاشة وغيرها، لأننا نعيد بناء الخريطة بأدق شكل ممكن (وصدّقني، الأمر ليس سهلًا).",
   "يجب أن تملك Minecraft Premium (Java).",
   "يجب أن تكون شخصًا يُعتمد عليه.",
   "يُفضَّل كثيرًا أن تكون قد لعبت طويلًا على السيرفرات الرسمية.",
   "على الأرجح لن نقبل من هم جدد تمامًا على Decimation، لكن إن كنت متمكنًا فعلًا من الشروط السابقة فقد يتم قبولك أيضًا."
  ],
  "contact": "إن كنت مهتمًا، تواصل معي عبر الرسائل الخاصة (DM) أو عبر {form}.",
  "page_community": "وسائل التواصل والمجتمع وقوائم السيرفرات",
  "social_label": "وسائل التواصل الاجتماعي",
  "nav_status": "الحالة",
  "st_wip": "قيد العمل",
  "st_ready": "جاهز",
  "st_todo": "لم يبدأ بعد",
  "st_todo_note": "(يشمل التغييرات البسيطة أو الطفيفة جدًا، والتغييرات الكبيرة، والبناء من الصفر)",
  "st_map": "الخريطة: Builds/Zones/Turfs",
  "st_updated": "آخر تحديث",
  "nav_map": "خريطة Bukovka (Beta)",
  "mp_search": "ابحث عن مكان",
  "mp_sat": "قمر صناعي",
  "mp_map": "خريطة",
  "mp_none": "غير مدرج في قائمة الحالة",
  "mp_unplaced": "غير محدد على الخريطة بعد",
  "mp_empty": "لم يتم العثور على أي مكان",
  "mp_metro": "مدخل للمترو",
  "mp_tunnel": "مدخل لنفق تحت الأرض",
  "mp_radio": "منطقة مشعة",
  "mp_link": "نسخ الرابط",
  "mp_copied": "تم نسخ الرابط",
  "mp_dir": "الاتجاهات",
  "mp_from": "نقطة الانطلاق",
  "mp_to": "الوجهة",
  "mp_tip": "ابحث أو المس نقطة على الخريطة",
  "mp_beta": "الخريطة غير دقيقة بعد: الأماكن والحدود والطرق تقريبية.",
  "mp_point": "نقطة على الخريطة",
  "mp_off": "تابع خارج الطريق",
  "mp_water": "اعبر الماء",
  "mp_go": "انطلق",
  "mp_left": "انعطف يسارًا",
  "mp_right": "انعطف يمينًا",
  "mp_by": "مرورًا بـ",
  "mp_stop": "محطة",
  "mp_add": "أضف محطة",
  "mp_rev": "اعكس",
  "mp_order": "أفضل ترتيب",
  "mp_best": "أفضل طريق",
  "mp_longer": "أطول بنسبة #%",
  "mp_shorter": "أقصر بنسبة #%",
  "mp_same": "نفس الطول",
  "mp_via": "عبر #",
  "mp_join": "اسلك الطريق",
  "mp_near": "بالقرب من #"
 },
 "ja": {
  "nav_about": "私たちについて",
  "nav_community": "コミュニティ＆サーバーリスト",
  "nav_building": "ビルディングチームに参加",
  "nav_news": "最新ニュース＆アップデート",
  "home": "ホーム",
  "prev": "前へ",
  "next": "次へ",
  "lang": "言語",
  "badge": "近日公開",
  "tagline": "オリジナルのBukovkaマップで、Minecraft Decimationの本物のクラシックな体験を再現します。",
  "cta": "公式Discordに参加",
  "about_p1": "Wayback to Deciは、本物のクラシックなDecimation体験の再現を目指す、コミュニティ主導のサーバーです。Decimationの公式サーバーが閉鎖されたあと、新しくプレイできるサーバーを目指して多くのプロジェクトが立ち上がりましたが、どれも短期間で終わってしまい、あの頃の雰囲気を再現できたものはありませんでした。当時のサーバーを実際に体験してきた古参プレイヤーとして、みんなが恋しく思っているゲームプレイと雰囲気を取り戻すことにしました。",
  "about_label": "現在取り組んでいること：",
  "about_p2": "Bukovkaの再建：動画や写真をもとに、公式のBukovkaマップをできる限り正確に、丁寧に再建しています。プロジェクトはまだ開発中のため、サーバーは一般公開されていません。最新情報はDiscordサーバーでお知らせしているので、ぜひ参加してください！",
  "disc_label": "免責事項：",
  "disc": "これは独立したコミュニティプロジェクトであり、BoehMod、Mojang、Microsoftとは一切関係ありません。Decimation modはサーバーで使用しているだけです。",
  "owner": "オーナーのDiscord：",
  "community_intro": "Wayback to Deciは、以下の各プラットフォームやサーバーリストで見つけて投票できます：",
  "req_label": "ビルディングチームへの参加条件：",
  "req": [
   "建築が得意だと嬉しいです。",
   "動画やスクリーンショットなどから正確に再現できること。マップをできる限り正確に再建しているためです（正直、簡単ではありません）。",
   "Minecraft Premium（Java版）を持っていること。",
   "信頼できる人であること。",
   "公式サーバーをたくさんプレイした経験があると、とても嬉しいです。",
   "Decimationがまったく初めての方は、おそらくお受けできません。ただし、上記の条件を十分に満たしている場合は、参加できる可能性があります。"
  ],
  "contact": "興味のある方は、DMまたは{form}からご連絡ください。",
  "page_community": "SNS・コミュニティ＆サーバーリスト",
  "social_label": "SNS",
  "nav_status": "ステータス",
  "st_wip": "作業中",
  "st_ready": "完成",
  "st_todo": "未着手",
  "st_todo_note": "（小さな変更やごくわずかな変更、大規模な変更、ゼロからの建築を含みます）",
  "st_map": "マップ：Builds/Zones/Turfs",
  "st_updated": "最終更新",
  "nav_map": "Bukovkaマップ (Beta)",
  "mp_search": "場所を検索",
  "mp_sat": "航空写真",
  "mp_map": "地図",
  "mp_none": "ステータス一覧になし",
  "mp_unplaced": "まだ地図上にありません",
  "mp_empty": "見つかりませんでした",
  "mp_metro": "地下鉄の入口あり",
  "mp_tunnel": "地下トンネルの入口あり",
  "mp_radio": "放射能地帯",
  "mp_link": "リンクをコピー",
  "mp_copied": "コピーしました",
  "mp_dir": "経路",
  "mp_from": "出発地",
  "mp_to": "目的地",
  "mp_tip": "検索するか、地図上の地点をタップ",
  "mp_beta": "地図はまだ正確ではありません。場所・境界・道路はおおよそのものです。",
  "mp_point": "地図上の地点",
  "mp_off": "道のない所を進む",
  "mp_water": "水上を渡る",
  "mp_go": "出発",
  "mp_left": "左折",
  "mp_right": "右折",
  "mp_by": "経由：",
  "mp_stop": "経由地",
  "mp_add": "経由地を追加",
  "mp_rev": "逆にする",
  "mp_order": "最適な順番",
  "mp_best": "最適ルート",
  "mp_longer": "#%長い",
  "mp_shorter": "#%短い",
  "mp_same": "同じ距離",
  "mp_via": "#経由",
  "mp_join": "道路に入る",
  "mp_near": "（#付近）"
 },
 "zh": {
  "nav_about": "关于我们",
  "nav_community": "社区与服务器列表",
  "nav_building": "加入建筑团队",
  "nav_news": "最新消息与更新",
  "home": "首页",
  "prev": "上一页",
  "next": "下一页",
  "lang": "语言",
  "badge": "即将上线",
  "tagline": "以原版 Bukovka 地图，重现原汁原味的经典 Minecraft Decimation 体验。",
  "cta": "加入官方 Discord",
  "about_p1": "Wayback to Deci 是一个由社区驱动的服务器，致力于重现原汁原味的经典 Decimation 体验。Decimation 官方服务器关闭后，许多项目试图崛起并成为新的可玩服务器，但它们都在很短的时间内结束了，也没有一个能找回当年的感觉。作为亲身经历过那些服务器的老玩家，我们决定把大家都怀念的玩法和氛围带回来。",
  "about_label": "我们目前正在做的事：",
  "about_p2": "重建 Bukovka：我们正依据视频和照片精心重建官方 Bukovka 地图，力求完全还原。由于项目仍在开发中，服务器尚未对外开放。欢迎加入我们的 Discord 服务器获取最新动态！",
  "disc_label": "免责声明：",
  "disc": "这是一个独立的社区项目，与 BoehMod、Mojang 或 Microsoft 均无关联。我们仅在服务器上使用 Decimation 模组。",
  "owner": "服主 Discord：",
  "community_intro": "你可以在下列平台和服务器列表中找到 Wayback to Deci 并为它投票：",
  "req_label": "加入建筑团队的要求：",
  "req": [
   "如果你擅长建筑，那就更好了。",
   "你必须擅长根据视频、截图等进行精确还原，因为我们要尽可能精确地重建地图（相信我，这并不容易）。",
   "你必须拥有正版 Minecraft（Java 版）。",
   "你必须可靠。",
   "如果你在官方服务器上玩过很久，那就非常好。",
   "我们大概不会接受完全没接触过 Decimation 的人，不过如果你在前面几项上确实非常出色，也有可能被接受。"
  ],
  "contact": "如果你有兴趣，请私信（DM）我，或通过 {form} 联系我。",
  "page_community": "社交媒体、社区与服务器列表",
  "social_label": "社交媒体",
  "nav_status": "状态",
  "st_wip": "进行中",
  "st_ready": "已完成",
  "st_todo": "尚未开始",
  "st_todo_note": "（包括细微或极小的改动、大规模改动以及从零开始的建造）",
  "st_map": "地图：Builds/Zones/Turfs",
  "st_updated": "最近更新",
  "nav_map": "Bukovka 地图 (Beta)",
  "mp_search": "搜索地点",
  "mp_sat": "卫星",
  "mp_map": "地图",
  "mp_none": "不在状态列表中",
  "mp_unplaced": "尚未在地图上标出",
  "mp_empty": "未找到地点",
  "mp_metro": "可进入地铁",
  "mp_tunnel": "可进入地下隧道",
  "mp_radio": "辐射区",
  "mp_link": "复制链接",
  "mp_copied": "链接已复制",
  "mp_dir": "路线",
  "mp_from": "起点",
  "mp_to": "终点",
  "mp_tip": "搜索，或点按地图上的位置",
  "mp_beta": "地图目前尚不精确：地点、边界和道路均为大致位置。",
  "mp_point": "地图上的位置",
  "mp_off": "离开道路继续前行",
  "mp_water": "渡过水域",
  "mp_go": "出发",
  "mp_left": "左转",
  "mp_right": "右转",
  "mp_by": "途经",
  "mp_stop": "途经点",
  "mp_add": "添加途经点",
  "mp_rev": "反转",
  "mp_order": "最佳顺序",
  "mp_best": "最佳路线",
  "mp_longer": "远#%",
  "mp_shorter": "近#%",
  "mp_same": "距离相同",
  "mp_via": "经 #",
  "mp_join": "驶入道路",
  "mp_near": "（# 附近）"
 }
};

    var nodes = [].slice.call(document.querySelectorAll('[data-i18n]'));
    var aria = [].slice.call(document.querySelectorAll('[data-i18n-aria]'));
    var original = nodes.map(function (n) { return n.innerHTML; });
    var originalAria = aria.map(function (n) { return n.getAttribute('aria-label'); });
    var originalTitle = document.title;
    var pageKey = document.body.getAttribute('data-page');

    function text(t, key) {
        if (key === 'news1_body') {
            return t.news1_intro + '\n\n' + t.req_label + '\n' +
                t.req.map(function (r) { return '- ' + r; }).join('\n') + '\n\n' + text(t, 'contact');
        }
        var m = key.match(/^req(\d)$/);
        var val = m ? t.req[+m[1] - 1] : t[key];
        if (val == null) return null;
        Object.keys(SUBS).forEach(function (k) { val = val.split(k).join(SUBS[k]); });
        return val;
    }

    function apply(code) {
        var t = I18N[code];
        nodes.forEach(function (n, i) {
            var val = t ? text(t, n.getAttribute('data-i18n')) : null;
            n.innerHTML = val == null ? original[i] : val;
        });
        aria.forEach(function (n, i) {
            var val = t ? t[n.getAttribute('data-i18n-aria')] : null;
            n.setAttribute('aria-label', val || originalAria[i]);
        });
        [].forEach.call(document.querySelectorAll('[data-i18n-ph]'), function (n) {
            if (!n.hasAttribute('data-ph')) n.setAttribute('data-ph', n.placeholder);
            n.placeholder = (t && t[n.getAttribute('data-i18n-ph')]) || n.getAttribute('data-ph');
        });
        document.title = (t && pageKey && t[pageKey]) ? t[pageKey] + ' | Wayback to Deci' : originalTitle;
        document.documentElement.lang = code === 'pt' ? 'pt-BR' : code === 'zh' ? 'zh-Hans' : code;
        document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
        btn.innerHTML = flag(code) + '<span>' + code.toUpperCase() + '</span>' +
            '<svg class="caret" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5"/></svg>';
        [].forEach.call(menu.querySelectorAll('button'), function (b) {
            b.setAttribute('aria-checked', b.getAttribute('data-lang') === code ? 'true' : 'false');
        });
    }

    function valid(code) { return LANGS.some(function (l) { return l[0] === code; }); }

    function initial() {
        var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
        if (q && valid(q)) return q;
        try { var saved = localStorage.getItem('wbtd-lang'); if (saved && valid(saved)) return saved; } catch (e) {}
        var prefs = navigator.languages || [navigator.language || 'en'];
        for (var i = 0; i < prefs.length; i++) {
            var c = String(prefs[i]).slice(0, 2).toLowerCase();
            if (valid(c)) return c;
        }
        return 'en';
    }

    var wrap = document.querySelector('.lang');
    var btn = wrap.querySelector('.lang-btn');
    var menu = wrap.querySelector('.lang-menu');
    menu.innerHTML = LANGS.map(function (l) {
        return '<li><button type="button" role="menuitemradio" data-lang="' + l[0] + '" lang="' + l[0] + '">' + flag(l[0]) +
            '<span>' + l[1] + '</span><svg class="check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg></button></li>';
    }).join('');

    function close() { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = wrap.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var code = b.getAttribute('data-lang');
        try { localStorage.setItem('wbtd-lang', code); } catch (err) {}
        apply(code);
        close();
    });
    document.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    /* ---------- full-screen menu with the sections ---------- */
    var mbtn = document.querySelector('.menu-btn');
    var overlay = document.querySelector('.nav-overlay');
    if (mbtn && overlay) {
        var root = document.documentElement;
        var setMenu = function (open) {
            root.classList.toggle('menu-open', open);
            mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
        };
        mbtn.addEventListener('click', function (e) {
            e.stopPropagation();
            close();
            setMenu(!root.classList.contains('menu-open'));
        });
        overlay.addEventListener('click', function (e) {
            var a = e.target.closest('a');
            /* a click on the section you are already in just closes the menu */
            if (a && a.getAttribute('aria-current') === 'page') { e.preventDefault(); setMenu(false); }
            else if (!a) setMenu(false);
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
        window.addEventListener('pageshow', function (e) { if (e.persisted) setMenu(false); });
    }

    apply(initial());
})();
