// Saisons : habillage de Noel (15 nov -> 6 janv, s'allume et s'eteint tout seul) et tampon d'hiver du passeport.
const m = (d) => d.getMonth()

export const isXmas = (d = new Date()) => (m(d) === 10 && d.getDate() >= 15) || m(d) === 11 || (m(d) === 0 && d.getDate() <= 6)

// Tampon d'hiver : gagne en finissant une histoire entre le 1er decembre et le 6 janvier.
// Cle stockee sur le doc enfant : seasonal.winter2026 = true (l'annee est celle du mois de decembre).
export function winterKey(d = new Date()) {
  if (m(d) === 11) return `winter${d.getFullYear()}`
  if (m(d) === 0 && d.getDate() <= 6) return `winter${d.getFullYear() - 1}`
  return null
}
export const winterYear = (key) => key.replace('winter', '')
export const winterKeys = (seasonal) => Object.keys(seasonal || {}).filter((k) => k.startsWith('winter') && seasonal[k]).sort()

// Classe sur <html> : toutes les couleurs de Noel passent par le CSS (.xmas ...)
export function applySeason() {
  try { document.documentElement.classList.toggle('xmas', isXmas()) } catch { /* pas de DOM */ }
}
