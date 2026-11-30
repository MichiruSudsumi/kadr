import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { ProState } from './types'
import { apiGetLicense, getApiBase } from './api'

const PRO_KEY = 'kadr-pro'
const PRO_EMAIL_KEY = 'kadr-pro-email'
const KIE_KEY = 'kadr-kie-key'

export function usePersistent<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw != null) return JSON.parse(raw) as T
    } catch {
      /* ignore */
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* quota — ignore */
    }
  }, [key, value])
  return [value, setValue] as const
}

interface AccessCtx {
  pro: ProState | null
  proEmail: string
  setProEmail: (e: string) => void
  activate: (plan: 'month' | 'lifetime') => void
  applyLicense: (l: { plan: 'month' | 'lifetime'; expiresAt: number | null }) => void
  deactivate: () => void
  kieKey: string
  setKieKey: (k: string) => void
  requirePro: (onNeed: () => void) => boolean
}

const Ctx = createContext<AccessCtx | null>(null)

export function AccessProvider({ children }: { children: ReactNode }) {
  const [pro, setPro] = usePersistent<ProState | null>(PRO_KEY, null)
  const [proEmail, setProEmailState] = usePersistent<string>(PRO_EMAIL_KEY, '')
  const [kie, setKie] = usePersistent<{ key: string }>(KIE_KEY, { key: '' })

  const setProEmail = useCallback(
    (e: string) => setProEmailState(e.trim().toLowerCase()),
    [setProEmailState]
  )

  const activate = useCallback(
    (plan: 'month' | 'lifetime') => {
      const now = Date.now()
      setPro({
        plan,
        activatedAt: now,
        expiresAt: plan === 'month' ? now + 30 * 24 * 3600 * 1000 : null,
      })
    },
    [setPro]
  )

  const applyLicense = useCallback(
    (l: { plan: 'month' | 'lifetime'; expiresAt: number | null }) => {
      setPro({ plan: l.plan, activatedAt: Date.now(), expiresAt: l.expiresAt })
    },
    [setPro]
  )

  const deactivate = useCallback(() => {
    setPro(null)
    setProEmailState('')
  }, [setPro, setProEmailState])

  const setKieKey = useCallback(
    (k: string) => setKie({ key: k.trim() }),
    [setKie]
  )

  const requirePro = useCallback(
    (onNeed: () => void) => {
      if (pro && (pro.expiresAt === null || pro.expiresAt > Date.now())) return true
      onNeed()
      return false
    },
    [pro]
  )

  // Обновление лицензии с сервера при старте (если API настроен и есть email)
  useEffect(() => {
    if (!getApiBase() || !proEmail) return
    let cancelled = false
    apiGetLicense(proEmail)
      .then((l) => {
        if (cancelled) return
        if (l.active && l.plan) {
          setPro({ plan: l.plan, activatedAt: Date.now(), expiresAt: l.expiresAt })
        } else {
          setPro(null)
        }
      })
      .catch(() => {
        /* сервер недоступен — оставляем локальное состояние */
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Ctx.Provider
      value={{
        pro,
        proEmail,
        setProEmail,
        activate,
        applyLicense,
        deactivate,
        kieKey: kie.key,
        setKieKey,
        requirePro,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useAccess() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAccess outside provider')
  return ctx
}

export const fmtDate = (ts: number) =>
  new Date(ts).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
