import { useEffect, useState } from 'react'

export default function useCountdown(until) {
  const [now, setNow] = useState(Date.now)
  const seconds = Math.max(0, Math.ceil(((until || 0) - now) / 1000))
  useEffect(() => {
    if (!until) return
    const update = () => {
      const current = Date.now()
      setNow(current)
      if (current >= until) clearInterval(timer)
    }
    const timer = setInterval(update, 1000)
    update()
    return () => clearInterval(timer)
  }, [until])
  return seconds
}
