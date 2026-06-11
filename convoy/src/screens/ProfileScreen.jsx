import Topbar from '../components/layout/Topbar'
import styles from './ProfileScreen.module.css'

export default function ProfileScreen({
  navItems,
  currentScreen,
  user,
  onNavigate,
  onSignOut,
}) {
  const now     = new Date()
  const timeStr = now.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const dateStr = now.toLocaleDateString('ru', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className={styles.page}>
      <Topbar
        navItems={navItems}
        currentScreen={currentScreen}
        user={user}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />

      <div className={styles.body}>
        {/* Статус сессии */}
        <div className={styles.sessionBanner}>
          <span className={styles.dot} />
          Сессия активна
        </div>

        <div className={styles.heading}>
          Добро пожаловать, <strong>{user?.username}</strong>
        </div>
        <div className={styles.subtext}>
          Вход выполнен через криптографическую подпись Ed25519
        </div>

        <InfoBlock title="Профиль">
          <InfoRow k="Логин"    v={`@${user?.username}`} vClass="hi" />
          <InfoRow k="Метод"    v="passwordless / Ed25519" />
          <InfoRow k="Статус"   v="● authenticated"  vClass="ok" />
          <InfoRow k="Время"    v={`${timeStr} · ${dateStr}`} />
        </InfoBlock>

        <InfoBlock title="Криптография">
          <InfoRow k="Алгоритм"       v="Ed25519 (Edwards-curve DSA)" />
          <InfoRow k="Ключ"           v="32 байта · детерминированный" />
          <InfoRow k="Подпись"        v="64 байта" />
          <InfoRow k="Приватный ключ" v="сохранён на устройстве" vClass="ok" />
        </InfoBlock>

        <button className={styles.mapBtn} onClick={() => onNavigate('map')}>
          ← На карту
        </button>
      </div>

      <footer className={styles.footer}>
        Ed25519 · mrdk · приватный ключ хранится локально
      </footer>
    </div>
  )
}

function InfoBlock({ title, children }) {
  return (
    <div className={styles.infoBlock}>
      <div className={styles.blockTitle}>{title}</div>
      {children}
    </div>
  )
}

function InfoRow({ k, v, vClass }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoKey}>{k}</span>
      <span className={`${styles.infoVal} ${vClass ? styles[vClass] : ''}`}>{v}</span>
    </div>
  )
}