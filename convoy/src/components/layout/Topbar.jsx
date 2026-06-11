import styles from './Topbar.module.css'

/**
 * Shared topbar used by Map, Chat, and Profile screens.
 *
 * Props:
 *   navItems       – [{ label, screen }]
 *   currentScreen  – active screen id
 *   user           – { username }
 *   onNavigate     – (screenId) => void
 *   onSignOut      – () => void
 */
export default function Topbar({
  navItems,
  currentScreen,
  user,
  onNavigate,
  onSignOut,
}) {
  return (
    <header className={styles.topbar}>
      <span className={styles.brand}>mrdk</span>

      <nav className={styles.nav} aria-label="Основная навигация">
        {navItems.map(({ label, screen }) => (
          <button
            key={label}
            className={`${styles.navLink} ${
              currentScreen === screen ? styles.active : ''
            }`}
            onClick={() => onNavigate(screen)}
            aria-current={currentScreen === screen ? 'page' : undefined}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className={styles.right}>
        {user && (
          <button
            className={styles.userBtn}
            onClick={() => onNavigate('profile')}
            title="Профиль"
          >
            <span className={styles.atSign}>@</span>
            {user.username}
          </button>
        )}
        <button className={styles.signOutBtn} onClick={onSignOut}>
          Выйти
        </button>
      </div>
    </header>
  )
}
