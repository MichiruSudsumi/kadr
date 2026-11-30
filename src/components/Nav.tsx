import { cn } from '@/lib/utils'
import { useAccess } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ClapperIcon, MenuIcon } from './icons'

export type Page =
  | 'home'
  | 'world'
  | 'characters'
  | 'scenes'
  | 'examples'
  | 'generate'
  | 'library'

export const PAGES: { id: Page; label: string }[] = [
  { id: 'home', label: 'Главная' },
  { id: 'world', label: 'Библия мира' },
  { id: 'characters', label: 'Герои' },
  { id: 'scenes', label: 'Сцены' },
  { id: 'examples', label: 'Образы' },
  { id: 'generate', label: 'Генерация' },
  { id: 'library', label: 'Мои генерации' },
]

export function Nav({
  page,
  onNavigate,
  onOpenPricing,
}: {
  page: Page
  onNavigate: (p: Page) => void
  onOpenPricing: () => void
}) {
  const { pro, deactivate } = useAccess()
  const active = pro && (pro.expiresAt === null || pro.expiresAt > Date.now())

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 md:px-6">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Кадр — на главную"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ClapperIcon className="size-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-wide">КАДР</span>
        </button>

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
          {PAGES.filter((p) => p.id !== 'home').map((p) => (
            <button
              key={p.id}
              onClick={() => onNavigate(p.id)}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                page === p.id
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
              )}
            >
              {p.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {active ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  PRO
                  {pro?.plan === 'lifetime' ? ' · навсегда' : ' · месяц'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onNavigate('generate')}>
                  Открыть генерацию
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={deactivate}
                  className="text-destructive focus:text-destructive"
                >
                  Отключить PRO (демо)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" onClick={onOpenPricing} className="gap-2">
              <Badge className="bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/15">
                PRO
              </Badge>
              Оформить доступ
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Открыть меню"
              >
                <MenuIcon className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {PAGES.map((p) => (
                <DropdownMenuItem key={p.id} onClick={() => onNavigate(p.id)}>
                  {p.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export function Footer({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-start md:justify-between md:px-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <ClapperIcon className="size-4" />
            </span>
            <span className="font-display font-bold">КАДР</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Хаб продакшена мультфильмов: библия мира, референсы героев и сцен,
            библиотека образов и генерация через kie.ai.
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm" aria-label="Навигация в подвале">
          {PAGES.map((p) => (
            <button
              key={p.id}
              onClick={() => onNavigate(p.id)}
              className="text-left text-muted-foreground transition-colors hover:text-foreground"
            >
              {p.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-4 text-xs text-muted-foreground md:px-6">
        © 2026 КАДР · Данные проекта хранятся локально в браузере; оплата и генерации проходят через сервер КАДР API
      </div>
    </footer>
  )
}
