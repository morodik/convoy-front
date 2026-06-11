import styles from './Button.module.css'

/**
 * Unified button component.
 *
 * Variants:
 *   primary   – amber fill (default)
 *   secondary – transparent with border
 *   danger    – red border / text
 *   sm        – small inline button
 *   smDanger  – small danger variant
 */
export default function Button({
  variant = 'primary',
  children,
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  fullWidth = true,
  ...rest
}) {
  const variantClass = styles[variant] ?? styles.primary
  const cls = variant === 'secondary' ? styles.btnSecondary : styles.btn

  return (
    <button
      type={type}
      className={[
        `${cls} ${className}`,
        styles.btn,
        variantClass,
        fullWidth ? styles.full : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
    
  )
}
