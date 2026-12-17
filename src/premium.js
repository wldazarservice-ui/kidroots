import { referralCode } from './track'
// Modele « freemium » : tous les pays sont jouables, avec 30 nouveaux chapitres gratuits par enfant (3 par jour).
// La Formule Famille (abonnement mensuel ou annuel, 5 enfants / 5 appareils) rend tout illimite.
// Les montants doivent correspondre a PLANS dans netlify/lib/shared.mjs.
export const DAILY_FREE_CHAPTERS = 3
export const PLANS = {
  month: { cents: 199, label: '1,99 €' },
  year: { cents: 1499, label: '14,99 €', perMonth: '1,25 €', savePct: 37 },
  teacher_month: { cents: 499, label: '4,99 €' },
  teacher_year: { cents: 3900, label: '39 €', perMonth: '3,25 €', savePct: 35 },
}
// Ecoles : sur devis (facture, virement a 30 jours), a partir de ce prix par an
export const SCHOOL_FROM = '149 €'
export const PRICE_LABEL = PLANS.month.label

// Interrupteur : le paiement n'est actif que si VITE_PAYWALL_ENABLED=true dans Netlify.
// Tant qu'il est desactive, toute l'app reste gratuite (aucun pays verrouille).
export const PAYWALL_ENABLED = import.meta.env.VITE_PAYWALL_ENABLED === 'true'

// Limite quotidienne : daily = { date: 'AAAA-MM-JJ', ids: [chapitres commences ce jour] }
export const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const todayIds = (child) => (child?.daily?.date === todayKey() ? child.daily.ids || [] : [])
// Plafond gratuit : 30 nouveaux chapitres au total par enfant (depuis le 13/10/2026), toujours 3 par jour maximum.
// freeIds = chapitres ouverts gratuitement (liste gardee meme apres « Reinitialiser la progression »).
export const FREE_CHAPTERS_TOTAL = 30
// Plafond par famille (compte parent) : supprimer puis recreer un profil ne remet pas les compteurs a zero.
// famFree = liste gardee sur users/{uid}.freeChapters (une entree par chapitre gratuit ouvert, tous enfants confondus).
export const FREE_CHAPTERS_FAMILY = 60
export const freeIds = (child) => child?.freeIds || []
export const freeLeft = (child, premium) =>
  !PAYWALL_ENABLED || premium ? Infinity : Math.max(0, FREE_CHAPTERS_TOTAL - freeIds(child).length)
export const chaptersLeft = (child, premium) =>
  !PAYWALL_ENABLED || premium ? Infinity : Math.min(Math.max(0, DAILY_FREE_CHAPTERS - todayIds(child).length), freeLeft(child, premium))
// Un chapitre deja termine ou deja commence aujourd'hui reste toujours accessible
// Jeux : illimites pour tout le monde depuis le 13/10/2026 (seuls les nouveaux chapitres sont limites).
// gameDaily = { date, n } reste compte pour les statistiques, sans limite.
export const DAILY_FREE_GAMES = Infinity
export const gamesPlayedToday = (child) => (child?.gameDaily?.date === todayKey() ? child.gameDaily.n || 0 : 0)
export const gamesLeft = () => Infinity
export const canOpenChapter = (child, chapterId, isDone, premium, famUsed = 0) =>
  !PAYWALL_ENABLED || premium || isDone || todayIds(child).includes(chapterId) || freeIds(child).includes(chapterId)
  || (todayIds(child).length < DAILY_FREE_CHAPTERS && freeIds(child).length < FREE_CHAPTERS_TOTAL && famUsed < FREE_CHAPTERS_FAMILY)
// Pourquoi un chapitre est bloque : 'total' (30 chapitres gratuits utilises) ou 'chapters' (3 du jour)
export const limitReason = (child, famUsed = 0) => (freeIds(child).length >= FREE_CHAPTERS_TOTAL || famUsed >= FREE_CHAPTERS_FAMILY ? 'total' : 'chapters')

async function call(path, user, body) {
  const token = await user.getIdToken()
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify(body || {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

// Ouvre la page de paiement Stripe
export async function startCheckout(user, { waiver, plan = 'year' } = {}) {
  const data = await call('/api/create-checkout', user, { waiver: waiver === true, plan, ref: referralCode() })
  if (data.alreadyPremium) return { alreadyPremium: true }
  window.location.assign(data.url)
  return { redirected: true }
}

// Au retour de Stripe : confirme le paiement cote serveur
export async function confirmCheckout(user, sessionId) {
  const data = await call('/api/confirm-checkout', user, { sessionId })
  return data.premium ? data : null
}

// Etat du compte cote serveur (abonnement, acces a vie, acces offert)
export async function fetchAccountStatus(user) {
  return call('/api/account-status', user)
}

// Espace client Stripe (changer de formule, factures, resilier)
export async function openBillingPortal(user, flow) {
  const data = await call('/api/billing-portal', user, flow ? { flow } : {})
  window.location.assign(data.url)
}

// Suppression definitive du compte (profils enfants, appareils, compte de connexion)
export async function deleteAccount(user) {
  return call('/api/delete-account', user, { confirm: true })
}

// Tableau de bord du proprietaire
export async function fetchMetrics(user, days = 30) {
  const token = await user.getIdToken()
  const res = await fetch(`/api/metrics?days=${days}`, { headers: { authorization: `Bearer ${token}` } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

export const OWNER_EMAILS = ['wld.azarservice@gmail.com']
export const isOwnerEmail = (email) => !!email && OWNER_EMAILS.includes(email.toLowerCase())

// ── Cartes cadeaux ─────────────────────────────────────────────
export const GIFT_PRICE_FULL = '14,99 €'
// Prix de Noel 2026 (le serveur applique le meme prix : netlify/lib/shared.mjs GIFT_PROMO)
export const GIFT_PROMO_END = Date.parse('2026-12-25T00:00:00+01:00')
export const giftPromo = () => Date.now() < GIFT_PROMO_END
export const GIFT_PRICE = giftPromo() ? '9,99 €' : GIFT_PRICE_FULL
// Remplace le prix de la carte cadeau dans un texte (fr/de/pt/ar « 14,99 € », en « €14.99 »)
export const withGiftPrice = (s) => !giftPromo() ? s : String(s).replace(/14,99 €/g, '9,99 €').replace(/€14\.99/g, '€9.99')
async function post(path, body, user) {
  const headers = { 'content-type': 'application/json' }
  if (user) headers.authorization = `Bearer ${await user.getIdToken()}`
  const res = await fetch(path, { method: 'POST', headers, body: JSON.stringify(body || {}) })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}
export async function startGiftCheckout(info, user) {
  const data = await post('/api/create-gift-checkout', info, user)
  window.location.assign(data.url)
}
export const giftStatus = (sessionId) => post('/api/gift-status', { sessionId })
export const redeemGift = (user, code) => post('/api/redeem-gift', { code }, user)
