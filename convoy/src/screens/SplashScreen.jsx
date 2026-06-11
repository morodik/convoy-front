import Button from '../components/ui/Button'
import styles from './SplashScreen.module.css'

/**
 * First screen the user sees.
 * onStart / onSignIn both navigate to the auth screen.
 */
export default function SplashScreen({ onStart, onSignIn }) {
  return (
    <div className={styles.screen}>
      <main className={styles.center}>
        <div className={styles.wrap}>
          <div className={styles.brand}>
            <span className={styles.name}>mrdk</span>
            <span className={styles.tag}>v0.1</span>
          </div>

          <p className={styles.desc}>
            Автопробеги, конвои и совместные поездки.
            <br />
            Криптографическая авторизация{' '}
            <span className={styles.highlight}>Ed25519</span>.
          </p>

          <div className={styles.btns}>
            <Button variant="primary" onClick={onStart}>
              Начать путешествие
            </Button>
            <Button variant="secondary" onClick={onSignIn}>
              Войти в аккаунт
            </Button>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>Ed25519 · mrdk</footer>
    </div>
  )
}
