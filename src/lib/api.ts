// Клиент к КАДР API.
// Базовый URL: localStorage('kadr-api-base') → VITE_API_BASE_URL → DEFAULT_API_BASE.
// Если база пустая или сервер недоступен, приложение работает в локальном демо-режиме.

const DEFAULT_API_BASE = 'https://gdyntfngr4fz6.kimi.place' // верифицированный деплой КАДР API
const BASE_KEY = 'kadr-api-base'
const CLIENT_KEY = 'kadr-client-id'

export const getApiBase = (): string => {
  try {
    const manual = localStorage.getItem(BASE_KEY)
    if (manual) return manual.replace(/\/$/, '')
  } catch {
    /* ignore */
  }
  const env = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL
  if (env) return env.replace(/\/$/, '')
  return DEFAULT_API_BASE
}

export const setApiBase = (base: string) => {
  try {
    if (base.trim()) localStorage.setItem(BASE_KEY, base.trim().replace(/\/$/, ''))
    else localStorage.removeItem(BASE_KEY)
  } catch {
    /* ignore */
  }
}

export const getClientId = (): string => {
  try {
    let id = localStorage.getItem(CLIENT_KEY)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `cid-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(CLIENT_KEY, id)
    }
    return id
  } catch {
    return `cid-${Date.now()}`
  }
}

export interface ApiError {
  status: number
  error: string
  message: string
}

async function req<T>(
  path: string,
  opts: { method?: string; body?: unknown; kieKey?: string } = {}
): Promise<T> {
  const base = getApiBase()
  if (!base) throw { status: 0, error: 'no_api', message: 'API не настроен' } as ApiError
  const headers: Record<string, string> = { 'X-Client-Id': getClientId() }
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  if (opts.kieKey) headers['Authorization'] = `Bearer ${opts.kieKey}`
  let res: Response
  try {
    res = await fetch(base + path, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    })
  } catch {
    throw { status: 0, error: 'network', message: 'Сервер недоступен. Проверьте соединение.' } as ApiError
  }
  const text = await res.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    /* не JSON */
  }
  if (!res.ok) {
    const e = (data ?? {}) as Partial<ApiError>
    throw {
      status: res.status,
      error: e.error ?? 'http_error',
      message: e.message ?? `Ошибка сервера (${res.status})`,
    } as ApiError
  }
  return data as T
}

/* ---- Типы ответов API ---- */

export interface LicenseDto {
  email: string
  active: boolean
  plan: 'month' | 'lifetime' | null
  expiresAt: number | null
}

export interface PaymentDto {
  paymentId: string
  plan: 'month' | 'lifetime'
  amount: number
  currency: string
  status: string
  demo: boolean
  confirmationUrl: string | null
}

export interface GenerationDto {
  id: string
  clientId: string
  prompt: string
  model: string
  style: string
  ratio: string
  createdAt: number
  status: 'queued' | 'done' | 'failed'
  resultUrl: string | null
}

/* ---- Эндпоинты ---- */

export const apiHealth = () => req<{ ok: boolean; service: string; demoMode: boolean }>('/api/health')

export const apiCreatePayment = (plan: 'month' | 'lifetime', email: string) =>
  req<PaymentDto>('/api/payments/create', { method: 'POST', body: { plan, email } })

export const apiDemoConfirm = (paymentId: string) =>
  req<{ paymentId: string; status: string; license: LicenseDto }>('/api/payments/demo-confirm', {
    method: 'POST',
    body: { paymentId },
  })

export const apiGetLicense = (email: string) =>
  req<LicenseDto>(`/api/license?email=${encodeURIComponent(email)}`)

export const apiGenerate = (
  payload: { prompt: string; model: string; style: string; ratio: string },
  kieKey: string
) => req<{ generation: GenerationDto; upstream: unknown }>('/api/generate', { method: 'POST', body: payload, kieKey })

export const apiListGenerations = () =>
  req<{ items: GenerationDto[] }>(`/api/generations?clientId=${encodeURIComponent(getClientId())}`)

export const apiDeleteGeneration = (id: string) =>
  req<{ deleted: boolean; id: string }>(`/api/generations/${encodeURIComponent(id)}?clientId=${encodeURIComponent(getClientId())}`, {
    method: 'DELETE',
  })
