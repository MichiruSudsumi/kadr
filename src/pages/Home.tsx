import { Reveal } from '@/components/Reveal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAccess } from '@/lib/store'
import {
  ArrowIcon,
  BookIcon,
  CameraIcon,
  FilmIcon,
  ImageIcon,
  LockIcon,
  SparkIcon,
  UsersIcon,
} from '@/components/icons'
import type { Page } from '@/components/Nav'

const HERO_WORDS = ['БИБЛИЯ МИРА', 'РЕФЕРЕНСЫ ГЕРОЕВ', 'СЛОЖНЫЕ СЦЕНЫ', 'ГЕНЕРАЦИЯ ЧЕРЕЗ KIE.AI']

export function Home({ onNavigate, onOpenPricing }: { onNavigate: (p: Page) => void; onOpenPricing: () => void }) {
  const { pro } = useAccess()
  const hasPro = pro && (pro.expiresAt === null || pro.expiresAt > Date.now())

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 47px, hsl(42 93% 55% / 0.5) 47px, hsl(42 93% 55% / 0.5) 48px), repeating-linear-gradient(90deg, transparent, transparent 47px, hsl(42 93% 55% / 0.5) 47px, hsl(42 93% 55% / 0.5) 48px)',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 md:px-6 md:pt-24">
          <Reveal>
            <Badge variant="outline" className="mb-6 gap-2 border-primary/40 text-primary">
              <span className="size-1.5 animate-pulse rounded-full bg-primary" />
              Хаб продакшена мультфильмов · 2D и 3D
            </Badge>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.08] md:text-6xl">
              Один хаб — от библии мира до готового кадра
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              КАДР собирает мир вашего мультфильма в одном месте: лор и персонажи,
              модельные листы, раскадровки сложных сцен, библиотека образов — и
              генерация референсов через API kie.ai после оплаты доступа.
            </p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => onNavigate('world')} className="gap-2">
                Открыть библию мира
                <ArrowIcon className="size-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={onOpenPricing} className="gap-2">
                <LockIcon className="size-4" />
                {hasPro ? 'PRO активен' : 'Смотреть тарифы'}
              </Button>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <div className="mt-14 overflow-hidden border-y border-border py-3" aria-hidden>
              <div className="flex w-max animate-marquee gap-10 font-display text-sm font-semibold tracking-[0.2em] text-muted-foreground">
                {[...HERO_WORDS, ...HERO_WORDS, ...HERO_WORDS].map((w, i) => (
                  <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                    {w}
                    <span className="text-primary">◆</span>
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Modules */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <Reveal>
          <h2 className="font-display text-2xl font-bold md:text-3xl">Модули студии</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Всё, что разбросано по папкам и мессенджерам, — теперь в одной системе. Данные хранятся локально в вашем браузере.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: BookIcon,
              title: 'Библия мира',
              text: 'Персонажи с арками и голосами, локации с правилами мира, фракции и артефакты.',
              page: 'world' as Page,
              locked: false,
            },
            {
              icon: UsersIcon,
              title: 'Референсы героев',
              text: 'Модельные листы: силуэт, палитра, повороты, характерные позы, примечания для аниматоров.',
              page: 'characters' as Page,
              locked: false,
            },
            {
              icon: CameraIcon,
              title: 'Сложные сцены',
              text: 'Карточки сцен с камерой, светом, настроением и оценкой сложности — от диалога до эпика.',
              page: 'scenes' as Page,
              locked: false,
            },
            {
              icon: ImageIcon,
              title: 'Образы и примеры',
              text: 'Библиотека приёмов: покадровый риффл, принципы анимации, 3D-техники, моушн-графика.',
              page: 'examples' as Page,
              locked: false,
            },
            {
              icon: SparkIcon,
              title: 'Генерация через kie.ai',
              text: 'Промпт-билдер с готовыми подсказками, модели Kling / Runway / Veo. Открывается после оплаты.',
              page: 'generate' as Page,
              locked: !hasPro,
            },
            {
              icon: FilmIcon,
              title: 'Мои генерации',
              text: 'Архив сгенерированных референсов: промпт, модель, дата — всегда можно вернуться и перегенерировать.',
              page: 'library' as Page,
              locked: !hasPro,
            },
          ].map((m, i) => (
            <Reveal key={m.title} delay={i * 60}>
              <button
                onClick={() => onNavigate(m.page)}
                className="group relative h-full w-full rounded-xl border border-border bg-card p-6 text-left transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {m.locked && (
                  <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    <LockIcon className="size-3" />
                    PRO
                  </span>
                )}
                <span className="grid size-11 place-items-center rounded-lg bg-accent text-primary">
                  <m.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Открыть
                  <ArrowIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How paywall works */}
      <section className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-6">
          <Reveal>
            <h2 className="font-display text-2xl font-bold md:text-3xl">
              Смотрите бесплатно — платите только за генерацию
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Изучите хаб без оплаты',
                text: 'Превью сайта, демо-проект «Северный фонарь», все референсы и библиотека примеров открыты сразу.',
              },
              {
                step: '02',
                title: 'Оплатите месяц или выкупите доступ',
                text: '990 ₽ в месяц либо 9 900 ₽ навсегда. Один платёж — и генерация через ваш ключ kie.ai открыта.',
              },
              {
                step: '03',
                title: 'Генерируйте с подсказками',
                text: 'Промпт-билдер с готовыми примерами под 2D, 3D и сториборды. Сохраняйте результаты в архив.',
              },
            ].map((s, i) => (
              <Reveal key={s.step} delay={i * 80}>
                <div className="rounded-xl border border-border bg-background p-6">
                  <span className="font-display text-sm font-bold text-primary">{s.step}</span>
                  <h3 className="mt-2 font-display text-base font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button size="lg" onClick={onOpenPricing}>
                Оформить PRO-доступ
              </Button>
              <p className="text-sm text-muted-foreground">
                Демо-режим: оплата имитируется, ключ kie.ai подключается в настройках генерации
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
