// Chasse au tresor de Noel (cote app) : indices du jour et verification quand un enfant ouvre un pays.
// La cachette n'est connue QUE du serveur (/api/treasure) : rien a trouver en lisant ce code.
import { useEffect, useState } from 'react'

let cache = null // { at, lang, data }
const listeners = new Set()

export async function fetchTreasure(lang, force = false) {
  if (!force && cache && cache.lang === lang && Date.now() - cache.at < 10 * 60 * 1000) return cache.data
  try {
    const res = await fetch(`/api/treasure?lang=${encodeURIComponent(lang)}`, { cache: 'no-store' })
    const data = res.ok ? await res.json() : null
    cache = { at: Date.now(), lang, data }
    listeners.forEach((f) => f(data))
    return data
  } catch {
    return cache?.data || null
  }
}

export function useTreasure(lang) {
  const [data, setData] = useState(cache?.data || null)
  useEffect(() => {
    listeners.add(setData)
    fetchTreasure(lang).then(setData)
    return () => listeners.delete(setData)
  }, [lang])
  return data
}

// Appele a l'ouverture d'un pays : ne demande au serveur que si le pays colle aux indices du jour
export async function checkTreasure(user, code, region, lang) {
  const d = cache?.data || (await fetchTreasure(lang))
  if (!user || !d?.active || d.found || !d.hints || d.hints.region !== region) return null
  const res = await fetch('/api/treasure', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${await user.getIdToken()}` },
    body: JSON.stringify({ code }),
  }).catch(() => null)
  const r = res ? await res.json().catch(() => null) : null
  if (r?.found) { cache = { ...cache, data: { ...d, found: true } }; listeners.forEach((f) => f(cache.data)) }
  return r
}

export const TREASURE_TXT = {
  fr: {
    title: 'Chasse au trésor de Noël', sub: 'Un abonnement à vie est caché dans un pays du monde ! Il change de cachette chaque jour. Explore les pays pour le trouver.',
    today: 'Indices du jour', region: 'Il se cache en', letter: 'Le nom du pays commence par', flag: 'Son drapeau', soon_letter: '2e indice à midi', soon_flag: '3e indice à 18 h',
    found: 'Le trésor a été trouvé ! Bravo à la famille gagnante 🎉', guest: 'Demande à tes parents de créer un compte pour participer.', rules: 'Règlement',
    win_title: 'TU AS TROUVÉ LE TRÉSOR !', win_sub: 'Incroyable ! Le trésor de Noël se cachait ici. Montre vite cet écran à tes parents : votre famille gagne Mokalibo à vie, gratuitement, pour toujours !', win_btn: 'Super ! 🎉',
    banner: 'Chasse au trésor de Noël : un abonnement à vie est caché dans un pays ! Crée ton compte gratuit pour jouer',
    regions: { africa: 'Afrique', europe: 'Europe', asia: 'Asie', americas: 'Amériques', oceania: 'Océanie' },
  },
  en: {
    title: 'Christmas treasure hunt', sub: 'A lifetime subscription is hidden in a country of the world! It moves to a new hiding place every day. Explore the countries to find it.',
    today: 'Today’s clues', region: 'It is hiding in', letter: 'The country’s name starts with', flag: 'Its flag', soon_letter: '2nd clue at noon', soon_flag: '3rd clue at 6 pm',
    found: 'The treasure has been found! Well done to the winning family 🎉', guest: 'Ask your parents to create an account to take part.', rules: 'Rules',
    win_title: 'YOU FOUND THE TREASURE!', win_sub: 'Amazing! The Christmas treasure was hiding here. Show this screen to your parents: your family wins Mokalibo for life, free, forever!', win_btn: 'Great! 🎉',
    banner: 'Christmas treasure hunt: a lifetime subscription is hidden in a country! Create your free account to play',
    regions: { africa: 'Africa', europe: 'Europe', asia: 'Asia', americas: 'the Americas', oceania: 'Oceania' },
  },
  de: {
    title: 'Weihnachts-Schatzsuche', sub: 'In einem Land der Welt ist ein lebenslanges Abo versteckt! Es wechselt jeden Tag sein Versteck. Entdecke die Länder, um es zu finden.',
    today: 'Hinweise des Tages', region: 'Es versteckt sich in', letter: 'Der Name des Landes beginnt mit', flag: 'Seine Flagge', soon_letter: '2. Hinweis um 12 Uhr', soon_flag: '3. Hinweis um 18 Uhr',
    found: 'Der Schatz wurde gefunden! Glückwunsch an die Gewinnerfamilie 🎉', guest: 'Bitte deine Eltern, ein Konto anzulegen, um mitzumachen.', rules: 'Teilnahmebedingungen',
    win_title: 'DU HAST DEN SCHATZ GEFUNDEN!', win_sub: 'Unglaublich! Der Weihnachtsschatz war hier versteckt. Zeig diesen Bildschirm schnell deinen Eltern: Eure Familie bekommt Mokalibo für immer, kostenlos!', win_btn: 'Super! 🎉',
    banner: 'Weihnachts-Schatzsuche: In einem Land ist ein lebenslanges Abo versteckt! Kostenloses Konto anlegen und mitspielen',
    regions: { africa: 'Afrika', europe: 'Europa', asia: 'Asien', americas: 'Amerika', oceania: 'Ozeanien' },
  },
  pt: {
    title: 'Caça ao tesouro de Natal', sub: 'Uma assinatura vitalícia está escondida num país do mundo! Muda de esconderijo todos os dias. Explora os países para a encontrar.',
    today: 'Pistas do dia', region: 'Está escondido em', letter: 'O nome do país começa por', flag: 'A sua bandeira', soon_letter: '2.ª pista ao meio-dia', soon_flag: '3.ª pista às 18 h',
    found: 'O tesouro foi encontrado! Parabéns à família vencedora 🎉', guest: 'Pede aos teus pais para criarem uma conta para participar.', rules: 'Regulamento',
    win_title: 'ENCONTRASTE O TESOURO!', win_sub: 'Incrível! O tesouro de Natal estava escondido aqui. Mostra depressa este ecrã aos teus pais: a vossa família ganha Mokalibo para sempre, grátis!', win_btn: 'Fantástico! 🎉',
    banner: 'Caça ao tesouro de Natal: uma assinatura vitalícia está escondida num país! Cria a tua conta grátis para jogar',
    regions: { africa: 'África', europe: 'Europa', asia: 'Ásia', americas: 'Américas', oceania: 'Oceânia' },
  },
  ar: {
    title: 'البحث عن كنز عيد الميلاد', sub: 'اشتراك مدى الحياة مخبأ في بلد من بلدان العالم! يغيّر مخبأه كل يوم. استكشف البلدان لتجده.',
    today: 'تلميحات اليوم', region: 'إنه مختبئ في', letter: 'اسم البلد يبدأ بـ', flag: 'علمه', soon_letter: 'التلميح الثاني عند الظهر', soon_flag: 'التلميح الثالث عند السادسة مساءً',
    found: 'تم العثور على الكنز! تهانينا للعائلة الفائزة 🎉', guest: 'اطلب من والديك إنشاء حساب للمشاركة.', rules: 'الشروط',
    win_title: 'لقد وجدت الكنز!', win_sub: 'رائع! كان كنز عيد الميلاد مختبئًا هنا. أرِ هذه الشاشة لوالديك بسرعة: عائلتك تربح Mokalibo مدى الحياة مجانًا!', win_btn: 'رائع! 🎉',
    banner: 'البحث عن كنز عيد الميلاد: اشتراك مدى الحياة مخبأ في بلد ما! أنشئ حسابك المجاني لتلعب',
    regions: { africa: 'أفريقيا', europe: 'أوروبا', asia: 'آسيا', americas: 'الأمريكتين', oceania: 'أوقيانوسيا' },
  },
}
export const treasureTxt = (lang) => TREASURE_TXT[lang] || (lang === 'bm' ? TREASURE_TXT.fr : TREASURE_TXT.en)
export const RULES_URL = (lang) => (lang === 'de' ? '/tresor.html#de' : lang === 'fr' || lang === 'bm' ? '/tresor.html' : '/tresor.html#en')
