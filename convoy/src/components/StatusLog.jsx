import styles from './StatusLog.module.css'

const ICON = { ok: '✓', err: '✗', warn: '!', work: '…', info: '·' }

export function StatusLog({ lines }) {
  if (!lines.length) return null
  return (
    <ul className={styles.log}>
      {lines.map((l, i) => (
        <li key={i} className={`${styles.line} ${styles[l.type]}`}>
          <span className={styles.icon}>{ICON[l.type] ?? '·'}</span>
          {l.text}
        </li>
      ))}
    </ul>
  )
}