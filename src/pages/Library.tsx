import { useCallback, useEffect, useState } from 'react'
import { useAccess, usePersistent, fmtDate } from '@/lib/store'
import type { GenerationDto } from '@/lib/api'
import { apiDeleteGeneration, apiListGenerations, getApiBase } from '@/lib/api'
import type { Generation } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Reveal } from '@/components/Reveal'
import { EmptyNote } from './WorldBible'
import { CopyIcon, FilmIcon, LockIcon, TrashIcon, CheckIcon } from '@/components/icons'

interface Card {
  id: string
  prompt: string
  model: string
  style: string
  ratio: string
  createdAt: number
  status: string
  comment: string
}

export function Library({ onOpenPricing }: { onOpenPricing: () => void }) {
  const { pro } = useAccess()
  const hasPro = pro && (pro.expiresAt === null || pro.expiresAt > Date.now())
  const apiConfigured = getApiBase() !== ''

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <Reveal>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Мои генерации</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Архив сгенерированных референсов: промпт, модель, стиль и дата — чтобы через месяц можно было повторить кадр один в один. С включённым сервером история хранится в КАДР API, без него — локально в браузере.
        </p>
      </Reveal>

      {!hasPro ? (
        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap items-center gap-4 rounded-xl border border-primary/40 bg-primary/5 p-5">
            <span className="grid size-11 place-items-center rounded-lg bg-primary/15 text-primary">
              <LockIcon className="size-5" />
            </span>
            <div className="min-w-52 flex-1">
              <p className="font-display text-sm font-semibold">Архив доступен по PRO</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                После оплаты каждая генерация будет автоматически сохраняться здесь.
              </p>
            </div>
            <Button onClick={onOpenPricing} className="gap-2">
              <LockIcon className="size-4" />
              Разблокировать
            </Button>
          </div>
        </Reveal>
      ) : apiConfigured ? (
        <ApiLibrary />
      ) : (
        <LocalLibrary />
      )}
    </div>
  )
}

/* ---- Серверный архив ---- */

function ApiLibrary() {
  const [items, setItems] = useState<GenerationDto[] | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    apiListGenerations()
      .then((r) => setItems(r.items))
      .catch((e: { message?: string }) => setError(e.message ?? 'Не удалось загрузить архив'))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const remove = (id: string) => {
    apiDeleteGeneration(id)
      .then(() => setItems((cur) => (cur ?? []).filter((g) => g.id !== id)))
      .catch((e: { message?: string }) => setError(e.message ?? 'Не удалось удалить'))
  }

  if (error)
    return (
      <div className="mt-8">
        <EmptyNote text={`Ошибка: ${error}`} />
      </div>
    )
  if (items === null)
    return <p className="mt-8 text-sm text-muted-foreground">Загружаем архив с сервера…</p>
  if (items.length === 0)
    return (
      <div className="mt-8">
        <EmptyNote text="Пока пусто. Сгенерируйте первый кадр — задача появится здесь сразу после создания." />
      </div>
    )

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {items.map((g) => (
        <CardView
          key={g.id}
          card={{
            id: g.id,
            prompt: g.prompt,
            model: g.model,
            style: g.style,
            ratio: g.ratio,
            createdAt: g.createdAt,
            status: g.status,
            comment:
              g.status === 'queued'
                ? 'Задача в очереди kie.ai. Обновление результата — в следующей версии.'
                : '',
          }}
          onDelete={() => remove(g.id)}
        />
      ))}
    </div>
  )
}

/* ---- Локальный архив (fallback без бэкенда) ---- */

function LocalLibrary() {
  const [gens, setGens] = usePersistentLocal()
  if (gens.length === 0)
    return (
      <div className="mt-8">
        <EmptyNote text="Пока пусто. Сгенерируйте первый кадр — он появится здесь автоматически." />
      </div>
    )
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {gens.map((g) => (
        <CardView key={g.id} card={g} onDelete={() => setGens(gens.filter((x) => x.id !== g.id))} />
      ))}
    </div>
  )
}

function usePersistentLocal(): readonly [Generation[], (v: Generation[]) => void] {
  return usePersistent<Generation[]>('kadr-generations', [])
}

/* ---- Карточка ---- */

function CardView({ card, onDelete }: { card: Card; onDelete: () => void }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(card.prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore */
    }
  }
  return (
    <Reveal>
      <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
              <FilmIcon className="size-4" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">{fmtDate(card.createdAt)}</p>
              <p className="font-display text-sm font-semibold">{card.model}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-amber-500/40 text-amber-400">
              {card.status}
            </Badge>
            <Button variant="ghost" size="icon" aria-label="Удалить генерацию" onClick={onDelete}>
              <TrashIcon className="size-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
        <p className="mt-4 flex-1 rounded-lg bg-accent px-3 py-2.5 text-sm leading-relaxed text-foreground/90">
          {card.prompt}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-normal">{card.style}</Badge>
          <Badge variant="secondary" className="font-normal">{card.ratio}</Badge>
          <Button variant="ghost" size="sm" className="ml-auto gap-1.5" onClick={copy}>
            {copied ? <CheckIcon className="size-3.5 text-emerald-400" /> : <CopyIcon className="size-3.5" />}
            {copied ? 'Скопировано' : 'Промпт'}
          </Button>
        </div>
        {card.comment && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{card.comment}</p>}
      </article>
    </Reveal>
  )
}
