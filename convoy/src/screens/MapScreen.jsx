import { useState, useEffect } from 'react'
import Topbar from '../components/layout/Topbar'
import { createConvoy, getMyConvoys, finishConvoy } from '../lib/api'

// Форматирует Date → "ДД.ММ.ГГГГ ЧЧ:ММ"
function fmtDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d)) return '—'
  const pad = n => String(n).padStart(2, '0')
  return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Парсит "ДД.ММ.ГГГГ ЧЧ:ММ" → ISO string
function parseLocalDT(str) {
  const m = str.match(/^(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})$/)
  if (!m) return null
  const d = new Date(+m[3], +m[2]-1, +m[1], +m[4], +m[5])
  return isNaN(d) ? null : d.toISOString()
}

function DTInput({ value, onChange, placeholder }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder ?? 'ДД.ММ.ГГГГ ЧЧ:ММ'}
      maxLength={16}
      style={{
        background: 'var(--bg)', border: '1px solid var(--border)',
        borderRadius: '4px', padding: '8px 12px', color: 'var(--text)',
        fontSize: '12px', outline: 'none', width: '100%',
        boxSizing: 'border-box', fontFamily: 'var(--mono, monospace)',
        letterSpacing: '0.05em',
      }}
    />
  )
}

function HoverBtn({ onClick, disabled, children, baseStyle, hoverStyle }) {
  const [hovered, setHovered] = useState(false)
  // Раскладываем border из baseStyle на отдельные свойства
  const style = {
    transition: 'background 0.2s, color 0.2s, borderColor 0.2s, opacity 0.2s',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1,
    ...baseStyle,
    ...(hovered && !disabled ? hoverStyle : {}),
  }
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={style}
    >
      {children}
    </button>
  )
}

export default function MapScreen({ navItems, currentScreen, user, onNavigate, onSignOut }) {
  const [showForm,    setShowForm]    = useState(false)
  const [showFinished,setShowFinished]= useState(false)
  const [convoys,     setConvoys]     = useState([])
  const [busy,        setBusy]        = useState(false)
  const [finishing,   setFinishing]   = useState(null)  // id конвоя который удаляем
  const [form, setForm] = useState({
    name: '', from: '', to: '', startsAt: '', endsAt: '', members: '',
  })

  async function loadConvoys() {
    try {
      const data = await getMyConvoys()
      setConvoys(data ?? [])
    } catch(e) { console.error(e) }
  }

  useEffect(() => { loadConvoys() }, [])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  const now = new Date()
  const active   = convoys.filter(c => new Date(c.endsAt) >= now)
  const finished = convoys.filter(c => new Date(c.endsAt) <  now)

  async function handleCreate() {
    const startsIso = parseLocalDT(form.startsAt)
    const endsIso   = parseLocalDT(form.endsAt)
    if (!form.name || !form.from || !form.to || !startsIso || !endsIso) return
    setBusy(true)
    try {
      await createConvoy({
        name:     form.name,
        from:     form.from,
        to:       form.to,
        startsAt: startsIso,
        endsAt:   endsIso,
        members:  form.members
          ? form.members.split(',').map(s => s.trim()).filter(Boolean)
          : [],
      })
      await loadConvoys()
      setShowForm(false)
      setForm({ name: '', from: '', to: '', startsAt: '', endsAt: '', members: '' })
    } catch(e) { console.error(e) }
    finally { setBusy(false) }
  }

  async function handleFinish(id) {
    setFinishing(id)
    try {
      await finishConvoy(id)
      await loadConvoys()
    } catch(e) { console.error(e) }
    finally { setFinishing(null) }
  }

  // размер карточки зависит от количества активных конвоев
  const cardW = active.length === 1 ? 420
              : active.length === 2 ? 320
              : 260

  const inputStyle = {
    background: 'var(--bg)', border: '1px solid var(--border)',
    borderRadius: '4px', padding: '8px 12px', color: 'var(--text)',
    fontSize: '12px', outline: 'none', width: '100%', boxSizing: 'border-box',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      <Topbar navItems={navItems} currentScreen={currentScreen} user={user}
              onNavigate={onNavigate} onSignOut={onSignOut} />

      <main style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden', background: '#0f1210' }}>

        {/* ── Оверлеи активных конвоев ── */}
        {active.length > 0 && (
          <div style={{
            position: 'absolute', top: '20px', left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex', gap: '12px', zIndex: 10,
            flexWrap: 'wrap', justifyContent: 'center',
            maxWidth: '90vw',
          }}>
            {active.map(c => (
              <div key={c.id} style={{
                width: cardW, background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: '8px',
                padding: active.length === 1 ? '20px 24px' : '14px 18px',
                display: 'flex', flexDirection: 'column',
                gap: active.length === 1 ? '10px' : '6px',
              }}>
                {/* Заголовок */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{
                    fontSize: active.length === 1 ? '14px' : '12px',
                    fontWeight: 600, color: 'var(--text)', flex: 1,
                  }}>
                    {c.name}
                  </span>
                  {(() => {
                    const started = new Date(c.startsAt) <= new Date()
                    return (
                      <span style={{
                        display: 'flex', alignItems: 'center', gap: '4px',
                        fontSize: '9px', letterSpacing: '0.1em',
                        color: started ? 'var(--green)' : 'var(--amber)',
                        textTransform: 'uppercase',
                      }}>
                        <span style={{
                          width: 5, height: 5, borderRadius: '50%',
                          background: started ? 'var(--green)' : 'var(--amber)',
                          animation: 'blink 1.8s ease-in-out infinite',
                        }}/>
                        {started ? 'live' : 'waiting'}
                      </span>
                    )
                  })()}
                </div>

                {/* Маршрут */}
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                  {c.from} → {c.to}
                </div>

                {active.length === 1 && (
                  <>
                    <div style={{ display: 'flex', gap: '20px' }}>
                      <div>
                        <div style={{ fontSize: '9px', color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Старт</div>
                        <div style={{ fontSize: '11px', color: 'var(--text)' }}>{fmtDate(c.startsAt)}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '9px', color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Конец</div>
                        <div style={{ fontSize: '11px', color: 'var(--text)' }}>{fmtDate(c.endsAt)}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--muted)' }}>
                      Лидер: @{c.leaderLogin}
                    </div>
                  </>
                )}

                {/* Кнопка завершить — только лидер */}
                {c.leaderLogin === user?.username && (
                  <HoverBtn
                    onClick={() => handleFinish(c.id)}
                    disabled={finishing === c.id}
                    baseStyle={{
                      marginTop: 4, padding: '6px 0', width: '100%',
                      background: 'rgba(248,113,113,0.08)',
                      border: '1px solid #f87171',
                      borderRadius: '4px', fontSize: '10px',
                      color: '#f87171', letterSpacing: '0.05em',
                    }}
                    hoverStyle={{ background: 'rgba(248,113,113,0.22)' }}
                  >
                    {finishing === c.id ? 'Завершение…' : 'Завершить конвой'}
                  </HoverBtn>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Кнопка создать — по центру снизу ── */}
        <div style={{
          position: 'absolute', bottom: '24px', left: '50%',
          transform: 'translateX(-50%)', zIndex: 10,
        }}>
          <HoverBtn
            onClick={() => setShowForm(true)}
            baseStyle={{
              background: 'rgba(74,222,128,0.08)',
              color: 'var(--green)',
              border: '1px solid var(--green)',
              padding: '10px 32px', borderRadius: '6px',
              fontSize: '12px', letterSpacing: '0.08em', fontWeight: 500,
            }}
            hoverStyle={{ background: 'rgba(74,222,128,0.22)' }}  // ← только background
          >
            + Создать конвой
          </HoverBtn>
        </div>

        {/* ── Кнопка мои конвои — снизу слева ── */}
        <div style={{
          position: 'absolute', bottom: '24px', left: '20px', zIndex: 10,
        }}>
          <HoverBtn
            onClick={() => setShowFinished(true)}
            baseStyle={{
              background: 'var(--amber-dim)', color: 'var(--amber)',
              border: '1px solid var(--amber)', padding: '7px 14px',
              borderRadius: '4px', fontSize: '11px', letterSpacing: '0.05em',
            }}
            hoverStyle={{
              background: 'rgba(251,191,36,0.18)',
            }}
          >
            Мои конвои {finished.length > 0 && `(${finished.length})`}
          </HoverBtn>
        </div>

        {/* ── Оверлей завершённых конвоев ── */}
        {showFinished && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20,
          }}>
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '8px', padding: '24px', width: '400px', maxHeight: '70vh',
              display: 'flex', flexDirection: 'column', gap: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                  Завершённые конвои
                </span>
                <HoverBtn
                  onClick={() => setShowFinished(false)}
                  baseStyle={{
                    background: 'none', border: '1px solid var(--border)',
                    borderRadius: '4px', color: 'var(--muted)',
                    fontSize: '11px', padding: '3px 10px',
                  }}
                  hoverStyle={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text)' }}
                >✕</HoverBtn>
              </div>

              <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {finished.length === 0
                  ? <div style={{ fontSize: '12px', color: 'var(--muted)', textAlign: 'center', padding: '24px 0' }}>
                      Нет завершённых конвоев
                    </div>
                  : finished.map(c => (
                    <div key={c.id} style={{
                      background: 'var(--bg)', border: '1px solid var(--border)',
                      borderRadius: '6px', padding: '12px',
                      display: 'flex', flexDirection: 'column', gap: '4px',
                      opacity: 0.7,
                    }}>
                      <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text)' }}>{c.name}</div>
                      <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{c.from} → {c.to}</div>
                      <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{fmtDate(c.startsAt)} — {fmtDate(c.endsAt)}</div>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}

        {/* ── Форма создания конвоя ── */}
        {showForm && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20,
          }}>
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '8px', padding: '24px', width: '360px',
              display: 'flex', flexDirection: 'column', gap: '12px',
            }}>
              <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                Новый конвой
              </div>

              {[
                { k: 'name',    placeholder: 'Название конвоя' },
                { k: 'from',    placeholder: 'Откуда' },
                { k: 'to',      placeholder: 'Куда' },
                { k: 'members', placeholder: 'Участники (логины через запятую)' },
              ].map(({ k, placeholder }) => (
                <input key={k} value={form[k]} onChange={e => set(k, e.target.value)}
                  placeholder={placeholder} style={inputStyle} />
              ))}

              {[
                { k: 'startsAt', label: 'Старт' },
                { k: 'endsAt',   label: 'Конец' },
              ].map(({ k, label }) => (
                <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.08em' }}>{label}</span>
                  <DTInput value={form[k]} onChange={v => set(k, v)} />
                </div>
              ))}

              <div style={{ fontSize: '9px', color: 'var(--muted)', letterSpacing: '0.05em' }}>
                Формат: ДД.ММ.ГГГГ ЧЧ:ММ — например 24.05.2026 14:30
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <HoverBtn
                  onClick={() => setShowForm(false)}
                  baseStyle={{
                    flex: 1, background: 'none',
                    border: '1px solid var(--border)',
                    borderRadius: '4px', color: 'var(--muted)',
                    fontSize: '11px', padding: '8px',
                  }}
                  hoverStyle={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text)' }}
                >
                  Отмена
                </HoverBtn>
                <HoverBtn
                  onClick={handleCreate}
                  disabled={busy || !form.name || !form.from || !form.to || !parseLocalDT(form.startsAt) || !parseLocalDT(form.endsAt)}
                  baseStyle={{
                    flex: 2, background: 'rgba(74,222,128,0.08)',
                    border: '1px solid var(--green)',
                    borderRadius: '4px', color: 'var(--green)',
                    fontSize: '11px', padding: '8px', letterSpacing: '0.05em',
                  }}
                  hoverStyle={{ background: 'rgba(74,222,128,0.22)' }}
                >
                  {busy ? 'Создание…' : 'Создать'}
                </HoverBtn>
              </div>
            </div>
          </div>
        )}

        {/* blink animation */}
        <style>{`
          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.2; }
          }
        `}</style>
      </main>
    </div>
  )
}