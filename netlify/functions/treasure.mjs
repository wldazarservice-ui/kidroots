// Chasse au tresor de Noel : 1 acces a vie (Formule Famille) cache dans un pays, qui change de pays chaque jour.
// - La cachette du jour est calculee ICI avec un secret stocke dans Firestore (contest/xmas2026, illisible par les clients).
// - Indices progressifs (heure de Berlin) : continent des minuit, 1re lettre du pays a 12 h, drapeau a 18 h.
// - Le 1er compte parent qui ouvre le bon pays gagne (transaction : un seul gagnant).
// GET  /api/treasure?lang=fr  -> { active, found, date, hints: { region, letter?, flag? } }
// POST /api/treasure { code }  (connecte) -> { win } | { found } | { error }
import crypto from 'node:crypto'
import { verifyUser, db, json, FieldValue, TIERS, sendMail, ownerEmails } from '../lib/shared.mjs'
import { WORLD_META } from '../../src/data/world/meta.gen.js'

const ID = 'xmas2026'
const START = '2026-12-07'
const END = '2027-01-06' // inclus (heure de Berlin)
const MAX_TRIES = 30 // pays verifies par compte et par jour

// Pays riches (fiches completes) + pays « monde »
const RICH = { ML: 'africa', SN: 'africa', MA: 'africa', NG: 'africa', EG: 'africa', ET: 'africa', ZA: 'africa', FR: 'europe', DE: 'europe', IT: 'europe', GR: 'europe', JP: 'asia', CN: 'asia', IN: 'asia', TR: 'asia', BR: 'americas', MX: 'americas', AR: 'americas', PE: 'americas', CA: 'americas' }
const REGION = { ...Object.fromEntries(Object.entries(WORLD_META).map(([c, m]) => [c, m.region])), ...RICH }
const CODES = Object.keys(REGION).sort()
const FLAG = (c) => String.fromCodePoint(...[...c].map((x) => 0x1f1a5 + x.charCodeAt(0)))

const berlin = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]))
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }
}

async function contest() {
  const ref = db().doc(`contest/${ID}`)
  let snap = await ref.get()
  if (!snap.exists || !snap.data().secret) {
    await db().runTransaction(async (tx) => {
      const s = await tx.get(ref)
      if (!s.exists || !s.data().secret) tx.set(ref, { secret: crypto.randomBytes(32).toString('hex'), createdAt: FieldValue.serverTimestamp() }, { merge: true })
    })
    snap = await ref.get()
  }
  return { ref, data: snap.data() }
}

// Pays du jour : tirage deterministe (secret + date), jamais deux jours de suite au meme endroit
function hideout(secret, date) {
  const pick = (d) => CODES[crypto.createHmac('sha256', secret).update(d).digest().readUInt32BE(0) % CODES.length]
  const prev = new Date(`${date}T12:00:00Z`); prev.setUTCDate(prev.getUTCDate() - 1)
  let c = pick(date)
  if (c === pick(prev.toISOString().slice(0, 10))) c = pick(`${date}#2`)
  return c
}

const firstLetter = (code, lang) => {
  let n = code
  try { n = new Intl.DisplayNames([lang === 'bm' ? 'fr' : lang], { type: 'region' }).of(code) || code } catch { /* langue inconnue */ }
  return n.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase()
}

export default async (req) => {
  const { date, hour } = berlin()
  const active = date >= START && date <= END
  const { ref, data } = await contest()
  const found = !!data.winner

  if (req.method === 'GET') {
    const lang = (new URL(req.url).searchParams.get('lang') || 'fr').slice(0, 2)
    if (!active || found) return json(200, { active, found, date, end: END })
    const code = hideout(data.secret, date)
    const hints = { region: REGION[code] }
    if (hour >= 12) hints.letter = firstLetter(code, lang)
    if (hour >= 18) hints.flag = FLAG(code)
    return json(200, { active, found, date, end: END, hints })
  }

  if (req.method !== 'POST') return json(405, { error: 'method' })
  const user = await verifyUser(req)
  if (!user) return json(401, { error: 'auth' })
  if (!active) return json(200, { win: false, active: false })
  if (found) return json(200, { win: false, found: true })
  const code = String((await req.json().catch(() => ({}))).code || '').toUpperCase()
  if (!REGION[code]) return json(400, { error: 'code' })

  // Anti-triche : nombre de pays verifies limite par jour et par compte
  const tries = db().doc(`treasureTries/${user.uid}_${date}`)
  const n = (await tries.get()).data()?.n || 0
  if (n >= MAX_TRIES) return json(429, { error: 'limit' })
  await tries.set({ n: n + 1 }, { merge: true })

  if (code !== hideout(data.secret, date)) return json(200, { win: false })

  const userRef = db().doc(`users/${user.uid}`)
  const res = await db().runTransaction(async (tx) => {
    const [c, u] = await Promise.all([tx.get(ref), tx.get(userRef)])
    if (c.data()?.winner) return { found: true }
    const d = u.data() || {}
    tx.set(ref, { winner: user.uid, wonAt: FieldValue.serverTimestamp(), wonCountry: code, wonDate: date }, { merge: true })
    // Acces a vie : meme mecanisme que les acces offerts (comp), jamais retire par la synchro Stripe
    const limits = d.school || d.tier === 'teacher' ? {} : { tier: 'family', ...TIERS.family }
    tx.set(userRef, { premium: true, comp: true, treasure: ID, premiumAt: d.premiumAt || FieldValue.serverTimestamp(), ...limits }, { merge: true })
    return { win: true, hadSub: !!d.subscriptionId && ['active', 'trialing', 'past_due'].includes(d.subStatus) }
  })
  if (res.found) return json(200, { win: false, found: true })

  // Prevenir le proprietaire (abonnement Stripe en cours a arreter a la main le cas echeant)
  await sendMail({
    to: ownerEmails(),
    subject: '🎁 Trésor de Noël trouvé !',
    text: `Le trésor de Noël a été trouvé le ${date} (pays : ${code}).\nCompte gagnant : ${user.email || user.uid} (uid ${user.uid}).\n${res.hadSub ? '⚠️ Ce compte a un abonnement Stripe en cours : pense à l’arrêter (il a maintenant l’accès à vie).' : 'Pas d’abonnement Stripe en cours.'}\nL’accès à vie est déjà activé (comp: true, treasure: ${ID}).`,
  }).catch(() => {})
  return json(200, { win: true })
}

export const config = { path: '/api/treasure' }
