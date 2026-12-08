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
  "news1_title": "Cerchiamo builder",
  "news1_intro": "Ciao a tutti, stiamo cercando nuovi builder per velocizzare la ricostruzione di Bukovka.",
  "news2_title": "Wayback to Deci X Requiem: possibile partnership",
  "news2_body": "Stiamo discutendo di una partnership con il team di Requiem. L'obiettivo è collaborare per riportare in vita l'esperienza OG di Decimation. Al momento c'è un sondaggio sul server Discord di Requiem in cui puoi scegliere tra:\n\n1. La collaborazione congiunta per riportare in vita insieme la vecchia esperienza di Decimation, comprese le mappe Bukovka e New York City!\n2. Requiem che sviluppa una mod completamente nuova.\n\nDai un'occhiata e vota quello che preferisci! {requiem} Continueremo a lavorare a questo progetto a prescindere dal risultato del sondaggio.",
  "page_community": "Social media, Community e Server List",
  "social_label": "Social media",
  "n3_title": "Aggiornamenti e news",
  "n3_intro": "Ciao {everyone}, novembre sta per finire e volevo aggiornarvi sullo sviluppo del progetto.",
  "n3_h1": "La partnership con Requiem è stata rifiutata",
  "n3_p1": "Il team di Requiem ha rifiutato la proposta di collaborare per riportare in vita la vecchia Decimation.",
  "n3_h2": "Stato della costruzione di Bukovka",
  "n3_p2": "Per quanto riguarda l'avanzamento della costruzione della mappa di Bukovka, abbiamo completato circa il 40% della mappa. Se aggiungiamo le zone in costruzione, circa 2/3 della mappa sono finiti o in lavorazione. Non possiamo ancora indicare una data di apertura, ma speriamo di riuscire a uscire entro gennaio. Puoi seguire l'avanzamento {a}qui{/a}.",
  "n3_h3": "Sviluppo della mod add-on custom di Wayback to Deci",
  "n3_p3": "Stiamo sviluppando una nostra mod aggiuntiva da affiancare a Decimation; includerà:",
  "n3_li1": "Tanti bug fix e miglioramenti (segnala in {bugs} tutti i bug che conosci, così possiamo sistemarli).",
  "n3_li2": "Alcune piccolissime novità e modifiche che abbiamo sempre voluto in Decimation, come demoni e gawker che possono spawnare, i tag degli ally visibili da lontano e altro ancora.",
  "n3_li3": "Il ritorno di alcune cose delle vecchie versioni di Decimation, come il contatore delle munizioni sul braccio sinistro, le info dello stereo della radio e molto altro. Puoi lasciare qualsiasi suggerimento in {sugg}.",
  "n3_h4": "Social media",
  "n3_p4": "Abbiamo aperto i nostri canali social su TikTok, YouTube e Instagram; li troverai presto sul nostro sito (trovi anche le nostre schede su Discord.me, Planet Minecraft, MinecraftServers.org, Minecraft IP List, Discord Bot List e Discords.com) oppure semplicemente cercandoli sulle piattaforme.",
  "n3_p5": "Se hai domande, non esitare a farle in {ask}",
  "nav_status": "Status",
  "st_wip": "Work in Progress",
  "st_ready": "Pronte",
  "st_todo": "Non ancora iniziate",
  "st_todo_note": "(include modifiche minori o minime, modifiche massicce e costruzioni da zero)",
  "st_map": "Mappa: Builds/Zones/Turfs"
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
  "news1_title": "Nous cherchons des builders",
  "news1_intro": "Salut à tous, nous cherchons actuellement de nouveaux builders pour accélérer la reconstruction de Bukovka.",
  "news2_title": "Wayback to Deci X Requiem : opportunité de partenariat",
  "news2_body": "Nous discutons actuellement d'un partenariat avec l'équipe de Requiem. L'objectif est de collaborer pour faire revivre l'expérience OG de Decimation. Un sondage est en cours sur le serveur Discord de Requiem, où tu peux choisir entre :\n\n1. La collaboration commune pour faire revivre ensemble l'ancienne expérience Decimation, avec les maps Bukovka et New York City !\n2. Le développement d'un tout nouveau mod par Requiem.\n\nVa y jeter un œil et vote pour ce que tu préfères ! {requiem} Nous continuerons à travailler sur ce projet quel que soit le résultat du sondage.",
  "page_community": "Réseaux sociaux, communauté et listes de serveurs",
  "social_label": "Réseaux sociaux",
  "n3_title": "Mise à jour et news",
  "n3_intro": "Bonjour {everyone}, novembre touche à sa fin et je voulais vous donner des nouvelles du développement du projet.",
  "n3_h1": "Le partenariat avec Requiem a été refusé",
  "n3_p1": "L'équipe de Requiem a décliné la proposition de collaboration pour faire revivre l'ancien Decimation.",
  "n3_h2": "État de la construction de Bukovka",
  "n3_p2": "Concernant l'avancement de la construction de la map Bukovka, nous avons terminé environ 40 % de la map. En ajoutant les zones en construction, environ 2/3 de la map sont terminés ou en cours. Nous ne pouvons pas encore annoncer de date d'ouverture, mais nous espérons pouvoir sortir d'ici janvier. Tu peux suivre l'avancement {a}ici{/a}.",
  "n3_h3": "Développement du mod add-on custom de Wayback to Deci",
  "n3_p3": "Nous développons notre propre mod additionnel à ajouter à Decimation ; il comprendra :",
  "n3_li1": "De nombreux bug fixes et améliorations (signale tous les bugs que tu connais dans {bugs} pour que nous puissions les corriger).",
  "n3_li2": "Quelques toutes petites nouveautés et modifications que nous avons toujours voulues dans Decimation, comme des démons et des gawkers qui peuvent spawn, des tags d'ally visibles de loin, et d'autres encore.",
  "n3_li3": "Le retour de certains éléments des anciennes versions de Decimation, comme le compteur de munitions sur le bras gauche, les infos de la radio stéréo et bien d'autres. Tu peux proposer tes suggestions dans {sugg}.",
  "n3_h4": "Réseaux sociaux",
  "n3_p4": "Nous avons ouvert nos comptes sur TikTok, YouTube et Instagram ; tu les trouveras bientôt sur notre site (tu peux aussi retrouver nos fiches sur Discord.me, Planet Minecraft, MinecraftServers.org, Minecraft IP List, Discord Bot List et Discords.com) ou simplement en les cherchant sur les plateformes.",
  "n3_p5": "Si tu as des questions, n'hésite pas à les poser dans {ask}",
  "nav_status": "Statut",
  "st_wip": "En cours",
  "st_ready": "Prêt",
  "st_todo": "Pas encore commencé",
  "st_todo_note": "(comprend les changements mineurs ou très légers, les changements massifs et les constructions à partir de zéro)",
  "st_map": "Map : Builds/Zones/Turfs"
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
  "news1_title": "Wir suchen Builder",
  "news1_intro": "Hey zusammen, wir suchen derzeit neue Builder, um den Wiederaufbau von Bukovka zu beschleunigen.",
  "news2_title": "Wayback to Deci X Requiem: mögliche Partnerschaft",
  "news2_body": "Wir sprechen derzeit mit dem Requiem-Team über eine Partnerschaft. Ziel ist eine Zusammenarbeit, um das OG-Decimation-Erlebnis zurückzubringen. Auf dem Discord-Server von Requiem läuft gerade eine Umfrage, bei der du wählen kannst zwischen:\n\n1. Der gemeinsamen Zusammenarbeit, um das alte Decimation-Erlebnis zusammen zurückzubringen – inklusive der Maps Bukovka und New York City!\n2. Requiem entwickelt eine komplett neue Mod.\n\nSchau vorbei und stimm für das ab, was dir lieber ist! {requiem} Wir arbeiten unabhängig vom Ergebnis der Umfrage weiter an diesem Projekt.",
  "page_community": "Social Media, Community & Serverlisten",
  "social_label": "Social Media",
  "n3_title": "Update & News",
  "n3_intro": "Hallo {everyone}, der November geht zu Ende und ich wollte euch über den Stand des Projekts informieren.",
  "n3_h1": "Die Partnerschaft mit Requiem wurde abgelehnt",
  "n3_p1": "Das Requiem-Team hat den Vorschlag einer Zusammenarbeit, um das alte Decimation zurückzubringen, abgelehnt.",
  "n3_h2": "Baufortschritt von Bukovka",
  "n3_p2": "Zum Baufortschritt der Bukovka-Map: Rund 40 % der Map sind fertig. Rechnet man die Bereiche dazu, die gerade im Bau sind, sind etwa 2/3 der Map fertig oder in Arbeit. Ein Eröffnungsdatum können wir noch nicht nennen, aber wir hoffen, bis Januar releasen zu können. Den Fortschritt kannst du {a}hier{/a} verfolgen.",
  "n3_h3": "Entwicklung der eigenen Add-on-Mod von Wayback to Deci",
  "n3_p3": "Wir entwickeln eine eigene Zusatz-Mod für Decimation; sie bringt:",
  "n3_li1": "Viele Bugfixes und Verbesserungen (bitte melde jeden Bug, den du kennst, in {bugs}, damit wir ihn beheben können).",
  "n3_li2": "Einige ganz kleine Neuerungen und Änderungen, die wir uns in Decimation schon immer gewünscht haben, etwa Demons und Gawker, die spawnen können, Ally-Tags, die man von Weitem sieht, und noch ein paar mehr.",
  "n3_li3": "Die Rückkehr einiger Dinge aus älteren Decimation-Versionen, wie der Munitionszähler am linken Arm, die Stereo-Radio-Infos und vieles mehr. Vorschläge kannst du in {sugg} machen.",
  "n3_h4": "Social Media",
  "n3_p4": "Wir haben unsere Social-Media-Kanäle auf TikTok, YouTube und Instagram eröffnet; du findest sie bald auf unserer Website (unsere Einträge findest du außerdem auf Discord.me, Planet Minecraft, MinecraftServers.org, Minecraft IP List, Discord Bot List und Discords.com) oder indem du einfach auf den Plattformen danach suchst.",
  "n3_p5": "Wenn du Fragen hast, stell sie gern in {ask}",
  "nav_status": "Status",
  "st_wip": "In Arbeit",
  "st_ready": "Fertig",
  "st_todo": "Noch nicht begonnen",
  "st_todo_note": "(umfasst kleine bis minimale Änderungen, massive Änderungen und komplette Neubauten)",
  "st_map": "Map: Builds/Zones/Turfs"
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
  "news1_title": "Estamos procurando builders",
  "news1_intro": "Olá, pessoal! No momento estamos procurando novos builders para acelerar a reconstrução de Bukovka.",
  "news2_title": "Wayback to Deci X Requiem: oportunidade de parceria",
  "news2_body": "Estamos conversando sobre uma parceria com a equipe do Requiem. A ideia é colaborar para trazer de volta a experiência OG do Decimation. Há uma enquete aberta no servidor do Discord do Requiem, em que você pode escolher entre:\n\n1. A colaboração conjunta para trazermos juntos de volta a antiga experiência do Decimation, incluindo os mapas Bukovka e New York City!\n2. O Requiem desenvolver um mod totalmente novo.\n\nDê uma olhada e vote no que preferir! {requiem} Vamos continuar trabalhando neste projeto independentemente do resultado da enquete.",
  "page_community": "Redes sociais, comunidade e listas de servidores",
  "social_label": "Redes sociais",
  "n3_title": "Atualização e notícias",
  "n3_intro": "Olá, {everyone}! Novembro está chegando ao fim e eu queria atualizar vocês sobre o desenvolvimento do projeto.",
  "n3_h1": "A parceria com o Requiem foi recusada",
  "n3_p1": "A equipe do Requiem recusou a proposta de colaboração para trazer de volta o antigo Decimation.",
  "n3_h2": "Status da construção de Bukovka",
  "n3_p2": "Falando do progresso da construção do mapa de Bukovka, chegamos a cerca de 40% do mapa concluído. Se somarmos as zonas em construção, cerca de 2/3 do mapa estão prontos ou em andamento. Ainda não podemos informar uma data de abertura, mas esperamos conseguir lançar até janeiro. Você pode acompanhar o progresso {a}aqui{/a}.",
  "n3_h3": "Desenvolvimento do mod add-on custom do Wayback to Deci",
  "n3_p3": "Estamos desenvolvendo um mod adicional próprio para somar ao Decimation; ele vai trazer:",
  "n3_li1": "Muitas correções de bugs e melhorias (reporte qualquer bug que você conheça em {bugs} para que possamos corrigir).",
  "n3_li2": "Algumas novidades e mudanças bem pequenas que sempre quisemos no Decimation, como demons e gawkers que podem spawnar, tags de ally visíveis de longe e mais algumas.",
  "n3_li3": "A volta de algumas coisas de versões antigas do Decimation, como o contador de munição no braço esquerdo, as informações do rádio estéreo e muito mais. Você pode deixar qualquer sugestão em {sugg}.",
  "n3_h4": "Redes sociais",
  "n3_p4": "Abrimos nossos canais no TikTok, YouTube e Instagram; em breve você vai encontrá-los no nosso site (você também encontra nossas páginas no Discord.me, Planet Minecraft, MinecraftServers.org, Minecraft IP List, Discord Bot List e Discords.com) ou simplesmente pesquisando nas plataformas.",
  "n3_p5": "Se tiver alguma dúvida, não hesite em perguntar em {ask}",
  "nav_status": "Status",
  "st_wip": "Em andamento",
  "st_ready": "Pronto",
  "st_todo": "Ainda não iniciado",
  "st_todo_note": "(inclui mudanças pequenas ou mínimas, mudanças enormes e construções do zero)",
  "st_map": "Mapa: Builds/Zones/Turfs"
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
  "news1_title": "Мы ищем билдеров",
  "news1_intro": "Всем привет! Мы ищем новых билдеров, чтобы ускорить восстановление Bukovka.",
  "news2_title": "Wayback to Deci X Requiem: возможное партнёрство",
  "news2_body": "Сейчас мы обсуждаем партнёрство с командой Requiem. Его цель — вместе вернуть OG-опыт Decimation. На Discord-сервере Requiem идёт опрос, где можно выбрать один из вариантов:\n\n1. Совместная работа над возвращением старого Decimation, включая карты Bukovka и New York City!\n2. Requiem разрабатывает совершенно новый мод.\n\nЗагляни туда и проголосуй за то, что тебе ближе! {requiem} Мы продолжим работу над проектом независимо от результатов опроса.",
  "page_community": "Соцсети, сообщество и списки серверов",
  "social_label": "Соцсети",
  "n3_title": "Обновление и новости",
  "n3_intro": "Привет, {everyone}! Ноябрь подходит к концу, и я хочу рассказать, как продвигается разработка проекта.",
  "n3_h1": "Партнёрство с Requiem отклонено",
  "n3_p1": "Команда Requiem отклонила предложение о сотрудничестве по возвращению старого Decimation.",
  "n3_h2": "Статус строительства Bukovka",
  "n3_p2": "Что касается строительства карты Bukovka: готово около 40% карты. Если добавить зоны, которые сейчас строятся, то примерно 2/3 карты готовы или находятся в работе. Назвать дату открытия мы пока не можем, но надеемся выпустить сервер к январю. Следить за прогрессом можно {a}здесь{/a}.",
  "n3_h3": "Разработка собственного аддон-мода Wayback to Deci",
  "n3_p3": "Мы разрабатываем собственный дополнительный мод к Decimation. В нём будет:",
  "n3_li1": "Много исправлений багов и улучшений (сообщай обо всех известных тебе багах в {bugs}, чтобы мы могли их исправить).",
  "n3_li2": "Несколько совсем небольших новшеств и изменений, которых нам всегда не хватало в Decimation: например, спавн демонов и гаукеров, метки союзников, видимые издалека, и кое-что ещё.",
  "n3_li3": "Возвращение некоторых вещей из старых версий Decimation: счётчик патронов на левой руке, информация на радио и многое другое. Любые предложения можно оставлять в {sugg}.",
  "n3_h4": "Соцсети",
  "n3_p4": "Мы открыли свои каналы в TikTok, YouTube и Instagram; скоро они появятся на нашем сайте (нас также можно найти на Discord.me, Planet Minecraft, MinecraftServers.org, Minecraft IP List, Discord Bot List и Discords.com), либо просто найди их поиском на самих платформах.",
  "n3_p5": "Если есть вопросы, смело задавай их в {ask}",
  "nav_status": "Статус",
  "st_wip": "В работе",
  "st_ready": "Готово",
  "st_todo": "Ещё не начато",
  "st_todo_note": "(включая мелкие и совсем небольшие правки, масштабные изменения и строительство с нуля)",
  "st_map": "Карта: Builds/Zones/Turfs"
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
  "news1_title": "Buscamos builders",
  "news1_intro": "Hola a todos, estamos buscando nuevos builders para acelerar la reconstrucción de Bukovka.",
  "news2_title": "Wayback to Deci X Requiem: posible alianza",
  "news2_body": "Estamos hablando de una alianza con el equipo de Requiem. El objetivo es colaborar para traer de vuelta la experiencia OG de Decimation. Ahora mismo hay una encuesta en el servidor de Discord de Requiem donde puedes elegir entre:\n\n1. La colaboración conjunta para traer de vuelta juntos la antigua experiencia de Decimation, ¡incluidos los mapas Bukovka y New York City!\n2. Que Requiem desarrolle un mod totalmente nuevo.\n\n¡Échale un vistazo y vota lo que prefieras! {requiem} Seguiremos trabajando en este proyecto sea cual sea el resultado de la encuesta.",
  "page_community": "Redes sociales, comunidad y listas de servidores",
  "social_label": "Redes sociales",
  "n3_title": "Actualización y noticias",
  "n3_intro": "Hola, {everyone}: noviembre está a punto de terminar y quería poneros al día sobre el desarrollo del proyecto.",
  "n3_h1": "La alianza con Requiem ha sido rechazada",
  "n3_p1": "El equipo de Requiem ha rechazado la propuesta de colaboración para traer de vuelta el antiguo Decimation.",
  "n3_h2": "Estado de la construcción de Bukovka",
  "n3_p2": "En cuanto al progreso de la construcción del mapa de Bukovka, hemos completado alrededor del 40 % del mapa. Si sumamos las zonas en construcción, unos 2/3 del mapa están terminados o en proceso. Todavía no podemos dar una fecha de apertura, pero esperamos poder lanzarlo para enero. Puedes seguir el progreso {a}aquí{/a}.",
  "n3_h3": "Desarrollo del mod add-on custom de Wayback to Deci",
  "n3_p3": "Estamos desarrollando un mod adicional propio para añadir a Decimation; incluirá:",
  "n3_li1": "Muchas correcciones de bugs y mejoras (por favor, reporta cualquier bug que conozcas en {bugs} para que podamos arreglarlo).",
  "n3_li2": "Algunas novedades y cambios muy pequeños que siempre hemos querido en Decimation, como demons y gawkers que pueden spawnear, tags de ally visibles desde lejos y alguno más.",
  "n3_li3": "El regreso de algunas cosas de versiones antiguas de Decimation, como el contador de munición en el brazo izquierdo, la información de la radio estéreo y muchas más. Puedes dejar cualquier sugerencia en {sugg}.",
  "n3_h4": "Redes sociales",
  "n3_p4": "Hemos abierto nuestros canales en TikTok, YouTube e Instagram; pronto los encontrarás en nuestra web (también puedes encontrar nuestras fichas en Discord.me, Planet Minecraft, MinecraftServers.org, Minecraft IP List, Discord Bot List y Discords.com) o simplemente buscándolos en las plataformas.",
  "n3_p5": "Si tienes alguna pregunta, no dudes en hacerla en {ask}",
  "nav_status": "Estado",
  "st_wip": "En progreso",
  "st_ready": "Listo",
  "st_todo": "Aún no empezado",
  "st_todo_note": "(incluye cambios menores o muy pequeños, cambios masivos y construcciones desde cero)",
  "st_map": "Mapa: Builds/Zones/Turfs"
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
  "news1_title": "نبحث عن بنّائين (Builders)",
  "news1_intro": "مرحبًا بالجميع، نبحث حاليًا عن بنّائين جدد لتسريع إعادة بناء Bukovka.",
  "news2_title": "Wayback to Deci X Requiem: فرصة شراكة",
  "news2_body": "نناقش حاليًا شراكة مع فريق Requiem، والهدف منها التعاون لإعادة تجربة Decimation الأصلية (OG). يوجد الآن استطلاع في سيرفر Discord الخاص بـ Requiem يمكنك فيه الاختيار بين:\n\n1. التعاون المشترك لإعادة تجربة Decimation القديمة معًا، بما في ذلك خريطتا Bukovka و New York City!\n2. أن يطوّر Requiem مودًا جديدًا تمامًا.\n\nألقِ نظرة وصوّت لما تفضّله! {requiem} سنواصل العمل على هذا المشروع أيًّا كانت نتيجة الاستطلاع.",
  "page_community": "وسائل التواصل والمجتمع وقوائم السيرفرات",
  "social_label": "وسائل التواصل الاجتماعي",
  "n3_title": "تحديث وأخبار",
  "n3_intro": "مرحبًا {everyone}، شهر نوفمبر يوشك على الانتهاء وأردت أن أطلعكم على مستجدات تطوير المشروع.",
  "n3_h1": "تم رفض الشراكة مع Requiem",
  "n3_p1": "رفض فريق Requiem مقترح التعاون لإعادة Decimation القديمة.",
  "n3_h2": "حالة بناء Bukovka",
  "n3_p2": "بخصوص تقدّم البناء في خريطة Bukovka، أنجزنا نحو 40% من الخريطة. وإذا أضفنا المناطق التي ما زالت قيد البناء، فإن نحو ثلثي الخريطة منجز أو قيد العمل. لا نستطيع تحديد موعد الافتتاح بعد، لكننا نأمل أن نتمكن من الإطلاق بحلول يناير. يمكنك متابعة التقدّم {a}من هنا{/a}.",
  "n3_h3": "تطوير مود الإضافة الخاص بـ Wayback to Deci",
  "n3_p3": "نعمل على تطوير مود إضافي خاص بنا يُضاف إلى Decimation، وسيتضمن:",
  "n3_li1": "إصلاحات كثيرة للأخطاء (Bugs) وتحسينات (يُرجى الإبلاغ عن أي خطأ تعرفه في {bugs} حتى نتمكن من إصلاحه).",
  "n3_li2": "بعض الإضافات والتغييرات الصغيرة جدًا التي لطالما أردناها في Decimation، مثل إمكانية ظهور الـ demons والـ gawkers، وعلامات الحلفاء (ally) التي تُرى من بعيد، وغير ذلك.",
  "n3_li3": "عودة بعض الأشياء من إصدارات Decimation القديمة، مثل عدّاد الذخيرة على الذراع اليسرى ومعلومات الراديو وغيرها الكثير. يمكنك تقديم أي اقتراح في {sugg}.",
  "n3_h4": "وسائل التواصل الاجتماعي",
  "n3_p4": "افتتحنا قنواتنا على TikTok و YouTube و Instagram، وستجدها قريبًا على موقعنا (يمكنك أيضًا العثور على صفحاتنا في Discord.me و Planet Minecraft و MinecraftServers.org و Minecraft IP List و Discord Bot List و Discords.com) أو بالبحث عنها مباشرة على المنصات.",
  "n3_p5": "إن كانت لديك أي أسئلة، فلا تتردد في طرحها في {ask}",
  "nav_status": "الحالة",
  "st_wip": "قيد العمل",
  "st_ready": "جاهز",
  "st_todo": "لم يبدأ بعد",
  "st_todo_note": "(يشمل التغييرات البسيطة أو الطفيفة جدًا، والتغييرات الكبيرة، والبناء من الصفر)",
  "st_map": "الخريطة: Builds/Zones/Turfs"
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
  "news1_title": "ビルダー募集中",
  "news1_intro": "みなさん、こんにちは。Bukovkaの再建をスピードアップするため、新しいビルダーを募集しています。",
  "news2_title": "Wayback to Deci X Requiem：パートナーシップの可能性",
  "news2_body": "現在、Requiemチームとのパートナーシップについて話し合っています。協力してOGのDecimation体験を取り戻すことが目的です。RequiemのDiscordサーバーではアンケートを実施中で、次のどちらかを選べます：\n\n1. BukovkaとNew York Cityのマップを含め、昔のDecimation体験を一緒に取り戻すための共同コラボレーション！\n2. Requiemによる完全新作modの開発。\n\nぜひチェックして、好きなほうに投票してください！ {requiem} アンケートの結果にかかわらず、このプロジェクトは続けていきます。",
  "page_community": "SNS・コミュニティ＆サーバーリスト",
  "social_label": "SNS",
  "n3_title": "アップデート＆ニュース",
  "n3_intro": "{everyone} みなさん、こんにちは。11月も終わりに近づいてきたので、プロジェクトの開発状況をお知らせします。",
  "n3_h1": "Requiemとのパートナーシップは見送りとなりました",
  "n3_p1": "Requiemチームは、昔のDecimationを取り戻すためのコラボレーションの提案を辞退しました。",
  "n3_h2": "Bukovkaの建築状況",
  "n3_p2": "Bukovkaマップの建築の進み具合ですが、マップ全体の約40%が完成しました。建築中のエリアを含めると、マップの約3分の2が完成済みまたは作業中です。オープン日はまだお伝えできませんが、1月までにはリリースできればと考えています。進捗は{a}こちら{/a}で確認できます。",
  "n3_h3": "Wayback to Deci独自のアドオンmodの開発",
  "n3_p3": "Decimationに追加する独自の追加modを開発しています。内容は次のとおりです：",
  "n3_li1": "多数のバグ修正と改善（知っているバグがあれば、修正できるよう {bugs} で報告してください）。",
  "n3_li2": "Decimationにずっと欲しいと思っていた、ごく小さな新要素や変更。たとえばデーモンやgawkerのスポーン、遠くからでも見えるallyタグなどです。",
  "n3_li3": "昔のDecimationバージョンにあった要素の復活。左腕の残弾カウンターやラジオの情報表示などです。提案は {sugg} でいつでも受け付けています。",
  "n3_h4": "ソーシャルメディア",
  "n3_p4": "TikTok、YouTube、Instagramにソーシャルメディアのチャンネルを開設しました。近いうちに公式サイトにも掲載します（Discord.me、Planet Minecraft、MinecraftServers.org、Minecraft IP List、Discord Bot List、Discords.comにも掲載されています）。各プラットフォームで検索しても見つかります。",
  "n3_p5": "質問があれば、遠慮なく {ask} で聞いてください",
  "nav_status": "ステータス",
  "st_wip": "作業中",
  "st_ready": "完成",
  "st_todo": "未着手",
  "st_todo_note": "（小さな変更やごくわずかな変更、大規模な変更、ゼロからの建築を含みます）",
  "st_map": "マップ：Builds/Zones/Turfs"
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
  "news1_title": "我们正在招募 Builder",
  "news1_intro": "大家好，我们正在招募新的 Builder，以加快 Bukovka 的重建进度。",
  "news2_title": "Wayback to Deci X Requiem：合作机会",
  "news2_body": "我们正在与 Requiem 团队商讨合作，目标是携手把 OG Decimation 体验带回来。Requiem 的 Discord 服务器上目前有一个投票，你可以在以下两项中选择：\n\n1. 双方联合协作，一起带回旧版 Decimation 体验，包括 Bukovka 和 New York City 地图！\n2. Requiem 开发一个全新的模组。\n\n请去看看并投给你更喜欢的选项！ {requiem} 无论投票结果如何，我们都会继续推进这个项目。",
  "page_community": "社交媒体、社区与服务器列表",
  "social_label": "社交媒体",
  "n3_title": "更新与消息",
  "n3_intro": "{everyone} 大家好，十一月即将结束，我想向大家同步一下项目的开发进展。",
  "n3_h1": "与 Requiem 的合作已被拒绝",
  "n3_p1": "Requiem 团队拒绝了合作带回旧版 Decimation 的提议。",
  "n3_h2": "Bukovka 建造进度",
  "n3_p2": "说到 Bukovka 地图的建造进度，我们已完成地图的约 40%。如果加上正在建造的区域，大约 2/3 的地图已完成或正在进行中。目前还无法给出开服日期，但我们希望能在一月前发布。你可以在{a}这里{/a}查看进度。",
  "n3_h3": "Wayback to Deci 自制附加模组的开发",
  "n3_p3": "我们正在开发一个自己的附加模组，用于配合 Decimation；它将包含：",
  "n3_li1": "大量 Bug 修复和改进（请在 {bugs} 反馈你知道的任何 Bug，方便我们修复）。",
  "n3_li2": "一些我们一直希望 Decimation 拥有的小新增和小改动，例如可以生成的恶魔（demon）和 gawker、远处也能看到的盟友（ally）标签，等等。",
  "n3_li3": "旧版 Decimation 中一些内容的回归，例如左臂上的弹药计数器、收音机的信息显示等等。欢迎在 {sugg} 提出任何建议。",
  "n3_h4": "社交媒体",
  "n3_p4": "我们已在 TikTok、YouTube 和 Instagram 开设了社交媒体账号；很快就能在我们的网站上找到它们（你也可以在 Discord.me、Planet Minecraft、MinecraftServers.org、Minecraft IP List、Discord Bot List 和 Discords.com 上找到我们的页面），或者直接在各平台上搜索。",
  "n3_p5": "如果你有任何问题，欢迎在 {ask} 提问",
  "nav_status": "状态",
  "st_wip": "进行中",
  "st_ready": "已完成",
  "st_todo": "尚未开始",
  "st_todo_note": "（包括细微或极小的改动、大规模改动以及从零开始的建造）",
  "st_map": "地图：Builds/Zones/Turfs"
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
