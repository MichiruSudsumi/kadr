import { useState } from 'react'
import { usePersistent } from '@/lib/store'
import { seedScenes } from '@/lib/seed'
import type { SceneRef } from '@/lib/types'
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
import { CameraIcon, PlusIcon, TrashIcon } from '@/components/icons'
import { cn } from '@/lib/utils'

const uid = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

const COMPLEXITY_STYLE: Record<SceneRef['complexity'], string> = {
  Простая: 'border-emerald-500/40 text-emerald-400',
  Средняя: 'border-sky-500/40 text-sky-400',
  Сложная: 'border-amber-500/40 text-amber-400',
  Эпик: 'border-rose-500/40 text-rose-400',
}

const COMPLEXITIES: SceneRef['complexity'][] = ['Простая', 'Средняя', 'Сложная', 'Эпик']

export function Scenes() {
  const [scenes, setScenes] = usePersistent<SceneRef[]>('kadr-scenes', seedScenes)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Omit<SceneRef, 'id'>>({
    code: '',
    title: '',
    act: '',
    description: '',
    camera: '',
    lighting: '',
    mood: '',
    complexity: 'Средняя',
    refs: [],
  })
  const [refsText, setRefsText] = useState('')

  const save = () => {
    if (!form.title.trim()) return
    setScenes([
      { ...form, id: uid(), refs: refsText.split('\n').map((s) => s.trim()).filter(Boolean) },
      ...scenes,
    ])
    setOpen(false)
    setForm({ ...form, code: '', title: '', act: '', description: '', camera: '', lighting: '', mood: '' })
    setRefsText('')
  }

  const byComplexity = (c: SceneRef['complexity']) => scenes.filter((s) => s.complexity === c)

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <Reveal>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Референсы сложных сцен</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Каждая сложная сцена — карточка с камерой, светом и настроением. Отметка сложности помогает планировать бюджет: «Эпик» — это отдельный спринт, а не пятница.
        </p>
      </Reveal>

      <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {COMPLEXITIES.map((c) => (
            <Badge key={c} variant="outline" className={cn('gap-1.5', COMPLEXITY_STYLE[c])}>
              {c} · {byComplexity(c).length}
            </Badge>
          ))}
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <PlusIcon className="size-4" />
          Сцена
        </Button>
      </div>

      {scenes.length === 0 ? (
        <EmptyNote text="Сцен пока нет — добавьте первую карточку." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {scenes.map((s) => (
            <Reveal key={s.id}>
              <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                      <CameraIcon className="size-4" />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">{s.code || 'БЕЗ КОДА'}</p>
                      <h3 className="font-display text-base font-semibold">{s.title}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={COMPLEXITY_STYLE[s.complexity]}>
                      {s.complexity}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Удалить ${s.title}`}
                      onClick={() => setScenes(scenes.filter((x) => x.id !== s.id))}
                    >
                      <TrashIcon className="size-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>

                {s.act && <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{s.act}</p>}
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">{s.description}</p>

                <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
                  {s.camera && <Row k="Камера" v={s.camera} />}
                  {s.lighting && <Row k="Свет" v={s.lighting} />}
                  {s.mood && (
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Настроение</dt>
                      <dd className="mt-0.5 italic text-foreground/90">«{s.mood}»</dd>
                    </div>
                  )}
                </dl>

                {s.refs.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {s.refs.map((r) => (
                      <Badge key={r} variant="secondary" className="font-normal">{r}</Badge>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Новая сцена</DialogTitle>
            <DialogDescription>Карточка для сложных сцен: чем подробнее камера и свет, тем меньше переделок на продакшене.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sc-code">Код сцены</Label>
              <Input id="sc-code" placeholder="EP01-SC14" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sc-title">Название *</Label>
              <Input id="sc-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sc-act">Акт / позиция в сюжете</Label>
              <Input id="sc-act" placeholder="Акт 2 · Кульминация" value={form.act} onChange={(e) => setForm({ ...form, act: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Сложность</Label>
              <Select
                value={form.complexity}
                onValueChange={(v) => setForm({ ...form, complexity: v as SceneRef['complexity'] })}
              >
                <SelectTrigger aria-label="Сложность сцены">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMPLEXITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="sc-desc">Описание</Label>
              <Textarea id="sc-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sc-cam">Камера</Label>
              <Textarea id="sc-cam" rows={2} value={form.camera} onChange={(e) => setForm({ ...form, camera: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sc-light">Свет</Label>
              <Textarea id="sc-light" rows={2} value={form.lighting} onChange={(e) => setForm({ ...form, lighting: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="sc-mood">Настроение</Label>
              <Input id="sc-mood" placeholder="Страх → принятие" value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="sc-refs">Список референсов (каждый с новой строки)</Label>
              <Textarea id="sc-refs" rows={3} value={refsText} onChange={(e) => setRefsText(e.target.value)} />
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

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
      <dd className="mt-0.5 leading-relaxed text-foreground/90">{v}</dd>
    </div>
  )
}
