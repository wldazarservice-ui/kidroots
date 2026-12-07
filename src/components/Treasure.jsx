import { useTreasure, treasureTxt, RULES_URL } from '../treasure'

const INK = '#1A2A4F'
const REGION_EMOJI = { africa: '🌍', europe: '🌍', asia: '🌏', americas: '🌎', oceania: '🌏' }

// Carte de l'accueil : la chasse au tresor et les indices du jour
export function TreasureCard({ lang, guest, nav }) {
  const d = useTreasure(lang)
  if (!d?.active) return null
  const T = treasureTxt(lang)
  const h = d.hints || {}
  const chip = { display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.16)', borderRadius: 14, padding: '8px 12px', fontSize: 15, fontWeight: 800 }
  return (
    <div className="treasure-card" style={{ background: 'linear-gradient(150deg,#B71C1C,#D32F2F 45%,#1B5E20)', color: 'white', borderRadius: 26, padding: '16px 16px 14px', boxShadow: '0 8px 24px rgba(183,28,28,0.3)', marginBottom: 18, position: 'relative', overflow: 'hidden' }}>
      <div aria-hidden className="float" style={{ position: 'absolute', right: 10, top: 6, fontSize: 52, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>🎁</div>
      <div style={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontSize: 21, fontWeight: 700, paddingRight: 60, lineHeight: 1.15 }}>🗺️ {T.title}</div>
      <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.95, margin: '6px 60px 12px 0', lineHeight: 1.45 }}>{d.found ? T.found : T.sub}</div>
      {!d.found && (
        <>
          <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1.5, textTransform: 'uppercase', opacity: 0.85, marginBottom: 6 }}>🔎 {T.today}</div>
          <div style={{ display: 'grid', gap: 6 }}>
            {h.region && (
              <button type="button" onClick={() => nav?.goRegions?.(h.region)} className="btn-kid soft" style={{ ...chip, border: 'none', color: 'white', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                <span style={{ fontSize: 22 }}>{REGION_EMOJI[h.region]}</span>
                <span style={{ flex: 1 }}>{T.region} <b style={{ color: '#FFE082' }}>{T.regions[h.region]}</b></span>
                <span>→</span>
              </button>
            )}
            <div style={{ ...chip, opacity: h.letter ? 1 : 0.6 }}>
              <span style={{ fontSize: 22 }}>🔤</span>
              {h.letter ? <span>{T.letter} <b style={{ color: '#FFE082', fontSize: 20 }}>{h.letter}</b></span> : <span>🔒 {T.soon_letter}</span>}
            </div>
            <div style={{ ...chip, opacity: h.flag ? 1 : 0.6 }}>
              <span style={{ fontSize: 22 }}>🏳️</span>
              {h.flag ? <span>{T.flag} <span style={{ fontSize: 26, verticalAlign: 'middle' }}>{h.flag}</span></span> : <span>🔒 {T.soon_flag}</span>}
            </div>
          </div>
          {guest && <div style={{ fontSize: 13, fontWeight: 900, marginTop: 10, background: 'rgba(0,0,0,0.18)', borderRadius: 12, padding: '8px 10px' }}>👨‍👩‍👧 {T.guest}</div>}
        </>
      )}
      <a href={RULES_URL(lang)} target="_blank" rel="noopener" style={{ display: 'inline-block', marginTop: 10, fontSize: 12, fontWeight: 800, color: 'white', opacity: 0.85 }}>{T.rules}</a>
    </div>
  )
}

// Ecran de victoire : l'enfant vient d'ouvrir le bon pays
export function TreasureWin({ lang, onClose }) {
  const T = treasureTxt(lang)
  return (
    <div className="sheet-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(26,42,79,0.7)', zIndex: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="anim-pop" style={{ background: 'linear-gradient(180deg,#FFF8E1,#FFFFFF)', borderRadius: 32, padding: '28px 22px', maxWidth: 400, width: '100%', textAlign: 'center', fontFamily: 'Nunito, sans-serif', boxShadow: '0 24px 60px rgba(0,0,0,0.4)', border: '5px solid #FFD54F' }}>
        <div className="anim-starpop" style={{ fontSize: 96, lineHeight: 1 }}>🎁</div>
        <div style={{ fontSize: 30, margin: '4px 0' }}>✨🏆✨</div>
        <div style={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontSize: 28, fontWeight: 700, color: '#C62828', lineHeight: 1.15 }}>{T.win_title}</div>
        <div style={{ fontSize: 16, fontWeight: 800, color: INK, margin: '10px 0 20px', lineHeight: 1.5 }}>{T.win_sub}</div>
        <button className="btn-kid soft anim-glow" onClick={onClose}
          style={{ width: '100%', background: 'linear-gradient(150deg,#D32F2F,#2E7D32)', color: 'white', padding: '16px', fontSize: 19, borderRadius: 20 }}>{T.win_btn}</button>
      </div>
    </div>
  )
}
