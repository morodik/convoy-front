import { useState } from 'react'

export function useLogger() {
  const [lines, setLines] = useState([])

  function log(text, type = 'info') {          // type: ok | err | warn | work | info
    setLines(prev => [...prev, { text, type }])
  }

  function clear() { setLines([]) }

  return { lines, log, clear }
}