import { useRef, useState } from 'react'
import { usePersistent } from '@/lib/store'
import { seedRefs } from '@/lib/seed'
import type { CharacterRef } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import { ImageIcon, PlusIcon, TrashIcon, UsersIcon } from '@/components/icons'

const uid = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

const FIELD_HINTS: { key: keyof Omit<CharacterRef, 'id' | 'image'>; label: string; hint: string; area?: boolean }[] = [
  { key: 'name', label: 'Название листа *', hint: '«Ая — модельный лист», «Ая — эмоции»' },
  { key: 'style', label: 'Стиль рисовки', hint: 'Стилизация 2D, средний детализм, плоский цвет', area: true },
  { key: 'palette', label: 'Палитра', hint: 'Названия цветов и HEX: медь #d98e32…' },
  { key: 'silhouette', label: 'Силуэт', hint: 'Почему персонаж читается в чёрном пятне', area: true },
  { key: 'traits', label: 'Характерные черты', hint: 'Жесты, привычки, предметы в руках', area: true },
  { key: 'pose', label: 'Позы и повороты', hint: 'Анфас, профиль, три четверти; ключевая поза', area: true },
  { key: 'notes', label: 'Примечания для аниматора', hint: 'Блики, линии, что нельзя терять', area: true },
]

export function Characters() {
  const [refs, setRefs] = usePersistent<CharacterRef[]>('kadr-char-refs', seedRefs)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Omit<CharacterRef, 'id'>>({
    name: '',
    style: '',
    palette: '',
    silhouette: '',
    traits: '',
    pose: '',
    notes: '',
    image: undefined,
  })
  const fileRef = useRef<HTMLInputElement>(null)

  const onFile = (file: File | undefined) => {
    if (!file) return
    if (file.size > 2.5 * 1024 * 1024) {
      alert('Изображение больше 2,5 МБ — сожмите его, чтобы хаб оставался быстрым.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result) }))
    reader.readAsDataURL(file)
  }

  const save = () => {
    if (!form.name.trim()) return
    setRefs([{ ...form, id: uid() }, ...refs])
    setOpen(false)
    setForm({ name: '', style: '', palette: '', silhouette: '', traits: '', pose: '', notes: '', image: undefined })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <Reveal>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Референсы героев</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Модельные листы и срезы персонажей: силуэт, палитра, позы, примечания. Прикрепляйте сканы и доски — изображения хранятся локально.
        </p>
      </Reveal>

      <div className="mt-8 mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">Листов: {refs.length}</p>
        <Button onClick={() => setOpen(true)} className="shrink-0 gap-2">
          <PlusIcon className="size-4" />
          Лист
        </Button>
      </div>

      {refs.length === 0 ? (
        <EmptyNote text="Листов пока нет — добавьте первый референс героя." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {refs.map((r) => (
            <Reveal key={r.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
                <div className="relative aspect-[4/3] bg-accent">
                  {r.image ? (
                    <img src={r.image} alt={r.name} className="size-full object-cover" />
                  ) : (
                    <div className="grid size-full place-items-center text-muted-foreground">
                      <div className="text-center">
                        <UsersIcon className="mx-auto size-10" />
                        <p className="mt-2 px-6 text-xs">Изображение не прикреплено — заполнены текстовые поля</p>
                      </div>
                    </div>
                  )}
                  <span
                    aria-hidden
                    className="absolute left-3 top-3 size-5 border-l-2 border-t-2 border-primary/80"
                  />
                  <span
                    aria-hidden
                    className="absolute right-3 top-3 size-5 border-r-2 border-t-2 border-primary/80"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute right-2.5 bottom-2.5 size-8"
                    aria-label={`Удалить ${r.name}`}
                    onClick={() => setRefs(refs.filter((x) => x.id !== r.id))}
                  >
                    <TrashIcon className="size-4" />
                  </Button>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-base font-semibold">{r.name}</h3>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    {r.style && <Row k="Стиль" v={r.style} />}
                    {r.palette && <Row k="Палитра" v={r.palette} />}
                    {r.silhouette && <Row k="Силуэт" v={r.silhouette} />}
                    {r.traits && <Row k="Черты" v={r.traits} />}
                    {r.pose && <Row k="Позы" v={r.pose} />}
                    {r.notes && <Row k="Аниматору" v={r.notes} />}
                  </dl>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Новый лист референса</DialogTitle>
            <DialogDescription>
              Текстовые поля обязательны минимум в названии — изображение можно прикрепить позже пересозданием листа.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELD_HINTS.map((f) => (
              <div key={f.key} className={`space-y-2 ${f.area ? 'sm:col-span-2' : ''}`}>
                <Label htmlFor={`ref-${f.key}`}>{f.label}</Label>
                {f.area ? (
                  <Textarea
                    id={`ref-${f.key}`}
                    placeholder={f.hint}
                    rows={2}
                    value={form[f.key] as string}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                ) : (
                  <Input
                    id={`ref-${f.key}`}
                    placeholder={f.hint}
                    value={form[f.key] as string}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                )}
              </div>
            ))}
            <div className="space-y-2 sm:col-span-2">
              <Label>Изображение (до 2,5 МБ)</Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} className="gap-2">
                  <ImageIcon className="size-4" />
                  Выбрать файл
                </Button>
                {form.image && (
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <img src={form.image} alt="" className="size-10 rounded-md object-cover" />
                    Прикреплено
                  </span>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Отмена</Button>
            <Button onClick={save} disabled={!form.name.trim()}>Сохранить</Button>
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
