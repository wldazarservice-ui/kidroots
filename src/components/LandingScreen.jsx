import { useEffect, useMemo, useState } from 'react'
import { COUNTRIES, REGIONS } from '../data/countries'
import { PLANS, DAILY_FREE_CHAPTERS, giftPromo, withGiftPrice, GIFT_PRICE, GIFT_PRICE_FULL } from '../premium'
import { track } from '../track'
import { defaultLevelForAge } from '../levels'
import LangPicker from './LangPicker'
import LegalFooter from './LegalFooter'
import SchoolsPage from './SchoolsPage'
import { openGift, pendingGift } from './Gift'
import Snow from './Snow'
import { useTreasure, treasureTxt } from '../treasure'
import { isXmas } from '../season'

// Page « À venir » : ce qui marche aujourd'hui et ce sur quoi on travaille, dit en toute transparence
const SOON_TXT = {
  fr: { title: 'Ce qui arrive bientôt', intro: 'Nous construisons Mokalibo avec les familles. Voici, en toute transparence, ce qui fonctionne aujourd’hui et ce sur quoi nous travaillons.', now: 'En cours', planned: 'Prévu', idea: 'Avec vous',
    voice_t: '🔊 Une vraie voix de conteur', voice: 'Aujourd’hui, la lecture à voix haute utilise la voix installée sur votre téléphone, votre tablette ou votre ordinateur. Sa qualité dépend donc de l’appareil : sur certains, elle peut sembler un peu robotique. Nous travaillons à une voix plus humaine et agréable, la même sur tous les appareils.',
    voice_tip: '💡 En attendant, sur iPhone ou iPad : installez une voix « Améliorée » (Réglages → Accessibilité → Contenu énoncé → Voix → Français). Mokalibo la choisit automatiquement.',
    terr_t: '🗺️ Les territoires et les îles du monde', terr: 'Groenland, Polynésie, La Réunion, Taïwan… les territoires marqués « Bientôt » sur la carte auront aussi leurs histoires.',
    ideas_t: '💬 Vos idées', ideas: 'Un pays à ajouter, une idée, quelque chose qui ne marche pas ? Écrivez-nous : nous lisons chaque message.', ideas_btn: 'Nous écrire' },
  en: { title: 'Coming soon', intro: 'We are building Mokalibo together with families. Here is, in full transparency, what works today and what we are working on.', now: 'In progress', planned: 'Planned', idea: 'With you',
    voice_t: '🔊 A real storyteller voice', voice: 'Today, reading aloud uses the voice installed on your phone, tablet or computer. Its quality depends on the device: on some, it may sound a little robotic. We are working on a more human and pleasant voice, the same on every device.',
    voice_tip: '💡 Meanwhile, on iPhone or iPad: install an “Enhanced” voice (Settings → Accessibility → Spoken Content → Voices). Mokalibo picks it automatically.',
    terr_t: '🗺️ Territories and islands of the world', terr: 'Greenland, Polynesia, Réunion, Taiwan… the territories marked “Soon” on the map will get their stories too.',
    ideas_t: '💬 Your ideas', ideas: 'A country to add, an idea, something that doesn’t work? Write to us: we read every message.', ideas_btn: 'Write to us' },
  de: { title: 'Was bald kommt', intro: 'Wir entwickeln Mokalibo gemeinsam mit Familien. Hier ganz offen: was heute funktioniert und woran wir arbeiten.', now: 'In Arbeit', planned: 'Geplant', idea: 'Mit euch',
    voice_t: '🔊 Eine echte Erzählerstimme', voice: 'Zum Vorlesen nutzt Mokalibo heute die Stimme, die auf eurem Handy, Tablet oder Computer installiert ist. Die Qualität hängt also vom Gerät ab: Auf manchen klingt sie etwas roboterhaft. Wir arbeiten an einer menschlicheren, angenehmen Stimme, die auf allen Geräten gleich klingt.',
    voice_tip: '💡 Bis dahin auf iPhone oder iPad: eine „Erweiterte“ Stimme installieren (Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen). Mokalibo wählt sie automatisch.',
    terr_t: '🗺️ Gebiete und Inseln der Welt', terr: 'Grönland, Polynesien, Réunion, Taiwan… die Gebiete, die auf der Karte mit „Bald“ markiert sind, bekommen auch ihre Geschichten.',
    ideas_t: '💬 Eure Ideen', ideas: 'Ein Land, das fehlt, eine Idee, etwas funktioniert nicht? Schreibt uns: Wir lesen jede Nachricht.', ideas_btn: 'Schreibt uns' },
  pt: { title: 'O que vem aí', intro: 'Construímos o Mokalibo com as famílias. Aqui, com toda a transparência, o que funciona hoje e aquilo em que estamos a trabalhar.', now: 'Em curso', planned: 'Previsto', idea: 'Convosco',
    voice_t: '🔊 Uma verdadeira voz de contador de histórias', voice: 'Hoje, a leitura em voz alta usa a voz instalada no telemóvel, tablet ou computador. A qualidade depende do aparelho: em alguns, pode soar um pouco robótica. Estamos a trabalhar numa voz mais humana e agradável, igual em todos os aparelhos.',
    voice_tip: '💡 Entretanto, no iPhone ou iPad: instale uma voz “Melhorada” (Definições → Acessibilidade → Conteúdo falado → Vozes). O Mokalibo escolhe-a automaticamente.',
    terr_t: '🗺️ Os territórios e as ilhas do mundo', terr: 'Gronelândia, Polinésia, Reunião, Taiwan… os territórios marcados “Em breve” no mapa também terão as suas histórias.',
    ideas_t: '💬 As vossas ideias', ideas: 'Um país a acrescentar, uma ideia, algo que não funciona? Escrevam-nos: lemos todas as mensagens.', ideas_btn: 'Escrever-nos' },
  ar: { title: 'ما سيأتي قريبًا', intro: 'نبني Mokalibo مع العائلات. إليكم بكل شفافية ما يعمل اليوم وما نعمل عليه.', now: 'قيد العمل', planned: 'مخطط', idea: 'معكم',
    voice_t: '🔊 صوت راوٍ حقيقي', voice: 'اليوم، تستخدم القراءة بصوت عالٍ الصوت المثبّت على هاتفكم أو جهازكم اللوحي أو حاسوبكم. لذلك تختلف الجودة حسب الجهاز، وقد يبدو الصوت آليًا قليلًا على بعضها. نعمل على صوت أكثر إنسانية ولطفًا، هو نفسه على كل الأجهزة.',
    voice_tip: '💡 في الأثناء، على iPhone أو iPad: ثبّتوا صوتًا «محسّنًا» (الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات). يختاره Mokalibo تلقائيًا.',
    terr_t: '🗺️ أقاليم وجزر العالم', terr: 'غرينلاند، بولينيزيا، لا ريونيون، تايوان… الأقاليم المعلَّمة «قريبًا» على الخريطة ستحصل أيضًا على قصصها.',
    ideas_t: '💬 أفكاركم', ideas: 'دولة تريدون إضافتها، فكرة، أو شيء لا يعمل؟ راسلونا: نقرأ كل رسالة.', ideas_btn: 'راسلونا' },
}

const GIFT_TXT = {
  fr: { title: 'Offrir Mokalibo', sub: 'Un cadeau qui dure toute l’année : 195 pays, des histoires vraies lues à voix haute, des quiz et des jeux. Pour les enfants de 4 à 12 ans, sans publicité.', points: ['🎁 1 an de Formule Famille (jusqu’à 5 enfants) · 14,99 €', '⚡ Code cadeau reçu tout de suite après le paiement', '🖨️ Jolie carte à imprimer ou à envoyer par WhatsApp', '👵 Idéal pour les grands-parents, parrains et marraines', '💛 5 % vont à la protection de l’enfance'], cta: '🎁 Offrir Mokalibo · 14,99 €', note: 'Paiement unique, sans abonnement · valable 3 ans' },
  en: { title: 'Give Mokalibo', sub: 'A gift that lasts all year: 195 countries, true stories read aloud, quizzes and games. For children aged 4 to 12, no ads.', points: ['🎁 1 year of the Family Plan (up to 5 children) · €14.99', '⚡ Gift code right after payment', '🖨️ A lovely card to print or send on WhatsApp', '👵 Perfect for grandparents and godparents', '💛 5% goes to child protection'], cta: '🎁 Give Mokalibo · €14.99', note: 'One-time payment, no subscription · valid for 3 years' },
  de: { title: 'Mokalibo verschenken', sub: 'Ein Geschenk, das das ganze Jahr hält: 195 Länder, wahre Geschichten zum Vorlesen, Quiz und Spiele. Für Kinder von 4 bis 12, ohne Werbung.', points: ['🎁 1 Jahr Familien-Abo (bis zu 5 Kinder) · 14,99 €', '⚡ Geschenkcode sofort nach der Zahlung', '🖨️ Schöne Karte zum Ausdrucken oder per WhatsApp', '👵 Ideal für Großeltern, Paten und Patinnen', '💛 5 % gehen an den Kinderschutz'], cta: '🎁 Mokalibo verschenken · 14,99 €', note: 'Einmalzahlung, kein Abo · 3 Jahre gültig' },
  pt: { title: 'Oferecer Mokalibo', sub: 'Um presente que dura o ano todo: 195 países, histórias verdadeiras lidas em voz alta, quizzes e jogos. Para crianças dos 4 aos 12 anos, sem publicidade.', points: ['🎁 1 ano do Plano Família (até 5 crianças) · 14,99 €', '⚡ Código de presente logo após o pagamento', '🖨️ Um cartão bonito para imprimir ou enviar por WhatsApp', '👵 Ideal para avós, padrinhos e madrinhas', '💛 5 % vão para a proteção da infância'], cta: '🎁 Oferecer Mokalibo · 14,99 €', note: 'Pagamento único, sem assinatura · válido 3 anos' },
  ar: { title: 'أهدِ Mokalibo', sub: 'هدية تدوم طوال العام: 195 دولة، وقصص حقيقية تُقرأ بصوت عالٍ، واختبارات وألعاب. للأطفال من 4 إلى 12 سنة، بدون إعلانات.', points: ['🎁 سنة كاملة من باقة العائلة (حتى 5 أطفال) · 14,99 €', '⚡ رمز الهدية فور الدفع', '🖨️ بطاقة جميلة للطباعة أو للإرسال عبر واتساب', '👵 مثالية للأجداد والعرّابين', '💛 5 % تذهب لحماية الطفولة'], cta: '🎁 أهدِ Mokalibo · 14,99 €', note: 'دفعة واحدة، بدون اشتراك · صالحة 3 سنوات' },
}
import { TText } from '../useTranslated'
import { useReveal } from '../useReveal'
import { referralCode, fromSocial } from '../track'
import { REVIEWS } from '../data/reviews'
import { t } from '../i18n'
import { openSupport } from '../support'
import { countryName } from '../names'

const INK = '#1A2A4F'
const FONT_TITLE = 'Fredoka, Nunito, sans-serif'

// Textes de la page de presentation (fr / en / de ; les autres langues utilisent l'anglais)
const TXT = {
  fr: {
    login: 'Se connecter',
    h1: "L'histoire du monde, racontée aux enfants",
    h1_sub: 'Des histoires vraies, des quiz et une voix qui lit tout à voix haute. {n} pays, 3 niveaux de lecture, de 4 à 12 ans.',
    try: '▶ Commencer gratuitement',
    try_note: '🎁 30 chapitres offerts · 🎮 jeux en illimité',
    have_account: "J'ai déjà un compte → Se connecter",
    reassure: ['🎁 Gratuit : 30 chapitres par enfant (3 par jour), et les jeux en illimité', '⭐ Tout illimité avec la Formule Famille : 1,99 €/mois ou 14,99 €/an'],
    rev_kicker: 'Ils ont essayé',
    rev_title: 'Ce qu’en disent les parents',
    rev_voice: '🎙️ Message vocal retranscrit',
    social: '👋 Bienvenue ! 3 jours d’accès illimité offerts à ta famille',
    cont: '▶ Continuer avec {name}',
    signup: 'Créer un compte parent',
    proof: ['🚫 Sans publicité', '🔒 Sans traceur', '🇪🇺 Conforme RGPD', '💛 Pour la protection de l’enfance'],
    story_kicker: 'Pourquoi Mokalibo ?',
    story_q: '« Papa, c’est où le Mali ? »',
    story_text: "Un soir, mon fils m'a posé cette question. J'ai cherché une app qui raconte aux enfants l'histoire des pays, avec leurs héros, leurs dates et leurs cultures, et pas seulement celle de l'Europe. Je ne l'ai pas trouvée. Alors je l'ai créée.",
    story_sign: 'Walid, papa et créateur de Mokalibo',
    team_kicker: 'L’équipe',
    team_title: 'Les visages derrière Mokalibo',
    team: [
      ['👨🏾‍💻', 'Walid Azar', 'Fondateur', 'Il a créé l’application et continue de la faire grandir : nouveaux pays, nouvelles histoires, nouveaux jeux.'],
      ['👩🏾‍💼', 'Rokiatou Traoré', 'Directrice promotrice', 'Elle fait connaître Mokalibo auprès des familles, des écoles et des associations.'],
      ['👩🏽‍💼', 'Melissa Azar', 'Directrice promotrice', 'Elle fait connaître Mokalibo auprès des familles, des écoles et des associations.'],
    ],
    mission_slogan: 'Apprendre le monde, protéger les enfants.',
    mission_text: '5 % de chaque abonnement sont reversés à des associations de protection de l’enfance, chaque trimestre. Le reste fait vivre et grandir l’application : serveurs, nouvelles histoires, nouveaux pays.',
    mission_kicker: 'Notre engagement',
    how_title: 'Comment ça marche ?',
    how: [
      ['🌍', 'Choisis un pays', '{n} pays sur 5 continents, avec un guide enfant de chaque pays.'],
      ['📖', 'Découvre son histoire', 'Des cartes illustrées avec des dates, des personnages et des anecdotes, lues à voix haute.'],
      ['🛂', 'Remplis ton passeport', 'Un quiz à chaque chapitre, un tampon pour chaque pays terminé, des badges et des jeux pour gagner des étoiles.'],
    ],
    feat_title: 'Pensé pour les enfants… et pour les parents',
    feats: [
      ['📚', '3 niveaux de lecture', 'Petit explorateur (4-5 ans), Explorateur (6-7 ans), Grand explorateur (8-12 ans) avec des histoires longues et datées.'],
      ['🔊', 'Voix off', 'Chaque histoire et chaque question peuvent être lues à voix haute.'],
      ['🗣️', '3 langues', 'Français, anglais et allemand, et d’autres langues bientôt.'],
      ['📊', 'Espace parents', 'Temps passé et pays explorés, pour chaque enfant.'],
      ['🛂', 'Passeport et badges', 'Un tampon pour chaque pays terminé et des badges à collectionner.'],
      ['🗺️', 'Carte et chasse au trésor', 'Une carte du monde interactive pour retrouver les pays en jouant.'],
      ['🦊', 'Animaux et monuments', "L'animal de chaque pays, comment le protéger, et des énigmes sur les monuments."],
      ['🧩', 'Jeux de logique', 'Memory des drapeaux et quiz « Qui habite où ? ».'],
      ['👧', 'Toute la famille', "Jusqu'à 5 enfants et 5 appareils, chacun avec sa progression."],
      ['📱', 'Téléphone, tablette, ordi', "S'installe comme une app, sans store, et fonctionne hors-ligne."],
    ],
    countries_title: '{n} pays à explorer',
    countries_sub: 'Tous les pays du monde arrivent, chaque semaine de nouveaux.',
    price_title: 'Des prix simples, sans surprise',
    free_name: 'Gratuit',
    free_items: ['Tous les pays', '30 chapitres gratuits par enfant (3 par jour)', 'Les 3 niveaux, voix off et quiz', 'Jeux illimités', 'Carte du monde et passeport'],
    free_cta: 'Essayer maintenant',
    full_name: 'Formule Famille',
    launch: 'Le plus choisi',
    per_year: '/ an', per_month: '/ mois', or_month: 'ou {p} par mois', once: 'résiliable à tout moment',
    full_items: ['Histoires illimitées, tous les jours', 'Les {n} pays et tous les nouveaux', 'Tous les tampons et badges du passeport', '5 enfants · 5 appareils', 'Statistiques parents'],
    full_cta: 'Essai gratuit 3 jours',
    full_note: '3 jours gratuits, puis abonnement automatique. Résiliez avant la fin de l’essai : 0 € à payer.',
    trial_badge: '🎁 3 jours offerts',
    faq_title: 'Questions fréquentes',
    faq: [
      ['Où va l’argent des abonnements ?', '5 % de chaque abonnement sont reversés à des associations de protection de l’enfance, chaque trimestre. Les 95 % restants financent l’application : serveurs, nouvelles histoires, nouveaux pays.'],
      ['Comment marche l’essai de 3 jours ?', 'Vous profitez de la Formule Famille complète pendant 3 jours sans payer. À la fin de l’essai, l’abonnement choisi démarre automatiquement. Vous pouvez résilier en deux clics avant la fin : vous ne payez rien.'],
      ['C’est vraiment gratuit ?', 'Oui, pour bien découvrir : chaque enfant peut lire 30 chapitres gratuits (3 par jour maximum), dans les pays de son choix, et jouer aux jeux sans limite. Ensuite, la Formule Famille débloque les quelque 1 000 chapitres pour 5 enfants.'],
      ['Comment résilier ?', 'En deux clics, dans l’app (« Mon abonnement ») ou sur la page « Verträge hier kündigen ». L’accès reste actif jusqu’à la fin de la période payée.'],
      ['Pour quel âge ?', 'De 4 à 12 ans. Vous choisissez un niveau de lecture pour chaque enfant, et vous pouvez le changer à tout moment.'],
      ['Mon enfant ne sait pas encore lire.', 'Pas de souci : l’app peut lire à voix haute toutes les histoires et toutes les questions.'],
      ['Sur quels appareils ?', 'Téléphone, tablette et ordinateur, dans le navigateur. Vous pouvez aussi l’installer sur l’écran d’accueil, sans passer par un store.'],
      ['Et les données de mon enfant ?', 'Nous demandons seulement un prénom (ou un surnom) et un âge. Pas de publicité, pas de traceur, aucune donnée vendue. Vous pouvez supprimer le compte à tout moment.'],
      ['Faut-il un compte pour essayer ?', 'Vous pouvez écouter une histoire de démonstration sans compte. Pour jouer, il suffit d’un compte parent gratuit, créé en 1 clic avec Google ou avec votre e-mail, sans carte bancaire. Il garde la progression de chaque enfant sur tous vos appareils.'],
    ],
    final_title: 'Prêt pour le voyage ?',
    final_sub: 'Crée ton compte parent en 1 minute : les 30 premiers chapitres sont offerts.',
    guest_title: 'Qui va explorer ?',
    guest_name: "Prénom de l'enfant",
    guest_age: 'Âge',
    guest_go: "C'est parti ! 🚀",
    guest_note: '🎁 1 histoire complète offerte, sans compte',
    m_hello: 'Salut Lina !',
    m_story: 'Les samouraïs du Japon',
    m_bravo: 'Bravo ! +30 XP',
  },
  en: {
    login: 'Sign in',
    h1: 'World history, told for kids',
    h1_sub: 'True stories, quizzes and a voice that reads everything aloud. {n} countries, 3 reading levels, ages 4 to 12.',
    try: '▶ Start for free',
    try_note: '🎁 30 free chapters · 🎮 unlimited games',
    have_account: 'I already have an account → Sign in',
    reassure: ['🎁 Free: 30 chapters per child (3 a day), plus unlimited games', '⭐ Unlimited with the Family plan: €1.99/month or €14.99/year'],
    rev_kicker: 'They tried it',
    rev_title: 'What parents say',
    rev_voice: '🎙️ Transcribed voice message',
    social: '👋 Welcome! 3 days of unlimited access for your family',
    cont: '▶ Continue with {name}',
    signup: 'Create a parent account',
    proof: ['🚫 No ads', '🔒 No trackers', '🇪🇺 GDPR compliant', '💛 Supporting child protection'],
    story_kicker: 'Why Mokalibo?',
    story_q: '“Dad, where is Mali?”',
    story_text: 'One evening my son asked me this question. I looked for an app that tells children the history of countries, with their heroes, dates and cultures, and not only Europe’s. I couldn’t find one. So I built it.',
    story_sign: 'Walid, dad and creator of Mokalibo',
    team_kicker: 'The team',
    team_title: 'The faces behind Mokalibo',
    team: [
      ['👨🏾‍💻', 'Walid Azar', 'Founder', 'He built the app and keeps it growing: new countries, new stories, new games.'],
      ['👩🏾‍💼', 'Rokiatou Traoré', 'Promotion Director', 'She brings Mokalibo to families, schools and associations.'],
      ['👩🏽‍💼', 'Melissa Azar', 'Promotion Director', 'She brings Mokalibo to families, schools and associations.'],
    ],
    mission_slogan: 'Learn the world, protect children.',
    mission_text: '5% of every subscription goes to child protection charities, every quarter. The rest keeps the app running and growing: servers, new stories, new countries.',
    mission_kicker: 'Our commitment',
    how_title: 'How does it work?',
    how: [
      ['🌍', 'Pick a country', '{n} countries on 5 continents, each with a kid guide from that country.'],
      ['📖', 'Discover its history', 'Illustrated cards with dates, people and fun facts, read aloud.'],
      ['🛂', 'Fill your passport', 'A quiz after every chapter, a stamp for every country finished, badges and games to win stars.'],
    ],
    feat_title: 'Made for kids… and for parents',
    feats: [
      ['📚', '3 reading levels', 'Little explorer (4-5), Explorer (6-7), Great explorer (8-12) with longer, dated stories.'],
      ['🔊', 'Voice-over', 'Every story and every question can be read aloud.'],
      ['🗣️', '3 languages', 'French, English and German, with more languages coming soon.'],
      ['📊', 'Parents area', 'Time spent and countries explored, for each child.'],
      ['🛂', 'Passport and badges', 'A stamp for every country finished and badges to collect.'],
      ['🗺️', 'Map and treasure hunt', 'An interactive world map to find countries while playing.'],
      ['🦊', 'Animals and monuments', "Each country's animal, how to protect it, and monument riddles."],
      ['🧩', 'Logic games', 'Flag memory and the “Who lives where?” quiz.'],
      ['👧', 'The whole family', 'Up to 5 children and 5 devices, each with their own progress.'],
      ['📱', 'Phone, tablet, computer', 'Installs like an app, no store needed, and works offline.'],
    ],
    countries_title: '{n} countries to explore',
    countries_sub: 'Every country in the world is coming, new ones every week.',
    price_title: 'Simple pricing, no surprises',
    free_name: 'Free',
    free_items: ['Every country', '30 free chapters per child (3 a day)', 'All 3 levels, voice-over and quizzes', 'Unlimited games', 'World map and passport'],
    free_cta: 'Try now',
    full_name: 'Family Plan',
    launch: 'Most popular',
    per_year: '/ year', per_month: '/ month', or_month: 'or {p} per month', once: 'cancel anytime',
    full_items: ['Unlimited stories and games, every day', 'All {n} countries and every new one', 'Every passport stamp and badge', '5 children · 5 devices', 'Parent statistics'],
    full_cta: '3-day free trial',
    full_note: '3 days free, then the subscription starts automatically. Cancel before the trial ends: you pay nothing.',
    trial_badge: '🎁 3 days free',
    faq_title: 'Frequently asked questions',
    faq: [
      ['Where does the subscription money go?', '5% of every subscription goes to child protection charities, every quarter. The other 95% pay for the app: servers, new stories, new countries.'],
      ['How does the 3-day trial work?', 'You get the full Family Plan for 3 days without paying. When the trial ends, the plan you chose starts automatically. Cancel in two clicks before the end and you pay nothing.'],
      ['Is it really free?', 'Yes, to get started: every child can read 30 free chapters (up to 3 a day), in any countries, and play the games without limit. Then the Family Plan unlocks all of the roughly 1,000 chapters for 5 children.'],
      ['How do I cancel?', 'In two clicks, in the app (“My subscription”) or on the “Verträge hier kündigen” page. Access stays active until the end of the paid period.'],
      ['What age is it for?', 'Ages 4 to 12. You choose a reading level for each child and can change it at any time.'],
      ['My child cannot read yet.', 'No problem: the app can read every story and every question aloud.'],
      ['Which devices?', 'Phone, tablet and computer, in the browser. You can also add it to your home screen, without any app store.'],
      ['What about my child’s data?', 'We only ask for a first name (or nickname) and an age. No ads, no trackers, no data sold. You can delete the account at any time.'],
      ['Do I need an account to try?', 'You can listen to a demo story without an account. To play, all you need is a free parent account, created in 1 click with Google or with your e-mail, no card needed. It keeps each child’s progress on all your devices.'],
    ],
    final_title: 'Ready for the journey?',
    final_sub: 'Create your parent account in 1 minute: the first 30 chapters are free.',
    guest_title: 'Who is exploring?',
    guest_name: 'Child’s first name',
    guest_age: 'Age',
    guest_go: "Let's go! 🚀",
    guest_note: '🎁 1 full story free, no account needed',
    m_hello: 'Hi Lina!',
    m_story: 'The samurai of Japan',
    m_bravo: 'Well done! +30 XP',
  },
  de: {
    login: 'Anmelden',
    h1: 'Die Geschichte der Welt, für Kinder erzählt',
    h1_sub: 'Wahre Geschichten, Quizze und eine Stimme, die alles vorliest. {n} Länder, 3 Lesestufen, von 4 bis 12 Jahren.',
    try: '▶ Kostenlos starten',
    try_note: '🎁 30 Gratis-Kapitel · 🎮 Spiele unbegrenzt',
    have_account: 'Ich habe schon ein Konto → Anmelden',
    reassure: ['🎁 Kostenlos: 30 Kapitel pro Kind (3 pro Tag), Spiele unbegrenzt', '⭐ Alles unbegrenzt mit dem Familien-Abo: 1,99 €/Monat oder 14,99 €/Jahr'],
    rev_kicker: 'Sie haben es ausprobiert',
    rev_title: 'Das sagen Eltern',
    rev_voice: '🎙️ Abgeschriebene Sprachnachricht',
    social: '👋 Willkommen! 3 Tage unbegrenzter Zugang für deine Familie',
    cont: '▶ Weiter mit {name}',
    signup: 'Elternkonto erstellen',
    proof: ['🚫 Keine Werbung', '🔒 Kein Tracking', '🇪🇺 DSGVO-konform', '💛 Für den Kinderschutz'],
    story_kicker: 'Warum Mokalibo?',
    story_q: '„Papa, wo ist Mali?“',
    story_text: 'Eines Abends stellte mir mein Sohn diese Frage. Ich suchte eine App, die Kindern die Geschichte der Länder erzählt, mit ihren Helden, Daten und Kulturen, und nicht nur die Europas. Ich fand keine. Also habe ich sie selbst gebaut.',
    story_sign: 'Walid, Papa und Gründer von Mokalibo',
    team_kicker: 'Das Team',
    team_title: 'Die Gesichter hinter Mokalibo',
    team: [
      ['👨🏾‍💻', 'Walid Azar', 'Gründer', 'Er hat die App gebaut und lässt sie weiter wachsen: neue Länder, neue Geschichten, neue Spiele.'],
      ['👩🏾‍💼', 'Rokiatou Traoré', 'Leiterin Promotion', 'Sie macht Mokalibo bei Familien, Schulen und Vereinen bekannt.'],
      ['👩🏽‍💼', 'Melissa Azar', 'Leiterin Promotion', 'Sie macht Mokalibo bei Familien, Schulen und Vereinen bekannt.'],
    ],
    mission_slogan: 'Die Welt entdecken, Kinder schützen.',
    mission_text: '5 % jedes Abos spenden wir an Kinderschutz-Organisationen, jedes Quartal. Der Rest finanziert Betrieb und Weiterentwicklung der App: Server, neue Geschichten, neue Länder.',
    mission_kicker: 'Unser Versprechen',
    how_title: 'So funktioniert es',
    how: [
      ['🌍', 'Wähle ein Land', '{n} Länder auf 5 Kontinenten, jeweils mit einem Kinder-Guide aus dem Land.'],
      ['📖', 'Entdecke seine Geschichte', 'Illustrierte Karten mit Daten, Persönlichkeiten und Anekdoten, vorgelesen.'],
      ['🛂', 'Fülle deinen Pass', 'Ein Quiz nach jedem Kapitel, ein Stempel für jedes fertige Land, Abzeichen und Spiele für Sterne.'],
    ],
    feat_title: 'Für Kinder gemacht… und für Eltern',
    feats: [
      ['📚', '3 Lesestufen', 'Kleiner Entdecker (4-5), Entdecker (6-7), Großer Entdecker (8-12) mit längeren Geschichten und Daten.'],
      ['🔊', 'Vorlesefunktion', 'Jede Geschichte und jede Frage kann vorgelesen werden.'],
      ['🗣️', '3 Sprachen', 'Französisch, Englisch und Deutsch – weitere Sprachen folgen.'],
      ['📊', 'Elternbereich', 'Nutzungszeit und entdeckte Länder für jedes Kind.'],
      ['🛂', 'Pass und Abzeichen', 'Ein Stempel für jedes fertige Land und Abzeichen zum Sammeln.'],
      ['🗺️', 'Karte und Schatzsuche', 'Eine interaktive Weltkarte, um Länder spielerisch zu finden.'],
      ['🦊', 'Tiere und Denkmäler', 'Das Tier jedes Landes, wie man es schützt, und Rätsel zu Denkmälern.'],
      ['🧩', 'Logikspiele', 'Flaggen-Memory und das Quiz „Wer wohnt wo?“.'],
      ['👧', 'Die ganze Familie', 'Bis zu 5 Kinder und 5 Geräte, jedes mit eigenem Fortschritt.'],
      ['📱', 'Handy, Tablet, Computer', 'Wie eine App installierbar, ohne Store, auch offline nutzbar.'],
    ],
    countries_title: '{n} Länder zum Entdecken',
    countries_sub: 'Alle Länder der Welt kommen, jede Woche neue.',
    price_title: 'Einfache Preise, ohne Überraschung',
    free_name: 'Kostenlos',
    free_items: ['Alle Länder', '30 kostenlose Kapitel pro Kind (3 pro Tag)', 'Alle 3 Stufen, Vorlesen und Quizze', 'Spiele unbegrenzt', 'Weltkarte und Pass'],
    free_cta: 'Jetzt ausprobieren',
    full_name: 'Familien-Abo',
    launch: 'Am beliebtesten',
    per_year: '/ Jahr', per_month: '/ Monat', or_month: 'oder {p} pro Monat', once: 'jederzeit kündbar',
    full_items: ['Unbegrenzte Geschichten und Spiele, jeden Tag', 'Alle {n} Länder und alle neuen', 'Alle Stempel und Abzeichen im Pass', '5 Kinder · 5 Geräte', 'Statistik für Eltern'],
    full_cta: '3 Tage kostenlos testen',
    full_note: '3 Tage kostenlos, danach startet das Abo automatisch. Vor Ablauf des Tests kündigen: 0 € Kosten.',
    trial_badge: '🎁 3 Tage gratis',
    faq_title: 'Häufige Fragen',
    faq: [
      ['Wohin geht das Geld der Abos?', '5 % jedes Abos spenden wir an Kinderschutz-Organisationen, jedes Quartal. Die übrigen 95 % finanzieren die App: Server, neue Geschichten, neue Länder.'],
      ['Wie funktioniert der 3-Tage-Test?', 'Sie nutzen das komplette Familien-Abo 3 Tage lang kostenlos. Danach startet das gewählte Abo automatisch. Kündigen Sie vor Ablauf mit zwei Klicks, zahlen Sie nichts.'],
      ['Ist es wirklich kostenlos?', 'Ja, zum Kennenlernen: Jedes Kind kann 30 kostenlose Kapitel lesen (höchstens 3 pro Tag), in beliebigen Ländern, und die Spiele unbegrenzt spielen. Danach schaltet das Familien-Abo alle rund 1.000 Kapitel für 5 Kinder frei.'],
      ['Wie kündige ich?', 'Mit zwei Klicks in der App („Mein Abo“) oder über „Verträge hier kündigen“. Der Zugang bleibt bis zum Ende des bezahlten Zeitraums bestehen.'],
      ['Für welches Alter?', 'Von 4 bis 12 Jahren. Sie wählen für jedes Kind eine Lesestufe und können sie jederzeit ändern.'],
      ['Mein Kind kann noch nicht lesen.', 'Kein Problem: Die App liest alle Geschichten und Fragen vor.'],
      ['Auf welchen Geräten?', 'Handy, Tablet und Computer, im Browser. Sie können die App auch ohne Store auf dem Startbildschirm installieren.'],
      ['Und die Daten meines Kindes?', 'Wir fragen nur nach einem Vornamen (oder Spitznamen) und dem Alter. Keine Werbung, kein Tracking, kein Datenverkauf. Sie können das Konto jederzeit löschen.'],
      ['Brauche ich zum Testen ein Konto?', 'Eine Demo-Geschichte können Sie ohne Konto anhören. Zum Spielen genügt ein kostenloses Elternkonto – mit 1 Klick über Google oder mit Ihrer E-Mail, ohne Karte. Es speichert den Fortschritt jedes Kindes auf all Ihren Geräten.'],
    ],
    final_title: 'Bereit für die Reise?',
    final_sub: 'Elternkonto in 1 Minute erstellen: die ersten 30 Kapitel sind gratis.',
    guest_title: 'Wer geht auf Entdeckungsreise?',
    guest_name: 'Vorname des Kindes',
    guest_age: 'Alter',
    guest_go: 'Los geht’s! 🚀',
    guest_note: '🎁 1 ganze Geschichte gratis, ohne Konto',
    m_hello: 'Hallo Lina!',
    m_story: 'Die Samurai Japans',
    m_bravo: 'Super! +30 XP',
  },
  pt: {
    login: 'Entrar',
    h1: 'A história do mundo, contada às crianças',
    h1_sub: 'Histórias verdadeiras, quizzes e uma voz que lê tudo em voz alta. {n} países, 3 níveis de leitura, dos 4 aos 12 anos.',
    try: '▶ Começar grátis',
    try_note: '🎁 30 capítulos grátis · 🎮 jogos ilimitados',
    have_account: 'Já tenho conta → Entrar',
    reassure: ['🎁 Grátis: 30 capítulos por criança (3 por dia), e jogos ilimitados', '⭐ Tudo ilimitado com o Plano Família: 1,99 €/mês ou 14,99 €/ano'],
    rev_kicker: 'Já experimentaram',
    rev_title: 'O que dizem os pais',
    rev_voice: '🎙️ Mensagem de voz transcrita',
    social: '👋 Bem-vindo! 3 dias de acesso ilimitado para a tua família',
    cont: '▶ Continuar com {name}',
    signup: 'Criar conta de pais',
    proof: ['🚫 Sem publicidade', '🔒 Sem rastreadores', '🇪🇺 Conforme o RGPD', '💛 Pela proteção da infância'],
    story_kicker: 'Porquê Mokalibo?',
    story_q: '«Pai, onde fica o Mali?»',
    story_text: 'Uma noite, o meu filho fez-me esta pergunta. Procurei uma app que contasse às crianças a história dos países, com os seus heróis, datas e culturas, e não só a da Europa. Não encontrei. Então criei-a.',
    story_sign: 'Walid, pai e criador do Mokalibo',
    team_kicker: 'A equipa',
    team_title: 'Os rostos por trás do Mokalibo',
    team: [
      ['👨🏾‍💻', 'Walid Azar', 'Fundador', 'Criou a aplicação e continua a fazê-la crescer: novos países, novas histórias, novos jogos.'],
      ['👩🏾‍💼', 'Rokiatou Traoré', 'Diretora de promoção', 'Dá a conhecer o Mokalibo às famílias, escolas e associações.'],
      ['👩🏽‍💼', 'Melissa Azar', 'Diretora de promoção', 'Dá a conhecer o Mokalibo às famílias, escolas e associações.'],
    ],
    mission_slogan: 'Aprender o mundo, proteger as crianças.',
    mission_text: '5 % de cada assinatura vão para associações de proteção da infância, todos os trimestres. O resto mantém a app viva e a crescer: servidores, novas histórias, novos países.',
    mission_kicker: 'O nosso compromisso',
    how_title: 'Como funciona?',
    how: [
      ['🌍', 'Escolhe um país', '{n} países em 5 continentes, cada um com um guia criança desse país.'],
      ['📖', 'Descobre a sua história', 'Cartões ilustrados com datas, personagens e curiosidades, lidos em voz alta.'],
      ['🛂', 'Preenche o passaporte', 'Um quiz em cada capítulo, um carimbo por cada país terminado, medalhas e jogos para ganhar estrelas.'],
    ],
    feat_title: 'Pensado para as crianças… e para os pais',
    feats: [
      ['📚', '3 níveis de leitura', 'Pequeno explorador (4-5), Explorador (6-7), Grande explorador (8-12) com histórias mais longas e datadas.'],
      ['🔊', 'Voz off', 'Cada história e cada pergunta podem ser lidas em voz alta.'],
      ['🗣️', 'Várias línguas', 'Português, francês, inglês e alemão.'],
      ['📊', 'Espaço dos pais', 'Tempo passado e países explorados, para cada criança.'],
      ['🛂', 'Passaporte e medalhas', 'Um carimbo por cada país terminado e medalhas para colecionar.'],
      ['🗺️', 'Mapa e caça ao tesouro', 'Um mapa-múndi interativo para encontrar os países a jogar.'],
      ['🦊', 'Animais e monumentos', 'O animal de cada país, como protegê-lo, e enigmas sobre os monumentos.'],
      ['🧩', 'Jogos de lógica', 'Memória das bandeiras e o quiz «Quem vive onde?».'],
      ['👧', 'Toda a família', 'Até 5 crianças e 5 dispositivos, cada uma com o seu progresso.'],
      ['📱', 'Telemóvel, tablet, computador', 'Instala-se como uma app, sem loja, e funciona offline.'],
    ],
    countries_title: '{n} países para explorar',
    countries_sub: 'Todos os países do mundo, com novidades todas as semanas.',
    price_title: 'Preços simples, sem surpresas',
    free_name: 'Grátis',
    free_items: ['Todos os países', '30 capítulos grátis por criança (3 por dia)', 'Os 3 níveis, voz off e quizzes', 'Jogos ilimitados', 'Mapa-múndi e passaporte'],
    free_cta: 'Experimentar agora',
    full_name: 'Plano Família',
    launch: 'O mais escolhido',
    per_year: '/ ano', per_month: '/ mês', or_month: 'ou {p} por mês', once: 'cancela quando quiseres',
    full_items: ['Histórias ilimitadas, todos os dias', 'Os {n} países e todos os novos', 'Todos os carimbos e medalhas do passaporte', '5 crianças · 5 dispositivos', 'Estatísticas para os pais'],
    full_cta: 'Teste grátis de 3 dias',
    full_note: '3 dias grátis, depois a assinatura começa automaticamente. Cancela antes do fim do teste: não pagas nada.',
    trial_badge: '🎁 3 dias grátis',
    faq_title: 'Perguntas frequentes',
    faq: [
      ['Para onde vai o dinheiro das assinaturas?', '5 % de cada assinatura vão para associações de proteção da infância, todos os trimestres. Os outros 95 % financiam a app: servidores, novas histórias, novos países.'],
      ['Como funciona o teste de 3 dias?', 'Tens o Plano Família completo durante 3 dias sem pagar. No fim do teste, a assinatura escolhida começa automaticamente. Podes cancelar em dois cliques antes do fim e não pagas nada.'],
      ['É mesmo grátis?', 'Sim, para conhecer: cada criança pode ler 30 capítulos grátis (até 3 por dia), nos países que quiser, e jogar os jogos sem limite. Depois, o Plano Família desbloqueia os cerca de 1 000 capítulos para 5 crianças.'],
      ['Como cancelo?', 'Em dois cliques, na app («A minha assinatura») ou na página «Verträge hier kündigen». O acesso continua ativo até ao fim do período pago.'],
      ['Para que idade?', 'Dos 4 aos 12 anos. Escolhes um nível de leitura para cada criança e podes mudá-lo a qualquer momento.'],
      ['O meu filho ainda não sabe ler.', 'Não há problema: a app pode ler em voz alta todas as histórias e todas as perguntas.'],
      ['Em que dispositivos?', 'Telemóvel, tablet e computador, no navegador. Também podes instalá-la no ecrã inicial, sem passar por uma loja.'],
      ['E os dados do meu filho?', 'Pedimos apenas um nome (ou alcunha) e uma idade. Sem publicidade, sem rastreadores, nenhum dado vendido. Podes apagar a conta a qualquer momento.'],
      ['Preciso de conta para experimentar?', 'Podes ouvir uma história de demonstração sem conta. Para jogar, basta uma conta de pais grátis, criada em 1 clique com Google ou com o teu e-mail, sem cartão. Guarda o progresso de cada criança em todos os teus dispositivos.'],
    ],
    final_title: 'Pronto para a viagem?',
    final_sub: 'Cria a tua conta de pais em 1 minuto: os 30 primeiros capítulos são grátis.',
    guest_title: 'Quem vai explorar?',
    guest_name: 'Nome da criança',
    guest_age: 'Idade',
    guest_go: 'Vamos! 🚀',
    guest_note: '🎁 1 história completa grátis, sem conta',
    m_hello: 'Olá Lina!',
    m_story: 'Os samurais do Japão',
    m_bravo: 'Boa! +30 XP',
  },
  ar: {
    login: 'تسجيل الدخول',
    h1: 'تاريخ العالم، يُحكى للأطفال',
    h1_sub: 'قصص حقيقية واختبارات وصوت يقرأ كل شيء بصوت عالٍ. {n} دولة، 3 مستويات للقراءة، من 4 إلى 12 سنة.',
    try: '▶ ابدأ مجانًا',
    try_note: '🎁 30 فصلًا مجانيًا · 🎮 ألعاب بلا حدود',
    have_account: 'لدي حساب بالفعل ← تسجيل الدخول',
    reassure: ['🎁 مجانًا: 30 فصلًا لكل طفل (3 يوميًا)، والألعاب بلا حدود', '⭐ كل شيء بلا حدود مع باقة العائلة: 1,99 € شهريًا أو 14,99 € سنويًا'],
    rev_kicker: 'لقد جرّبوه',
    rev_title: 'ماذا يقول الآباء والأمهات',
    rev_voice: '🎙️ رسالة صوتية مكتوبة',
    social: '👋 أهلًا بك! 3 أيام من الوصول غير المحدود لعائلتك',
    cont: '▶ المتابعة مع {name}',
    signup: 'إنشاء حساب أولياء الأمور',
    proof: ['🚫 بدون إعلانات', '🔒 بدون تتبّع', '🇪🇺 متوافق مع اللائحة الأوروبية لحماية البيانات', '💛 لدعم حماية الطفولة'],
    story_kicker: 'لماذا Mokalibo؟',
    story_q: '«بابا، أين تقع مالي؟»',
    story_text: 'في إحدى الأمسيات سألني ابني هذا السؤال. بحثت عن تطبيق يحكي للأطفال تاريخ الدول، بأبطالها وتواريخها وثقافاتها، وليس تاريخ أوروبا فقط. لم أجده، فصنعته بنفسي.',
    story_sign: 'وليد، أب ومؤسس Mokalibo',
    team_kicker: 'الفريق',
    team_title: 'الوجوه وراء Mokalibo',
    team: [
      ['👨🏾‍💻', 'وليد عازار', 'المؤسس', 'أنشأ التطبيق ويواصل تطويره: بلدان جديدة، قصص جديدة، ألعاب جديدة.'],
      ['👩🏾‍💼', 'رقية تراوري', 'مديرة الترويج', 'تعرّف العائلات والمدارس والجمعيات على Mokalibo.'],
      ['👩🏽‍💼', 'ميليسا عازار', 'مديرة الترويج', 'تعرّف العائلات والمدارس والجمعيات على Mokalibo.'],
    ],
    mission_slogan: 'نتعلّم العالم، ونحمي الأطفال.',
    mission_text: '5 % من كل اشتراك تُمنح لجمعيات حماية الطفولة كل ثلاثة أشهر. والباقي يُبقي التطبيق حيًّا وينمّيه: الخوادم، وقصص جديدة، ودول جديدة.',
    mission_kicker: 'التزامنا',
    how_title: 'كيف يعمل؟',
    how: [
      ['🌍', 'اختر دولة', '{n} دولة في 5 قارات، ولكل دولة مرشد طفل منها.'],
      ['📖', 'اكتشف تاريخها', 'بطاقات مصوّرة فيها تواريخ وشخصيات وحقائق طريفة، تُقرأ بصوت عالٍ.'],
      ['🛂', 'املأ جواز سفرك', 'اختبار في كل فصل، وختم لكل دولة تنهيها، وأوسمة وألعاب لتربح النجوم.'],
    ],
    feat_title: 'مصمَّم للأطفال… وللآباء والأمهات',
    feats: [
      ['📚', '3 مستويات للقراءة', 'المستكشف الصغير (4-5)، المستكشف (6-7)، المستكشف الكبير (8-12) مع قصص أطول ومؤرّخة.'],
      ['🔊', 'تعليق صوتي', 'يمكن قراءة كل قصة وكل سؤال بصوت عالٍ.'],
      ['🗣️', 'عدة لغات', 'العربية والفرنسية والإنجليزية والألمانية.'],
      ['📊', 'مساحة الأولياء', 'الوقت المستغرق والدول المكتشفة، لكل طفل.'],
      ['🛂', 'جواز سفر وأوسمة', 'ختم لكل دولة تنتهي منها وأوسمة للجمع.'],
      ['🗺️', 'خريطة وبحث عن الكنز', 'خريطة تفاعلية للعالم للعثور على الدول أثناء اللعب.'],
      ['🦊', 'حيوانات ومعالم', 'حيوان كل دولة وكيف نحميه، وألغاز عن المعالم.'],
      ['🧩', 'ألعاب ذكاء', 'لعبة ذاكرة الأعلام واختبار «من يعيش أين؟».'],
      ['👧', 'العائلة كلها', 'حتى 5 أطفال و5 أجهزة، ولكلٍّ تقدّمه الخاص.'],
      ['📱', 'هاتف، لوحي، حاسوب', 'يُثبَّت كتطبيق دون متجر، ويعمل دون إنترنت.'],
    ],
    countries_title: '{n} دولة للاستكشاف',
    countries_sub: 'كل دول العالم، وجديد كل أسبوع.',
    price_title: 'أسعار بسيطة، بلا مفاجآت',
    free_name: 'مجاني',
    free_items: ['كل الدول', '30 فصلًا مجانيًا لكل طفل (3 يوميًا)', 'المستويات الثلاثة والتعليق الصوتي والاختبارات', 'ألعاب بلا حدود', 'خريطة العالم وجواز السفر'],
    free_cta: 'جرّب الآن',
    full_name: 'باقة العائلة',
    launch: 'الأكثر اختيارًا',
    per_year: '/ سنة', per_month: '/ شهر', or_month: 'أو {p} شهريًا', once: 'يمكن الإلغاء في أي وقت',
    full_items: ['قصص بلا حدود، كل يوم', 'كل الدول الـ{n} وكل دولة جديدة', 'كل أختام وأوسمة جواز السفر', '5 أطفال · 5 أجهزة', 'إحصائيات للأولياء'],
    full_cta: 'تجربة مجانية 3 أيام',
    full_note: '3 أيام مجانًا، ثم يبدأ الاشتراك تلقائيًا. ألغِ قبل نهاية التجربة: لن تدفع شيئًا.',
    trial_badge: '🎁 3 أيام مجانًا',
    faq_title: 'أسئلة شائعة',
    faq: [
      ['أين تذهب أموال الاشتراكات؟', '5 % من كل اشتراك تُمنح لجمعيات حماية الطفولة كل ثلاثة أشهر. والـ95 % الباقية تموّل التطبيق: الخوادم، وقصص جديدة، ودول جديدة.'],
      ['كيف تعمل تجربة الأيام الثلاثة؟', 'تستفيد من باقة العائلة كاملة لمدة 3 أيام دون دفع. في نهاية التجربة يبدأ الاشتراك الذي اخترته تلقائيًا. يمكنك الإلغاء بنقرتين قبل النهاية فلا تدفع شيئًا.'],
      ['هل هو مجاني حقًا؟', 'نعم، للتعرّف: يمكن لكل طفل قراءة 30 فصلًا مجانيًا (3 يوميًا كحد أقصى) واللعب بالألعاب بلا حدود. بعدها تفتح باقة العائلة نحو 1000 فصل لـ5 أطفال.'],
      ['كيف ألغي الاشتراك؟', 'بنقرتين، في التطبيق («اشتراكي») أو في صفحة «Verträge hier kündigen». يبقى الوصول فعّالًا حتى نهاية الفترة المدفوعة.'],
      ['لأي عمر؟', 'من 4 إلى 12 سنة. تختار مستوى القراءة لكل طفل ويمكنك تغييره في أي وقت.'],
      ['طفلي لا يعرف القراءة بعد.', 'لا مشكلة: يمكن للتطبيق قراءة كل القصص وكل الأسئلة بصوت عالٍ.'],
      ['على أي أجهزة؟', 'الهاتف واللوحي والحاسوب، عبر المتصفح. ويمكنك أيضًا تثبيته على الشاشة الرئيسية دون المرور بمتجر.'],
      ['وماذا عن بيانات طفلي؟', 'نطلب فقط اسمًا (أو لقبًا) وعمرًا. بلا إعلانات، بلا تتبّع، ولا نبيع أي بيانات. يمكنك حذف الحساب في أي وقت.'],
      ['هل أحتاج إلى حساب للتجربة؟', 'يمكنك الاستماع إلى قصة تجريبية دون حساب. وللعب يكفي حساب أولياء أمور مجاني يُنشأ بنقرة واحدة مع Google أو ببريدك الإلكتروني، دون بطاقة. يحفظ تقدّم كل طفل على كل أجهزتك.'],
    ],
    final_title: 'مستعد للرحلة؟',
    final_sub: 'أنشئ حساب الأولياء في دقيقة واحدة: أول 30 فصلًا مجانية.',
    guest_title: 'من سيستكشف؟',
    guest_name: 'اسم الطفل',
    guest_age: 'العمر',
    guest_go: 'هيا بنا! 🚀',
    guest_note: '🎁 قصة كاملة مجانًا، بدون حساب',
    m_hello: 'مرحبًا لينا!',
    m_story: 'ساموراي اليابان',
    m_bravo: 'أحسنت! +30 XP',
  },
}


// Avis de vrais parents (src/data/reviews.js) : rien ne s'affiche tant qu'il n'y en a pas
function Reviews({ T, lang }) {
  if (!REVIEWS.length) return null
  return (
    <section style={{ padding: '50px 16px 20px' }}>
      <div className="lp-wrap">
        <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 900, color: '#FF6F00', letterSpacing: 1, textTransform: 'uppercase' }}>{T.rev_kicker}</div>
        <h2 className="reveal" style={{ fontFamily: FONT_TITLE, fontSize: 32, fontWeight: 700, color: INK, textAlign: 'center', margin: '4px 0 22px', lineHeight: 1.15 }}>{T.rev_title}</h2>
        <div className="lp-grid3 reveal-stagger">
          {REVIEWS.map((r) => (
            <figure key={r.name + r.place} style={{ margin: 0, background: 'white', borderRadius: 26, padding: '22px 20px', boxShadow: '0 10px 28px rgba(26,42,79,0.07)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ color: '#FFB300', fontSize: 20, letterSpacing: 2 }}>★★★★★</div>
              <blockquote style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#37474F', lineHeight: 1.65 }}>« {r.text[lang] || r.text.fr} »</blockquote>
              <figcaption style={{ marginTop: 'auto', fontWeight: 900, color: INK }}>
                {r.name}{r.place ? ` · ${r.place}` : ''}
                {r.kids && <div style={{ fontSize: 13, fontWeight: 800, color: '#78909C' }}>{r.kids}</div>}
                {r.voice && <div style={{ fontSize: 12, fontWeight: 800, color: '#90A4AE', marginTop: 2 }}>{T.rev_voice}</div>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function PhoneMockup({ T, lang }) {
  const regions = Object.values(REGIONS).filter((r) => r.countries.length).slice(0, 4)
  return (
    <div className="lp-mock" aria-hidden>
      <div className="lp-phone">
        <div className="home-sky" style={{ height: '100%', borderRadius: 30, padding: '18px 12px', overflow: 'hidden' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, lineHeight: 1 }}>🌍</div>
            <div style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 24, lineHeight: 1.1 }}>
              <span style={{ color: '#FF6F00' }}>Moka</span><span style={{ color: '#1E88E5' }}>libo</span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 900, color: INK, margin: '4px 0 10px' }}>{T.m_hello} 👋</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {regions.map((r) => (
              <div key={r.name} style={{ background: `linear-gradient(150deg, ${r.grad[0]}, ${r.grad[1]})`, borderRadius: 16, padding: '10px 4px 8px', textAlign: 'center', color: 'white', boxShadow: `0 4px 0 ${r.grad[1]}55` }}>
                <div style={{ fontSize: 28, lineHeight: 1.1 }}>{r.mascot}</div>
                <div style={{ fontFamily: FONT_TITLE, fontSize: 12, fontWeight: 600 }}><TText text={r.name} lang={lang} /></div>
                <div style={{ fontSize: 9, background: 'rgba(255,255,255,0.9)', borderRadius: 8, marginTop: 4, padding: '2px 0' }}>
                  {r.countries.slice(0, 4).map((c) => COUNTRIES[c]?.flag).join(' ')}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10, background: 'linear-gradient(180deg,#FFE04D,#FFC400)', borderRadius: 14, padding: '9px', textAlign: 'center', fontSize: 12, fontWeight: 900, color: INK, boxShadow: '0 4px 0 #E6A100' }}>🚀</div>
        </div>
      </div>
      <div className="lp-float lp-float-story float">
        <div style={{ fontSize: 30 }}>⚔️</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 900, color: '#2E9E5B' }}>📅 1185 · 🇯🇵</div>
          <div style={{ fontSize: 13, fontWeight: 900, color: INK, lineHeight: 1.2 }}>{T.m_story}</div>
        </div>
        <div style={{ fontSize: 18, background: '#FFF3E0', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>🔊</div>
      </div>
      <div className="lp-float lp-float-quiz float" style={{ animationDelay: '-1.2s' }}>✅ {T.m_bravo}</div>
    </div>
  )
}



// Menu de la page de presentation : une page par sujet (adresse #pricing etc., le bouton retour marche)
// Bandeau de Noel (15/11 -> 6/1) : mene a la page « Offrir »
const GIFT_PROMO_TXT = {
  fr: 'Prix de Noël jusqu’au 24 décembre', en: 'Christmas price until 24 December', de: 'Weihnachtspreis bis 24. Dezember',
  pt: 'Preço de Natal até 24 de dezembro', ar: 'سعر عيد الميلاد حتى 24 ديسمبر', bm: 'Prix de Noël jusqu’au 24 décembre',
}
const XMAS_BANNER = {
  fr: 'Idée cadeau de Noël : offrez 1 an de Mokalibo · 14,99 €',
  en: 'Christmas gift idea: give 1 year of Mokalibo · €14.99',
  de: 'Weihnachtsgeschenk-Idee: 1 Jahr Mokalibo verschenken · 14,99 €',
  pt: 'Ideia de presente de Natal: ofereça 1 ano de Mokalibo · 14,99 €',
  ar: 'فكرة هدية لعيد الميلاد: أهدِ سنة من Mokalibo · 14,99 €',
  bm: 'Idée cadeau de Noël : offrez 1 an de Mokalibo · 14,99 €',
}
const PAGES = ['home', 'discover', 'countries', 'pricing', 'offrir', 'ecoles', 'faq', 'avenir']
const NAV = {
  fr: { home: 'Accueil', discover: 'Découvrir', countries: 'Les pays', pricing: 'Tarifs', offrir: '🎁 Offrir', ecoles: 'Écoles', faq: 'FAQ', avenir: '🚀 À venir', menu: 'Menu', next: { home: 'Découvrir l’app →', discover: 'Voir les pays →', countries: 'Voir les tarifs →', pricing: '🎁 Offrir Mokalibo →', offrir: 'Enseignants et écoles →', ecoles: 'Questions fréquentes →' , faq: '🚀 Ce qui arrive bientôt →' }, all_countries: 'Tous les pays', dons: 'Voir le bilan de nos dons' },
  en: { home: 'Home', discover: 'Discover', countries: 'Countries', pricing: 'Pricing', offrir: '🎁 Gift', ecoles: 'Schools', faq: 'FAQ', avenir: '🚀 Coming soon', menu: 'Menu', next: { home: 'Discover the app →', discover: 'See the countries →', countries: 'See pricing →', pricing: '🎁 Give Mokalibo →', offrir: 'Teachers and schools →', ecoles: 'FAQ →' , faq: '🚀 Coming soon →' }, all_countries: 'All countries', dons: 'See our donation report' },
  de: { home: 'Start', discover: 'Entdecken', countries: 'Länder', pricing: 'Preise', offrir: '🎁 Schenken', ecoles: 'Schulen', faq: 'FAQ', avenir: '🚀 Demnächst', menu: 'Menü', next: { home: 'App entdecken →', discover: 'Länder ansehen →', countries: 'Preise ansehen →', pricing: '🎁 Mokalibo verschenken →', offrir: 'Lehrkräfte und Schulen →', ecoles: 'Häufige Fragen →' , faq: '🚀 Was bald kommt →' }, all_countries: 'Alle Länder', dons: 'Unsere Spenden ansehen' },
  pt: { home: 'Início', discover: 'Descobrir', countries: 'Os países', pricing: 'Preços', offrir: '🎁 Oferecer', ecoles: 'Escolas', faq: 'FAQ', avenir: '🚀 Em breve', menu: 'Menu', next: { home: 'Descobrir a app →', discover: 'Ver os países →', countries: 'Ver os preços →', pricing: '🎁 Oferecer Mokalibo →', offrir: 'Professores e escolas →', ecoles: 'Perguntas frequentes →' , faq: '🚀 O que vem aí →' }, all_countries: 'Todos os países', dons: '' },
  ar: { home: 'الرئيسية', discover: 'اكتشف', countries: 'الدول', pricing: 'الأسعار', offrir: '🎁 أهدِ', ecoles: 'المدارس', faq: 'أسئلة', avenir: '🚀 قريبًا', menu: 'القائمة', next: { home: 'اكتشف التطبيق ←', discover: 'شاهد الدول ←', countries: 'شاهد الأسعار ←', pricing: '🎁 أهدِ Mokalibo ←', offrir: 'المعلّمون والمدارس ←', ecoles: 'أسئلة شائعة ←' , faq: '🚀 ما سيأتي قريبًا ←' }, all_countries: 'كل الدول', dons: '' },
}
const pageFromHash = () => {
  const h = (typeof window !== 'undefined' ? window.location.hash : '').replace('#', '')
  return PAGES.includes(h) ? h : 'home'
}

// Page de presentation (visiteurs non connectes) : decouverte, prix, FAQ. Jouer demande un compte parent (gratuit).
const AVATARS = ['🦊', '🐼', '🦁', '🐨', '🐸']

// Essai sans compte : prenom + age (le niveau de lecture en decoule), puis l'enfant joue 1 chapitre complet
function GuestSheet({ T, onClose, onStart }) {
  const [name, setName] = useState('')
  const [age, setAge] = useState(6)
  const [avatar, setAvatar] = useState(AVATARS[0])
  const go = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onStart({ name: name.trim(), age, avatar, difficulty: defaultLevelForAge(age), xp: 0, level: 1, done: {} })
  }
  return (
    <div onClick={onClose} className="sheet-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(26,42,79,0.5)', zIndex: 600, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <form onSubmit={go} onClick={(e) => e.stopPropagation()} className="anim-slide-up sheet green-bg"
        style={{ width: '100%', maxWidth: 420, borderRadius: '28px 28px 0 0', padding: '22px 18px 26px', fontFamily: 'Nunito, sans-serif' }}>
        <div style={{ textAlign: 'center', fontFamily: FONT_TITLE, fontSize: 26, fontWeight: 700, color: INK, marginBottom: 14 }}>{T.guest_title}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
          {AVATARS.map((a) => (
            <button key={a} type="button" onClick={() => setAvatar(a)} aria-pressed={avatar === a}
              style={{ fontSize: 30, width: 54, height: 54, borderRadius: 16, cursor: 'pointer', border: `3px solid ${avatar === a ? '#FF9800' : 'white'}`, background: avatar === a ? '#FFF3E0' : 'white' }}>{a}</button>
          ))}
        </div>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder={T.guest_name}
          style={{ width: '100%', padding: '14px 16px', borderRadius: 16, border: '3px solid #D6EEDC', background: 'white', color: INK, fontSize: 18, fontFamily: 'inherit', fontWeight: 800, outline: 'none', marginBottom: 14 }} />
        <div style={{ fontSize: 12, fontWeight: 900, color: '#3E6B4F', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>{T.guest_age}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 5, marginBottom: 18 }}>
          {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => (
            <button key={a} type="button" onClick={() => setAge(a)} aria-pressed={age === a}
              style={{ padding: '10px 0', borderRadius: 12, border: 'none', background: age === a ? '#2E9E5B' : 'white', color: age === a ? 'white' : INK, fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>{a}</button>
          ))}
        </div>
        <button type="submit" className="btn-kid soft" disabled={!name.trim()}
          style={{ width: '100%', background: 'linear-gradient(180deg,#FFE04D,#FFC400)', color: INK, padding: '16px', fontSize: 19, borderRadius: 22, boxShadow: '0 6px 0 #E6A100', opacity: name.trim() ? 1 : 0.5 }}>
          {T.guest_go}
        </button>
        <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: '#3E6B4F', marginTop: 10 }}>{T.guest_note}</div>
      </form>
    </div>
  )
}

export default function LandingScreen({ lang, changeLang, guest, onStartGuest, onResumeGuest, onLogin, onSignup }) {
  const N = String(Object.keys(COUNTRIES).length)
  const T = useMemo(() => JSON.parse(JSON.stringify(TXT[lang] || (lang === 'bm' ? TXT.fr : TXT.en)).replaceAll('{n}', N)), [lang, N])
  const [openFaq, setOpenFaq] = useState(0)
  const hunt = useTreasure(lang)
  const [page, setPage] = useState(pageFromHash)
  const [menuOpen, setMenuOpen] = useState(false)
  const [region, setRegion] = useState('africa')
  useEffect(() => { track('landing_view', { once: true }) }, [])
  useEffect(() => {
    const onNav = () => { setPage(pageFromHash()); setMenuOpen(false) }
    window.addEventListener('hashchange', onNav)
    window.addEventListener('popstate', onNav)
    return () => { window.removeEventListener('hashchange', onNav); window.removeEventListener('popstate', onNav) }
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [page])
  useReveal([lang, page])

  // « Commencer » : l'enfant joue tout de suite 1 chapitre sans compte (le compte parent est demande ensuite)
  const [sheet, setSheet] = useState(false)
  const tryNow = () => { track('cta_click'); if (guest) onResumeGuest(); else setSheet(true) }
  const tryLabel = guest ? T.cont.replace('{name}', guest.name) : T.try

  const primary = { background: 'linear-gradient(180deg,#FFE04D,#FFC400)', color: INK, padding: '18px 26px', fontSize: 20, borderRadius: 24, boxShadow: '0 7px 0 #E6A100, 0 14px 28px rgba(255,196,0,0.35)' }
  const secondary = { background: 'white', color: '#2E7D4F', padding: '14px 22px', fontSize: 16, borderRadius: 20, boxShadow: '0 4px 14px rgba(46,158,91,0.15)' }
  const h2 = { fontFamily: FONT_TITLE, fontSize: 32, fontWeight: 700, color: INK, textAlign: 'center', margin: '0 0 22px', lineHeight: 1.15 }

  const NV = NAV[lang] || (lang === 'bm' ? NAV.fr : NAV.en)
  const GT0 = GIFT_TXT[lang] || (lang === 'bm' ? GIFT_TXT.fr : GIFT_TXT.en)
  const GT = giftPromo() ? { ...GT0, points: GT0.points.map(withGiftPrice), cta: withGiftPrice(GT0.cta) } : GT0
  const go = (p) => {
    setMenuOpen(false)
    if (p === page) return
    if (p === 'home') window.history.pushState(null, '', window.location.pathname + window.location.search)
    else window.location.hash = p
    setPage(p)
  }
  const nextBtn = NV.next[page] && (
    <div style={{ textAlign: 'center', padding: '6px 16px 36px' }}>
      <button className="btn-kid soft" onClick={() => go(PAGES[PAGES.indexOf(page) + 1])} style={secondary}>{NV.next[page]}</button>
    </div>
  )

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ fontFamily: 'Nunito, sans-serif', color: INK, background: '#FFFDF7', minHeight: '100vh' }}>

      {/* ── Menu (toujours visible en haut) ── */}
      <header className="lp-topbar">
        <div className="lp-wrap" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => go('home')} aria-label={NV.home} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 26, lineHeight: 1 }}>
            <span className="xmas-hat" style={{ color: '#FF6F00' }}>Moka</span><span style={{ color: '#1E88E5' }}>libo</span>
          </button>
          <nav className="lp-menu-desktop" aria-label={NV.menu}>
            {PAGES.map((p) => (
              <button key={p} onClick={() => go(p)} className={p === page ? 'on' : ''} aria-current={p === page ? 'page' : undefined}>{NV[p]}</button>
            ))}
          </nav>
          <div style={{ flex: 1 }} />
          <LangPicker lang={lang} onChange={changeLang} compact />
          <button className="btn-kid soft lp-login" onClick={onLogin}
            style={{ background: 'white', color: INK, padding: '9px 14px', fontSize: 14, boxShadow: '0 3px 10px rgba(26,42,79,0.12)', whiteSpace: 'nowrap' }}>{T.login}</button>
          <button className="lp-burger" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label={NV.menu}>
            <span /><span /><span />
          </button>
        </div>
        {menuOpen && (
          <nav className="lp-menu-mobile anim-slide-up" aria-label={NV.menu}>
            {PAGES.map((p) => (
              <button key={p} onClick={() => go(p)} className={p === page ? 'on' : ''}>{NV[p]}</button>
            ))}
            <button onClick={() => { setMenuOpen(false); onLogin() }}>👤 {T.login}</button>
          </nav>
        )}
      </header>

      {pendingGift() && (
        <button onClick={onSignup} style={{ display: 'block', width: '100%', border: 'none', cursor: 'pointer', background: 'linear-gradient(90deg,#43C27A,#2E9E5B)', color: 'white', textAlign: 'center', fontWeight: 900, fontSize: 15, padding: '12px 14px', fontFamily: 'inherit' }}>
          {t(lang, 'gift_banner')} →
        </button>
      )}
      {isXmas() && !pendingGift() && !referralCode() && !fromSocial() && page !== 'offrir' && (
        hunt?.active && !hunt.found
          ? <button className="xmas-banner" onClick={() => { track('cta_click'); onSignup() }}>🎁 {treasureTxt(lang).banner} →</button>
          : <button className="xmas-banner" onClick={() => go('offrir')}>
              🎄 {withGiftPrice(XMAS_BANNER[lang] || XMAS_BANNER.en)}{giftPromo() && ' 🔥'} →
            </button>
      )}
      {page === 'home' && <Snow count={14} />}
      {!referralCode() && !pendingGift() && fromSocial() && (
        <button onClick={tryNow} style={{ display: 'block', width: '100%', border: 'none', cursor: 'pointer', background: 'linear-gradient(90deg,#8E24AA,#E91E63,#FF9800)', color: 'white', textAlign: 'center', fontWeight: 900, fontSize: 15, padding: '11px 14px', fontFamily: 'inherit' }}>
          {T.social} →
        </button>
      )}
      {referralCode() && (
        <div style={{ background: 'linear-gradient(90deg,#FF9A1F,#FF6F00)', color: 'white', textAlign: 'center', fontWeight: 900, fontSize: 15, padding: '10px 14px' }}>
          {t(lang, 'lp_ami')}
        </div>
      )}
      <main key={page} className="screen-enter">
      {page === 'home' && (<>
      {/* ── Heros ── */}
      <section className="home-sky" style={{ padding: '6px 16px 50px', position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden className="drift lp-cloud" style={{ position: 'absolute', top: 90, left: '6%', fontSize: 56, opacity: 0.9 }}>☁️</div>
        <div aria-hidden className="drift lp-cloud" style={{ position: 'absolute', top: 260, right: '4%', fontSize: 46, opacity: 0.8, animationDelay: '-4s' }}>☁️</div>
        <div className="lp-wrap lp-hero" style={{ position: 'relative', zIndex: 2 }}>
          <div className="lp-hero-text screen-enter">
            {/* Les enfants guides de quelques pays : de la couleur et des visages des la premiere seconde */}
            <div className="lp-kids" aria-hidden>
              {[['👧🏻', '🇯🇵', '#FFE3E3'], ['👦🏽', '🇧🇷', '#DFF5E1'], ['👦🏿', '🇲🇱', '#FFF0D6'], ['👧🏼', '🇫🇷', '#E1EEFF'], ['👦🏽', '🇪🇬', '#FFF6CC']].map(([kid, flag, bg], i) => (
                <span key={flag} className="lp-kid" style={{ background: bg, animationDelay: `${-i * 0.6}s` }}>
                  {kid}<span className="lp-kid-flag">{flag}</span>
                </span>
              ))}
            </div>
            <h1 className="lp-h1" style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 36, lineHeight: 1.08, margin: '18px 0 12px', color: INK }}>{T.h1}</h1>
            <p style={{ fontSize: 17, fontWeight: 700, color: '#37474F', lineHeight: 1.55, margin: '0 0 20px' }}>{T.h1_sub}</p>
            <div className="lp-ctas">
              <button className="btn-kid soft anim-glow" onClick={tryNow} style={primary}>{tryLabel}</button>
            </div>
            <div className="lp-note">{T.try_note}</div>
            <button className="lp-have" onClick={onLogin} style={{ marginTop: 10, background: 'none', border: 'none', padding: 0, color: '#1565C0', fontFamily: 'inherit', fontWeight: 800, fontSize: 14, cursor: 'pointer', textDecoration: 'underline' }}>{T.have_account}</button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }} className="lp-proof">
              {T.proof.map((p) => (
                <span key={p} style={{ background: 'rgba(255,255,255,0.85)', borderRadius: 999, padding: '6px 12px', fontSize: 13, fontWeight: 900, color: '#2E7D4F' }}>{p}</span>
              ))}
            </div>
          </div>
          <div className="lp-mock-wrap"><PhoneMockup T={T} lang={lang} /></div>
        </div>
      </section>
      <Reviews T={T} lang={lang} />

      {/* ── Histoire du createur ── */}
      <section style={{ padding: '56px 16px' }}>
        <div className="lp-wrap reveal" style={{ maxWidth: 780 }}>
          <div style={{ background: 'white', borderRadius: 32, padding: '30px 26px', boxShadow: '0 14px 40px rgba(26,42,79,0.08)', position: 'relative' }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#FF6F00', letterSpacing: 1, textTransform: 'uppercase' }}>{T.story_kicker}</div>
            <div style={{ fontFamily: FONT_TITLE, fontSize: 34, fontWeight: 700, color: '#1E88E5', margin: '6px 0 14px', lineHeight: 1.15 }}>{T.story_q}</div>
            <p style={{ fontSize: 17, lineHeight: 1.75, fontWeight: 700, color: '#37474F', margin: 0 }}>{T.story_text}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18 }}>
              <div style={{ fontSize: 30, width: 52, height: 52, borderRadius: '50%', background: '#FFF3E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👨🏾‍👦🏾</div>
              <div style={{ fontWeight: 900, color: '#546E7A' }}>{T.story_sign}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── L'equipe ── */}
      <section style={{ padding: '0 16px 56px' }}>
        <div className="lp-wrap" style={{ maxWidth: 900 }}>
          <div className="reveal" style={{ textAlign: 'center', fontSize: 13, fontWeight: 900, color: '#FF6F00', letterSpacing: 1, textTransform: 'uppercase' }}>{T.team_kicker}</div>
          <h2 className="reveal" style={{ ...h2, marginTop: 4 }}>{T.team_title}</h2>
          <div className="lp-grid3 reveal-stagger">
            {T.team.map(([avatar, name, role, text], i) => (
              <div key={name} style={{ background: 'white', borderRadius: 28, padding: '24px 20px', textAlign: 'center', boxShadow: '0 10px 28px rgba(26,42,79,0.07)' }}>
                <div style={{ fontSize: 44, width: 84, height: 84, margin: '0 auto', borderRadius: '50%', background: ['#FFF3E0', '#E8F8EA', '#E1EEFF'][i % 3], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{avatar}</div>
                <div style={{ fontFamily: FONT_TITLE, fontSize: 22, fontWeight: 700, color: INK, marginTop: 12 }}>{name}</div>
                <div style={{ display: 'inline-block', marginTop: 6, background: '#FFF3E0', color: '#E65100', borderRadius: 999, padding: '4px 12px', fontSize: 13, fontWeight: 900 }}>{role}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#607D8B', lineHeight: 1.55, marginTop: 10 }}>{text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

        <section style={{ padding: '10px 16px 56px' }}>
          <div className="lp-wrap reveal" style={{ maxWidth: 780 }}>
            <div style={{ background: 'linear-gradient(135deg,#FFF0F3,#FFF8E7)', borderRadius: 32, padding: '30px 26px', textAlign: 'center', border: '3px solid #FFD6DE' }}>
              <div style={{ fontSize: 50 }}>💛</div>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#D81B60', letterSpacing: 1, textTransform: 'uppercase', marginTop: 4 }}>{T.mission_kicker}</div>
              <div style={{ fontFamily: FONT_TITLE, fontSize: 32, fontWeight: 700, color: INK, margin: '6px 0 12px', lineHeight: 1.15 }}>{T.mission_slogan}</div>
              <p style={{ fontSize: 17, lineHeight: 1.7, fontWeight: 700, color: '#37474F', margin: 0 }}>{T.mission_text}</p>
            </div>
          </div>
        </section>
      </>)}
      {page === 'discover' && (<>
      {/* ── Comment ca marche ── */}
      <section style={{ padding: '10px 16px 56px' }}>
        <div className="lp-wrap">
          <h2 className="reveal" style={h2}>{T.how_title}</h2>
          <div className="lp-grid3 reveal-stagger">
            {T.how.map(([icon, title, text], i) => (
              <div key={title} style={{ background: 'white', borderRadius: 28, padding: '24px 20px', textAlign: 'center', boxShadow: '0 10px 28px rgba(26,42,79,0.07)', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 14, left: 16, width: 30, height: 30, borderRadius: '50%', background: '#2E9E5B', color: 'white', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
                <div style={{ fontSize: 54, lineHeight: 1.1 }}>{icon}</div>
                <div style={{ fontFamily: FONT_TITLE, fontSize: 22, fontWeight: 600, margin: '10px 0 6px' }}>{title}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#607D8B', lineHeight: 1.55 }}>{text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Fonctionnalites ── */}
      <section style={{ padding: '56px 16px' }}>
        <div className="lp-wrap">
          <h2 className="reveal" style={h2}>{T.feat_title}</h2>
          <div className="lp-grid3 reveal-stagger">
            {T.feats.map(([icon, title, text]) => (
              <div key={title} style={{ display: 'flex', gap: 14, background: 'white', borderRadius: 24, padding: '18px 18px', boxShadow: '0 8px 22px rgba(26,42,79,0.06)' }}>
                <div style={{ fontSize: 30, width: 54, height: 54, borderRadius: 18, background: '#E8F8EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 900 }}>{title}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#607D8B', lineHeight: 1.5, marginTop: 2 }}>{text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      </>)}
      {page === 'countries' && (
      <section className="green-bg" style={{ padding: '40px 16px 50px' }}>
        <div className="lp-wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ ...h2, marginBottom: 6 }}>{T.countries_title}</h2>
          <div style={{ fontWeight: 800, color: '#3E6B4F', marginBottom: 26 }}>{T.countries_sub}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
            {Object.entries(REGIONS).filter(([, r]) => r.countries.length).map(([key, r]) => (
              <button key={key} className="btn-kid soft" onClick={() => setRegion(key)} aria-pressed={region === key}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 999, padding: '9px 14px', fontSize: 15, fontWeight: 900, background: region === key ? `linear-gradient(150deg, ${r.grad[0]}, ${r.grad[1]})` : 'white', color: region === key ? 'white' : INK, boxShadow: '0 3px 10px rgba(26,42,79,0.10)' }}>
                <span>{r.mascot}</span><TText text={r.name} lang={lang} /><span style={{ fontSize: 12, opacity: 0.8 }}>{r.countries.length}</span>
              </button>
            ))}
          </div>
          {Object.entries(REGIONS).filter(([key, r]) => key === region && r.countries.length).map(([key, r]) => (
            <div key={key} className="screen-enter" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                {r.countries.map((code) => (
                  <div key={code} style={{ background: 'white', borderRadius: 16, padding: '8px 10px', width: 92, boxShadow: '0 4px 12px rgba(46,158,91,0.10)' }}>
                    <div style={{ fontSize: 30, lineHeight: 1.1 }}>{COUNTRIES[code]?.flag}</div>
                    <div style={{ fontSize: 11.5, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: 2 }}>{countryName(code, lang) || COUNTRIES[code]?.name}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      )}
      {page === 'pricing' && (<>
      {/* ── Prix ── */}
      <section className="home-sky" style={{ padding: '56px 16px' }}>
        <div className="lp-wrap" style={{ maxWidth: 860 }}>
          <h2 className="reveal" style={h2}>{T.price_title}</h2>
          <div className="lp-grid2 reveal-stagger">
            <div style={{ background: 'white', borderRadius: 30, padding: '26px 22px', boxShadow: '0 10px 28px rgba(26,42,79,0.08)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#2E9E5B' }}>🎁 {T.free_name}</div>
              <div style={{ fontFamily: FONT_TITLE, fontSize: 46, fontWeight: 700, margin: '6px 0 12px' }}>0 €</div>
              {T.free_items.map((it) => <div key={it} style={{ fontSize: 15, fontWeight: 800, padding: '5px 0', color: '#37474F' }}>✓ {it}</div>)}
              <button className="btn-kid soft" onClick={tryNow} style={{ ...secondary, marginTop: 'auto', border: '3px solid #2E9E5B' }}>{T.free_cta}</button>
            </div>
            <div style={{ background: 'linear-gradient(160deg,#FF9A1F,#FF6F00)', color: 'white', borderRadius: 30, padding: '26px 22px', boxShadow: '0 14px 36px rgba(255,111,0,0.35)', position: 'relative', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'absolute', top: -12, right: 18, background: '#FFD600', color: INK, borderRadius: 999, padding: '5px 12px', fontSize: 13, fontWeight: 900, boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>⭐ {T.launch}</div>
              <div style={{ fontSize: 18, fontWeight: 900 }}>🌍 {T.full_name}</div>
              <div style={{ alignSelf: 'flex-start', marginTop: 8, background: 'white', color: '#E65100', borderRadius: 999, padding: '4px 12px', fontSize: 14, fontWeight: 900 }}>{T.trial_badge}</div>
              <div style={{ fontFamily: FONT_TITLE, fontSize: 46, fontWeight: 700, margin: '6px 0 0' }}>{PLANS.year.label} <span style={{ fontSize: 18 }}>{T.per_year}</span></div>
              <div style={{ fontSize: 14, fontWeight: 900, opacity: 0.95 }}>{T.or_month.replace('{p}', PLANS.month.label)}</div>
              <div style={{ fontSize: 13, fontWeight: 800, opacity: 0.9, marginBottom: 12 }}>✓ {T.once}</div>
              {T.full_items.map((it) => <div key={it} style={{ fontSize: 15, fontWeight: 800, padding: '5px 0' }}>✓ {it}</div>)}
              <button className="btn-kid soft" onClick={() => { track('cta_click'); onSignup() }} style={{ ...primary, marginTop: 16, fontSize: 18 }}>{T.full_cta}</button>
              <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9, marginTop: 10, textAlign: 'center' }}>{T.full_note}</div>
              <div style={{ fontSize: 12, fontWeight: 900, marginTop: 8, textAlign: 'center' }}>💛 {T.mission_slogan}</div>
            </div>
          </div>
        </div>
      </section>

      </>)}
      {page === 'offrir' && (
      <section className="home-sky" style={{ padding: '56px 16px' }}>
        <div className="lp-wrap" style={{ maxWidth: 760, textAlign: 'center' }}>
          <div className="float" style={{ fontSize: 80 }}>🎁</div>
          <h2 className="reveal" style={h2}>{GT.title}</h2>
          <p style={{ fontSize: 18, fontWeight: 700, color: '#455A64', lineHeight: 1.6, maxWidth: 600, margin: '0 auto 20px' }}>{GT.sub}</p>
          {giftPromo() && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center', background: 'linear-gradient(90deg,#C62828,#2E7D32)', color: 'white', borderRadius: 999, padding: '10px 20px', fontWeight: 900, fontSize: 17, margin: '0 auto 18px', boxShadow: '0 6px 16px rgba(198,40,40,0.25)' }}>
              🎄 {GIFT_PROMO_TXT[lang] || GIFT_PROMO_TXT.en} : <s style={{ opacity: 0.75 }}>{GIFT_PRICE_FULL}</s> <span style={{ background: '#FFD600', color: '#1A2A4F', borderRadius: 999, padding: '2px 12px' }}>{GIFT_PRICE}</span>
            </div>
          )}
          <div style={{ display: 'grid', gap: 10, maxWidth: 520, margin: '0 auto 24px', textAlign: 'left' }}>
            {GT.points.map((p) => <div key={p} style={{ background: 'white', borderRadius: 18, padding: '12px 16px', fontSize: 16, fontWeight: 800, boxShadow: '0 4px 14px rgba(26,42,79,0.06)' }}>{p}</div>)}
          </div>
          <button className="btn-kid soft anim-glow" onClick={openGift} style={{ ...primary, background: 'linear-gradient(180deg,#FF9A1F,#FF6F00)', color: 'white', boxShadow: '0 7px 0 #C75000' }}>{GT.cta}</button>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#607D8B', marginTop: 12 }}>{GT.note}</div>
        </div>
      </section>
      )}
      {page === 'ecoles' && <SchoolsPage lang={lang} onSignup={onSignup} h2={h2} primary={primary} />}
      {page === 'faq' && (<>
      {/* ── FAQ ── */}
      <section style={{ padding: '56px 16px' }}>
        <div className="lp-wrap" style={{ maxWidth: 780 }}>
          <h2 className="reveal" style={h2}>{T.faq_title}</h2>
          {T.faq.map(([q, a], i) => (
            <div key={q} style={{ background: 'white', borderRadius: 20, marginBottom: 10, boxShadow: '0 4px 14px rgba(26,42,79,0.06)', overflow: 'hidden' }}>
              <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', padding: '16px 18px', fontFamily: 'inherit', fontSize: 16, fontWeight: 900, color: INK, textAlign: 'left', cursor: 'pointer' }}>
                <span style={{ flex: 1 }}>{q}</span>
                <span style={{ color: '#2E9E5B', fontSize: 20, transform: openFaq === i ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s' }}>+</span>
              </button>
              {openFaq === i && <div style={{ padding: '0 18px 16px', fontSize: 15, fontWeight: 700, color: '#546E7A', lineHeight: 1.6 }}>{a}</div>}
            </div>
          ))}
          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <button className="btn-kid soft" onClick={() => openSupport({ where: 'faq' })}
              style={{ background: 'white', color: '#1565C0', padding: '14px 22px', fontSize: 16, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,136,229,0.15)' }}>💬 {t(lang, 'support_faq')}</button>
          </div>
        </div>
      </section>

      </>)}
      {page === 'avenir' && (() => {
        const S = SOON_TXT[lang] || (lang === 'bm' ? SOON_TXT.fr : SOON_TXT.en)
        const items = [[S.voice_t, S.voice, S.now, '#E65100', S.voice_tip], [S.terr_t, S.terr, S.planned, '#1565C0'], [S.ideas_t, S.ideas, S.idea, '#2E7D4F', null, true]]
        return (
          <section style={{ padding: '56px 16px' }}>
            <div className="lp-wrap" style={{ maxWidth: 780 }}>
              <h2 style={h2}>{S.title}</h2>
              <p style={{ fontSize: 17, fontWeight: 700, color: '#455A64', lineHeight: 1.6, textAlign: 'center', margin: '-8px auto 24px', maxWidth: 620 }}>{S.intro}</p>
              {items.map(([title, text, badge, color, tip, contact]) => (
                <div key={title} style={{ background: 'white', borderRadius: 24, padding: '20px 20px', marginBottom: 14, boxShadow: '0 8px 22px rgba(26,42,79,0.07)', borderLeft: `6px solid ${color}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                    <div style={{ fontFamily: FONT_TITLE, fontSize: 21, fontWeight: 700, color: INK, flex: 1, minWidth: 200 }}>{title}</div>
                    <span style={{ background: color, color: 'white', borderRadius: 999, padding: '4px 12px', fontSize: 13, fontWeight: 900 }}>{badge}</span>
                  </div>
                  <p style={{ fontSize: 15.5, fontWeight: 700, color: '#455A64', lineHeight: 1.65, margin: 0 }}>{text}</p>
                  {tip && <div style={{ marginTop: 12, background: '#FFF8E1', borderRadius: 14, padding: '10px 14px', fontSize: 14, fontWeight: 800, color: '#5D4037', lineHeight: 1.55 }}>{tip}</div>}
                  {contact && <button className="btn-kid soft" onClick={() => openSupport({ where: 'avenir' })} style={{ marginTop: 12, background: 'white', color: '#1565C0', padding: '11px 18px', fontSize: 15, borderRadius: 16, border: '2px solid #BBDEFB' }}>✉️ {S.ideas_btn}</button>}
                </div>
              ))}
            </div>
          </section>
        )
      })()}
      {nextBtn}
      </main>

      {/* ── Appel final (sur chaque page) ── */}
      <section className="green-bg" style={{ padding: '46px 16px 20px', textAlign: 'center' }}>
        <div className="float" style={{ fontSize: 60 }}>🌍</div>
        <h2 style={{ ...h2, marginBottom: 6 }}>{T.final_title}</h2>
        <div style={{ fontWeight: 800, color: '#3E6B4F', marginBottom: 22 }}>{T.final_sub}</div>
        <button className="btn-kid soft" onClick={tryNow} style={primary}>{tryLabel}</button>
        <LegalFooter lang={lang} gate={false} />
      </section>
      {sheet && <GuestSheet T={T} onClose={() => setSheet(false)} onStart={(g) => { setSheet(false); onStartGuest(g) }} />}
    </div>
  )
}
