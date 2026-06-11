import { useState } from 'react'
import { StatusLog }             from '../components/StatusLog.jsx'
import { useLogger }             from '../lib/useLogger.js'
import { generateKeyPair, signChallenge } from '../lib/crypto.js'
import { savePrivateKey, loadPrivateKey, saveToken  } from '../lib/storage.js'
import { register, getChallenge, verifyLogin } from '../lib/api.js'
import styles from './AuthScreen.module.css'

export default function AuthScreen({ onBack, onSuccess }) {
  const [mode, setMode]       = useState('login')
  const [username, setUsername] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { lines, log, clear } = useLogger()

  function switchMode(m) {
    setMode(m)
    setUsername('')
    clear()
  }

  // ── Register ──────────────────────────────────────────
  async function doRegister() {
    log('Генерация ключевой пары Ed25519…', 'work')
    const { privateKeyHex, publicKeyHex } = await generateKeyPair()
    log('Ключи сгенерированы', 'ok')

    log('Отправка публичного ключа на сервер…', 'work')
    const data = await register(username, publicKeyHex)

    savePrivateKey(username, privateKeyHex)
    log('Приватный ключ сохранён на устройстве', 'ok')
    log('Регистрация завершена', 'ok')

    onSuccess({
      username:     data.login ?? username,
      type:         'register',
      publicKeyHex,
      challenge:    null,
      signature:    null,
    })
  }

  // ── Login ─────────────────────────────────────────────
  async function doLogin() {
    const privateKeyHex = loadPrivateKey(username)
    if (!privateKeyHex) {
      throw new Error('Приватный ключ не найден — сначала зарегистрируйтесь')
    }

    log('Запрос challenge у сервера…', 'work')
    const { challenge } = await getChallenge(username)
    log('Challenge получен', 'ok')

    log('Подписание challenge приватным ключом…', 'work')
    const signature = await signChallenge(privateKeyHex, challenge)
    log('Подпись создана', 'ok')

   log('Отправка подписи на сервер…', 'work')
    const result = await verifyLogin(username, signature)  // ← одна строка
    saveToken(result.token)
    log('Сервер подтвердил подпись', 'ok')
   // ← добавить
    log('Сервер подтвердил подпись', 'ok')

    onSuccess({
      username,
      type:         'login',
      publicKeyHex: null,
      challenge,
      signature,
      serverResponse: result,
    })
  }

  async function handleSubmit() {
    const trimmed = username.trim()
    if (!trimmed) { log('Введите логин', 'warn'); return }

    clear()
    setIsLoading(true)
    try {
      if (mode === 'register') await doRegister()
      else                     await doLogin()
    } catch (err) {
      log(err.message, 'err')
    } finally {
      setIsLoading(false)
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') handleSubmit()
  }

  const btnLabel = mode === 'login' ? 'Войти' : 'Зарегистрироваться'

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>

        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.brandName}>mrdk</span>
          <span className={styles.brandTag}>Ed25519</span>
        </div>

        {/* Mode toggle */}
        <div className={styles.modeToggle}>
          <button
            className={`${styles.modeBtn} ${mode === 'login' ? styles.active : ''}`}
            onClick={() => switchMode('login')}
          >Войти</button>
          <button
            className={`${styles.modeBtn} ${mode === 'register' ? styles.active : ''}`}
            onClick={() => switchMode('register')}
          >Регистрация</button>
        </div>

        {/* Field */}
        <div className={styles.fieldLabel}>Логин</div>
        <div className={styles.inputRow}>
          <span className={styles.inputPrefix}>@</span>
          <input
            className={styles.input}
            type="text"
            placeholder="твой_ник"
            autoComplete="off"
            spellCheck={false}
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={isLoading}
            autoFocus
          />
        </div>

        {/* Action */}
        <button
          className={styles.actionBtn}
          onClick={handleSubmit}
          disabled={isLoading || !username.trim()}
        >
          {isLoading
            ? <><span className={styles.spinner}>⟳</span>{btnLabel}…</>
            : btnLabel}
        </button>

        {/* Status log */}
        <StatusLog lines={lines} />

        <button className={styles.backLink} onClick={onBack}>
          ← Назад
        </button>
      </div>
    </div>
  )
}