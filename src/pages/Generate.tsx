import { useState } from 'react'
import { useAccess, usePersistent } from '@/lib/store'
import { promptPresets, styleChips } from '@/lib/seed'
import type { Generation } from '@/lib/types'
import { apiGenerate, getApiBase, setApiBase } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Reveal } from '@/components/Reveal'
import { cn } from '@/lib/utils'
import { CheckIcon, CopyIcon, KeyIcon, LockIcon, SparkIcon } from '@/components/icons'

const MODELS = ['Kling 2.1 (kie.ai)', 'Runway Gen-4 (kie.ai)', 'Veo 3.1 (kie.ai)']
const RATIOS = ['16:9 — кинокадр', '9:16 — вертикаль', '1:1 — квадрат', '21:9 — ультраширокий']

const uid = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export function Generate({ onOpenPricing }: { onOpenPricing: () => void }) {
  const { pro, kieKey, setKieKey, requirePro } = useAccess()
  const [gens, setGens] = usePersistent<Generation[]>('kadr-generations', [])
  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState(MODELS[0])
  const [ratio, setRatio] = useState(RATIOS[0])
  const [style, setStyle] = useState(styleChips[0])
  const [keyInput, setKeyInput] = useState(kieKey)
  const [keySaved, setKeySaved] = useState(false)
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState<string | null>(null)
  const [genError, setGenError] = useState('')
  const [genNote, setGenNote] = useState('')
  const [apiBaseInput, setApiBaseInput] = useState(getApiBase())

  const hasPro = pro && (pro.expiresAt === null || pro.expiresAt > Date.now())
  const apiConfigured = getApiBase() !== ''

  const insertPreset = (text: string) => {
    setPrompt((p) => (p ? p.trimEnd() + '\n' + text : text))
  }

  const copyPreset = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* clipboard недоступен — ничего страшного */
    }
  }

  const runGeneration = () => {
    if (!requirePro(onOpenPricing)) return
    if (!prompt.trim() || running) return
    setGenError('')
    setGenNote('')

    // Режим живого API: задача уходит через сервер в kie.ai
    if (apiConfigured) {
      if (!kieKey) {
        setGenError('Сначала сохраните API-ключ kie.ai в настройке ниже.')
        return
      }
      setRunning(true)
      setProgress(30)
      apiGenerate(
        { prompt: prompt.trim(), model: model.replace(' (kie.ai)', ''), style, ratio: ratio.split(' ')[0] },
        kieKey
      )
        .then((res) => {
          setProgress(100)
          setGenNote(
            `Задача ${res.generation.id} создана в kie.ai (статус: ${res.generation.status}). Результат появится в «Моих генерациях», когда модель отработает.`
          )
        })
        .catch((e: { message?: string }) => {
          setGenError(e.message ?? 'Генерация не удалась')
        })
        .finally(() => {
          setRunning(false)
          setTimeout(() => setProgress(0), 1200)
        })
      return
    }

    // Локальный демо-режим (без бэкенда)
    setRunning(true)
    setProgress(0)
    const started = Date.now()
    const timer = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - started) / 6000) * 100))
      setProgress(pct)
      if (pct >= 100) {
        clearInterval(timer)
        setRunning(false)
        setGens([
          {
            id: uid(),
            prompt: prompt.trim(),
            model,
            style,
            ratio,
            createdAt: Date.now(),
            status: 'demo',
            comment: kieKey
              ? 'Демо-рендер выполнен. Подключите API, чтобы выполнять реальные генерации через kie.ai.'
              : 'Демо-рендер без ключа. Добавьте API-ключ kie.ai в настройке ниже, чтобы выполнять реальные генерации.',
          },
          ...gens,
        ])
      }
    }, 250)
  }

  const saveKey = () => {
    setKieKey(keyInput)
    setKeySaved(true)
    setTimeout(() => setKeySaved(false), 2000)
  }

  const blurred = !hasPro

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <Reveal>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Генерация референсов</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Промпт-билдер для кадров, персонажей и сцен. Интерфейс виден всем — запуск открывается после оплаты PRO.
        </p>
      </Reveal>

      {!hasPro && (
        <Reveal delay={80}>
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-primary/40 bg-primary/5 p-5">
            <span className="grid size-11 place-items-center rounded-lg bg-primary/15 text-primary">
              <LockIcon className="size-5" />
            </span>
            <div className="min-w-52 flex-1">
              <p className="font-display text-sm font-semibold">Генерация заблокирована</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Оформите PRO: 990 ₽/месяц или 9 900 ₽ навсегда. Промпты и подсказки ниже — бесплатны и останутся доступны.
              </p>
            </div>
            <Button onClick={onOpenPricing} className="gap-2">
              <LockIcon className="size-4" />
              Разблокировать
            </Button>
          </div>
        </Reveal>
      )}

      <div className={cn('mt-8 grid gap-6 lg:grid-cols-5', blurred && 'pointer-events-none select-none opacity-40 blur-[3px]')} aria-hidden={blurred}>
        {/* Builder */}
        <div className="space-y-5 lg:col-span-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="gen-model">Модель (через kie.ai)</Label>
                <Select value={model} onValueChange={setModel} disabled={blurred}>
                  <SelectTrigger id="gen-model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MODELS.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gen-ratio">Формат кадра</Label>
                <Select value={ratio} onValueChange={setRatio} disabled={blurred}>
                  <SelectTrigger id="gen-ratio">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RATIOS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="gen-style">Стиль</Label>
              <div className="flex flex-wrap gap-2">
                {styleChips.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={blurred}
                    onClick={() => setStyle(s)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed',
                      style === s
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border text-muted-foreground hover:border-muted-foreground/50'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="gen-prompt">Промпт</Label>
              <Textarea
                id="gen-prompt"
                rows={6}
                placeholder="Опишите кадр: кто, где, свет, камера, настроение. Или вставьте готовый пример справа…"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={blurred}
              />
              <p className="text-xs text-muted-foreground">
                Совет: структура «тип кадра → субъект → свет → камера → стиль» даёт предсказуемый результат чаще, чем простыня прилагательных.
              </p>
            </div>

            {running ? (
              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Рендер через {model.split(' ')[0]}…</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
            ) : (
              <Button
                className="mt-5 w-full gap-2"
                size="lg"
                onClick={runGeneration}
                disabled={blurred || !prompt.trim()}
              >
                <SparkIcon className="size-4" />
                Сгенерировать кадр
              </Button>
            )}
            {genError && <p className="mt-3 text-sm text-destructive">{genError}</p>}
            {genNote && <p className="mt-3 text-sm text-emerald-400">{genNote}</p>}
          </div>

          {/* Kie.ai key */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <KeyIcon className="size-4 text-primary" />
              <h2 className="font-display text-sm font-semibold">Ключ kie.ai</h2>
              <Badge variant="secondary" className="ml-auto">
                {kieKey ? 'подключён' : 'не задан'}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Ключ хранится в вашем браузере и передаётся сервером в kie.ai при каждой генерации —
              сервер его не сохраняет.
            </p>
            <div className="mt-3 flex gap-2">
              <Input
                type="password"
                placeholder="sk-kie-…"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                disabled={blurred}
                aria-label="API-ключ kie.ai"
              />
              <Button variant="outline" onClick={saveKey} disabled={blurred} className="shrink-0 gap-2">
                {keySaved ? <CheckIcon className="size-4 text-emerald-400" /> : null}
                Сохранить
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              <Label htmlFor="api-base" className="text-xs text-muted-foreground">
                Сервер КАДР API (для разработки; по умолчанию — продакшен-деплой)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="api-base"
                  className="font-mono text-xs"
                  value={apiBaseInput}
                  onChange={(e) => setApiBaseInput(e.target.value)}
                  disabled={blurred}
                />
                <Button
                  variant="outline"
                  className="shrink-0"
                  disabled={blurred}
                  onClick={() => setApiBase(apiBaseInput)}
                >
                  Применить
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Prompt presets */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-sm font-semibold">Примеры и подсказки</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Готовые промпты под типовые задачи продакшена. Вставьте в поле и адаптируйте под свой проект.
            </p>
            <ul className="mt-4 space-y-3">
              {promptPresets.map((p) => (
                <li key={p.id} className="rounded-lg border border-border p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{p.title}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={`Вставить промпт «${p.title}»`}
                        disabled={blurred}
                        onClick={() => insertPreset(p.text)}
                      >
                        <SparkIcon className="size-4 text-primary" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={`Скопировать промпт «${p.title}»`}
                        onClick={() => copyPreset(p.id, p.text)}
                      >
                        {copied === p.id ? <CheckIcon className="size-4 text-emerald-400" /> : <CopyIcon className="size-4 text-muted-foreground" />}
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">{p.text}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="text-[10px] font-normal">{t}</Badge>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {blurred && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Это превью интерфейса. После оплаты всё станет активным без перезагрузки.
        </p>
      )}
    </div>
  )
}
