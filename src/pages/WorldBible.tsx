import { useState } from 'react'
import { usePersistent } from '@/lib/store'
import {
  seedCharacters,
  seedLocations,
  seedLore,
} from '@/lib/seed'
import type { BibleCharacter, BibleLore, BibleLocation } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Reveal } from '@/components/Reveal'
import { PlusIcon, TrashIcon } from '@/components/icons'

const CHAR_COLORS = ['#d98e32', '#5b8ec4', '#3fa08a', '#b05c8a', '#a3502e', '#8fa3ad']

const uid = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

function PageHead({
  title,
  text,
}: {
  title: string
  text: string
}) {
  return (
    <Reveal>
      <h1 className="font-display text-2xl font-bold md:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{text}</p>
    </Reveal>
  )
}

export function WorldBible() {
  const [characters, setCharacters] = usePersistent<BibleCharacter[]>('kadr-bible-characters', seedCharacters)
  const [locations, setLocations] = usePersistent<BibleLocation[]>('kadr-bible-locations', seedLocations)
  const [lore, setLore] = usePersistent<BibleLore[]>('kadr-bible-lore', seedLore)

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <PageHead
        title="Библия мира"
        text="Единый канон проекта: кто живёт в мире, где происходит действие и по каким законам всё работает. Демо-проект «Северный фонарь» — пример заполнения, редактируйте свободно."
      />
      <Tabs defaultValue="characters" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="characters">Персонажи · {characters.length}</TabsTrigger>
          <TabsTrigger value="locations">Локации · {locations.length}</TabsTrigger>
          <TabsTrigger value="lore">Лор и законы · {lore.length}</TabsTrigger>
        </TabsList>

        <TabsContent value="characters" className="mt-6">
          <CharacterBoard characters={characters} setCharacters={setCharacters} />
        </TabsContent>
        <TabsContent value="locations" className="mt-6">
          <LocationBoard locations={locations} setLocations={setLocations} />
        </TabsContent>
        <TabsContent value="lore" className="mt-6">
          <LoreBoard lore={lore} setLore={setLore} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

/* ---------------- Персонажи ---------------- */

function CharacterBoard({
  characters,
  setCharacters,
}: {
  characters: BibleCharacter[]
  setCharacters: (v: BibleCharacter[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Omit<BibleCharacter, 'id'>>({
    name: '',
    role: '',
    arc: '',
    appearance: '',
    personality: '',
    voice: '',
    relations: '',
    notes: '',
    color: CHAR_COLORS[0],
  })

  const save = () => {
    if (!form.name.trim()) return
    setCharacters([{ ...form, id: uid() }, ...characters])
    setOpen(false)
    setForm({ ...form, name: '', role: '', arc: '', appearance: '', personality: '', voice: '', relations: '', notes: '' })
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Роль, арка, внешность, характер, голос и связи — минимум, чтобы аниматор не уточнял канон у сценариста в личке.
        </p>
        <Button onClick={() => setOpen(true)} className="shrink-0 gap-2">
          <PlusIcon className="size-4" />
          Персонаж
        </Button>
      </div>
      {characters.length === 0 ? (
        <EmptyNote text="Персонажей пока нет — добавьте первого." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {characters.map((c) => (
            <Reveal key={c.id}>
              <article className="relative h-full rounded-xl border border-border bg-card p-5">
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1 rounded-l-xl"
                  style={{ background: c.color }}
                />
                <div className="flex items-start justify-between gap-3 pl-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{c.name}</h3>
                    {c.role && <Badge variant="secondary" className="mt-1.5">{c.role}</Badge>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Удалить ${c.name}`}
                    onClick={() => setCharacters(characters.filter((x) => x.id !== c.id))}
                  >
                    <TrashIcon className="size-4 text-muted-foreground" />
                  </Button>
                </div>
                <dl className="mt-4 space-y-3 pl-2 text-sm">
                  {c.arc && <Field k="Арка" v={c.arc} />}
                  {c.appearance && <Field k="Внешность" v={c.appearance} />}
                  {c.personality && <Field k="Характер" v={c.personality} />}
                  {c.voice && <Field k="Голос и речь" v={c.voice} />}
                  {c.relations && <Field k="Связи" v={c.relations} />}
                  {c.notes && <Field k="Примечания" v={c.notes} />}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display">Новый персонаж</DialogTitle>
            <DialogDescription>Заполните канон. Поля можно оставить пустыми и дозаполнить позже.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ch-name">Имя *</Label>
              <Input id="ch-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ая Северова" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ch-role">Роль в истории</Label>
              <Input id="ch-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Протагонист" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ch-arc">Арка персонажа</Label>
              <Textarea id="ch-arc" value={form.arc} onChange={(e) => setForm({ ...form, arc: e.target.value })} placeholder="От чего — к чему приходит герой" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ch-app">Внешность</Label>
              <Textarea id="ch-app" value={form.appearance} onChange={(e) => setForm({ ...form, appearance: e.target.value })} placeholder="Возраст, телосложение, приметы, ключевой предмет" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ch-pers">Характер</Label>
              <Textarea id="ch-pers" value={form.personality} onChange={(e) => setForm({ ...form, personality: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ch-voice">Голос и речь</Label>
              <Textarea id="ch-voice" value={form.voice} onChange={(e) => setForm({ ...form, voice: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ch-rel">Связи</Label>
              <Input id="ch-rel" value={form.relations} onChange={(e) => setForm({ ...form, relations: e.target.value })} placeholder="Дочь…, ривал —…, наставник —…" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ch-notes">Примечания</Label>
              <Textarea id="ch-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Цвет метки</Label>
              <div className="flex gap-2">
                {CHAR_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setForm({ ...form, color: col })}
                    aria-label={`Цвет ${col}`}
                    className={`size-8 rounded-full border-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${form.color === col ? 'scale-110 border-foreground' : 'border-transparent'}`}
                    style={{ background: col }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Отмена</Button>
            <Button onClick={save} disabled={!form.name.trim()}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/* ---------------- Локации ---------------- */

function LocationBoard({
  locations,
  setLocations,
}: {
  locations: BibleLocation[]
  setLocations: (v: BibleLocation[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Omit<BibleLocation, 'id'>>({
    name: '',
    era: '',
    mood: '',
    description: '',
    rules: '',
    color: CHAR_COLORS[2],
  })

  const save = () => {
    if (!form.name.trim()) return
    setLocations([{ ...form, id: uid() }, ...locations])
    setOpen(false)
    setForm({ ...form, name: '', era: '', mood: '', description: '', rules: '' })
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Место, эпоха, настроение и правила: что может здесь произойти, а что — никогда.
        </p>
        <Button onClick={() => setOpen(true)} className="shrink-0 gap-2">
          <PlusIcon className="size-4" />
          Локация
        </Button>
      </div>
      {locations.length === 0 ? (
        <EmptyNote text="Локаций пока нет — добавьте первую." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {locations.map((l) => (
            <Reveal key={l.id}>
              <article className="relative h-full overflow-hidden rounded-xl border border-border bg-card p-5">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: l.color }}
                />
                <div className="flex items-start justify-between gap-3 pt-1">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{l.name}</h3>
                    {l.era && <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{l.era}</p>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Удалить ${l.name}`}
                    onClick={() => setLocations(locations.filter((x) => x.id !== l.id))}
                  >
                    <TrashIcon className="size-4 text-muted-foreground" />
                  </Button>
                </div>
                {l.mood && (
                  <p className="mt-3 rounded-lg bg-accent px-3 py-2 text-sm italic text-foreground/90">«{l.mood}»</p>
                )}
                <dl className="mt-4 space-y-3 text-sm">
                  {l.description && <Field k="Описание" v={l.description} />}
                  {l.rules && <Field k="Правила места" v={l.rules} />}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display">Новая локация</DialogTitle>
            <DialogDescription>Канон места действия.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lo-name">Название *</Label>
              <Input id="lo-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lo-era">Эпоха / фактура</Label>
              <Input id="lo-era" value={form.era} onChange={(e) => setForm({ ...form, era: e.target.value })} placeholder="Наши дни, 1970-е" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="lo-mood">Настроение</Label>
              <Input id="lo-mood" value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })} placeholder="Одним дыханием, как в слогане" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="lo-desc">Описание</Label>
              <Textarea id="lo-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="lo-rules">Правила места</Label>
              <Textarea id="lo-rules" value={form.rules} onChange={(e) => setForm({ ...form, rules: e.target.value })} placeholder="Что здесь всегда происходит, а что — невозможно" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Отмена</Button>
            <Button onClick={save} disabled={!form.name.trim()}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/* ---------------- Лор ---------------- */

function LoreBoard({
  lore,
  setLore,
}: {
  lore: BibleLore[]
  setLore: (v: BibleLore[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Omit<BibleLore, 'id'>>({ title: '', category: 'Законы мира', text: '' })

  const save = () => {
    if (!form.title.trim()) return
    setLore([{ ...form, id: uid() }, ...lore])
    setOpen(false)
    setForm({ ...form, title: '', text: '' })
  }

  const categories = [...new Set(lore.map((l) => l.category))]

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Законы мира, артефакты, фракции, история. Всё, о чём зритель узнает из 24-й серии, здесь зафиксировано заранее.
        </p>
        <Button onClick={() => setOpen(true)} className="shrink-0 gap-2">
          <PlusIcon className="size-4" />
          Запись лора
        </Button>
      </div>
      {categories.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Badge key={c} variant="outline" className="border-primary/40 text-primary">{c}</Badge>
          ))}
        </div>
      )}
      {lore.length === 0 ? (
        <EmptyNote text="Записей лора пока нет — добавьте первую." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lore.map((l) => (
            <Reveal key={l.id}>
              <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <Badge variant="secondary">{l.category}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Удалить ${l.title}`}
                    onClick={() => setLore(lore.filter((x) => x.id !== l.id))}
                  >
                    <TrashIcon className="size-4 text-muted-foreground" />
                  </Button>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold">{l.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display">Новая запись лора</DialogTitle>
            <DialogDescription>Закон мира, артефакт, фракция или история.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="lr-title">Заголовок *</Label>
              <Input id="lr-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lr-cat">Категория</Label>
              <Input
                id="lr-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                list="lore-cats"
              />
              <datalist id="lore-cats">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
                <option value="Законы мира" />
                <option value="Артефакты" />
                <option value="Фракции" />
                <option value="История" />
              </datalist>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lr-text">Текст</Label>
              <Textarea id="lr-text" rows={5} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Отмена</Button>
            <Button onClick={save} disabled={!form.title.trim()}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/* ---------------- Общее ---------------- */

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
      <dd className="mt-0.5 leading-relaxed text-foreground/90">{v}</dd>
    </div>
  )
}

export function EmptyNote({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
      {text}
    </div>
  )
}
