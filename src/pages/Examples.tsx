import { useState } from 'react'
import { usePersistent } from '@/lib/store'
import { seedExamples } from '@/lib/seed'
import type { ExampleItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Reveal } from '@/components/Reveal'
import { EmptyNote } from './WorldBible'
import { FilmIcon, PlusIcon, TrashIcon } from '@/components/icons'

const uid = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

const KIND_STYLE: Record<ExampleItem['kind'], string> = {
  '2D': 'border-emerald-500/40 text-emerald-400',
  '3D': 'border-sky-500/40 text-sky-400',
  Моушн: 'border-amber-500/40 text-amber-400',
  Принципы: 'border-rose-500/40 text-rose-400',
}

const KINDS: ExampleItem['kind'][] = ['2D', '3D', 'Моушн', 'Принципы']

export function Examples() {
  const [items, setItems] = usePersistent<ExampleItem[]>('kadr-examples', seedExamples)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Omit<ExampleItem, 'id'>>({
    title: '',
    kind: '2D',
    technique: '',
    source: '',
    note: '',
  })

  const save = () => {
    if (!form.title.trim()) return
    setItems([{ ...form, id: uid() }, ...items])
    setOpen(false)
    setForm({ ...form, title: '', technique: '', source: '', note: '' })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <Reveal>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Образы и примеры анимации</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Библиотека приёмов, на которую опирается продакшен: покадровый риффл, принципы анимации, 3D-техники и моушн-графика. Каждый пример — с пометкой, где именно его применять.
        </p>
      </Reveal>

      <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <Badge key={k} variant="outline" className={KIND_STYLE[k]}>
              {k} · {items.filter((i) => i.kind === k).length}
            </Badge>
          ))}
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <PlusIcon className="size-4" />
          Пример
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyNote text="Примеров пока нет — добавьте первый." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((it) => (
            <Reveal key={it.id}>
              <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                      <FilmIcon className="size-4" />
                    </span>
                    <div>
                      <Badge variant="outline" className={KIND_STYLE[it.kind]}>{it.kind}</Badge>
                      <h3 className="mt-1.5 font-display text-base font-semibold">{it.title}</h3>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Удалить ${it.title}`}
                    onClick={() => setItems(items.filter((x) => x.id !== it.id))}
                  >
                    <TrashIcon className="size-4 text-muted-foreground" />
                  </Button>
                </div>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Техника</dt>
                    <dd className="mt-0.5 leading-relaxed text-foreground/90">{it.technique}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Источник</dt>
                    <dd className="mt-0.5 text-foreground/90">{it.source}</dd>
                  </div>
                  {it.note && (
                    <div className="rounded-lg bg-accent px-3 py-2">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-primary">Где применять</dt>
                      <dd className="mt-0.5 leading-relaxed text-foreground/90">{it.note}</dd>
                    </div>
                  )}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display">Новый пример</DialogTitle>
            <DialogDescription>Приём или референс, на который можно сослаться из карточек сцен.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ex-title">Название *</Label>
                <Input id="ex-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Тип</Label>
                <Select value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v as ExampleItem['kind'] })}>
                  <SelectTrigger aria-label="Тип примера">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {KINDS.map((k) => (
                      <SelectItem key={k} value={k}>{k}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ex-tech">Техника</Label>
              <Textarea id="ex-tech" rows={2} value={form.technique} onChange={(e) => setForm({ ...form, technique: e.target.value })} placeholder="Покадровый риффл, 3 слоя глубины, цикл 48 кадров" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ex-src">Источник</Label>
              <Input id="ex-src" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Видео-пример, 12 сек / Иллюстрированный разбор" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ex-note">Где применять</Label>
              <Textarea id="ex-note" rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Отмена</Button>
            <Button onClick={save} disabled={!form.title.trim()}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
