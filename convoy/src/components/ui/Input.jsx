import styles from './Input.module.css'

/**
 * Input component.
 *
 * Variants:
 *   plain   – standalone bordered input (default)
 *   prefixed – input wrapped in a row with a visible prefix (e.g. "@")
 *
 * All other props are forwarded to the underlying <input>.
 */
export default function Input({
  prefix,
  type = 'text',
  id,
  label,
  className = '',
  ...rest
}) {
  if (prefix) {
    return (
      <div className={`${styles.inputRow} ${className}`}>
        <span className={styles.prefix} aria-hidden="true">
          {prefix}
        </span>
        <input
          id={id}
          type={type}
          className={styles.prefixedInp}
          {...rest}
        />
      </div>
    )
  }

  return (
    <input
      id={id}
      type={type}
      className={`${styles.inp} ${className}`}
      {...rest}
    />
  )
}
