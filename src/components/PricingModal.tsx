import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAccess } from '@/lib/store'
import { apiCreatePayment, apiDemoConfirm, getApiBase } from '@/lib/api'
import { cn } from '@/lib/utils'
import { CheckIcon, LockIcon } from './icons'

type Plan = 'month' | 'lifetime'

const PLANS: {
  id: Plan
  name: string
  price: string
  period: string
  perks: string[]
  highlight?: boolean
}[] = [
  {
    id: 'month',
    name: 'Месяц PRO',
    price: '990 ₽',
    period: 'в месяц',
    perks: [
      'Неограниченная генерация через kie.ai',
      'Все модели: Kling, Runway, Veo',
      'Приоритетная очередь рендера',
      'Экспорт промптов и библии мира',
    ],
  },
  {
    id: 'lifetime',
    name: 'Навсегда',
    price: '9 900 ₽',
    period: 'единый платёж',
    highlight: true,
    perks: [
      'Всё из месячного тарифа',
      'Доступ без ограничения по времени',
      'Ранний доступ к новым моделям',
      'Заморозка тарифа для студии',
    ],
  },
]

export function PricingModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { activate, applyLicense, setProEmail } = useAccess()
  const [plan, setPlan] = useState<Plan>('lifetime')
  const [step, setStep] = useState<'plans' | 'pay' | 'redirect' | 'done'>('plans')
  const [card, setCard] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)
  const [confirmUrl, setConfirmUrl] = useState<string | null>(null)
  const apiConfigured = getApiBase() !== ''

  const close = (v: boolean) => {
    onOpenChange(v)
    if (!v) setTimeout(() => setStep('plans'), 200)
  }

  const handlePay = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Укажите корректный e-mail')
      return
    }
    // Карта нужна только в локальном демо-режиме; через API платёж уходит провайдеру
    if (!apiConfigured && card.replace(/\s/g, '').length < 12) {
      setError('Номер карты выглядит слишком коротким')
      return
    }
    setError('')

    if (apiConfigured) {
      setPaying(true)
      try {
        const payment = await apiCreatePayment(plan, email)
        if (payment.demo) {
          const res = await apiDemoConfirm(payment.paymentId)
          setProEmail(email)
          if (res.license.plan) applyLicense({ plan: res.license.plan, expiresAt: res.license.expiresAt })
          setStep('done')
        } else {
          setConfirmUrl(payment.confirmationUrl)
          setProEmail(email)
          setStep('redirect')
        }
      } catch (e) {
        setError((e as { message?: string }).message ?? 'Оплата не прошла, попробуйте ещё раз')
      } finally {
        setPaying(false)
      }
      return
    }

    setStep('done')
    activate(plan)
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {step === 'done' ? 'Доступ открыт' : 'Тарифы КАДР PRO'}
          </DialogTitle>
          <DialogDescription>
            {step === 'done'
              ? 'Генерация через kie.ai разблокирована в этом браузере.'
              : 'Генерация и экспорт доступны после оплаты. Сайт и превью остаются бесплатными.'}
          </DialogDescription>
        </DialogHeader>

        {step === 'plans' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {PLANS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPlan(p.id)}
                className={cn(
                  'relative rounded-xl border-2 p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  plan === p.id
                    ? 'border-primary bg-accent'
                    : 'border-border bg-card hover:border-muted-foreground/50'
                )}
              >
                {p.highlight && (
                  <span className="absolute -top-2.5 left-4 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
                    Выгодно
                  </span>
                )}
                <div className="font-display text-sm font-semibold">{p.name}</div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-bold">{p.price}</span>
                  <span className="text-sm text-muted-foreground">{p.period}</span>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  {p.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
            <div className="sm:col-span-2">
              <Button className="w-full gap-2" size="lg" onClick={() => setStep('pay')}>
                <LockIcon className="size-4" />
                Продолжить: {plan === 'month' ? '990 ₽ / месяц' : '9 900 ₽ навсегда'}
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Демо-оплата: карта не списывается, подключение настоящего эквайринга — на этапе продакшена
              </p>
            </div>
          </div>
        )}

        {step === 'pay' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Тариф</span>
                <span className="font-medium">
                  {plan === 'month' ? 'Месяц PRO — 990 ₽' : 'Навсегда — 9 900 ₽'}
                </span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">API</span>
                <span>Генерации через ваш ключ kie.ai</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pay-email">E-mail для чека и лицензии</Label>
              <Input
                id="pay-email"
                type="email"
                placeholder="you@studio.ru"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {!apiConfigured && (
              <div className="space-y-2">
                <Label htmlFor="pay-card">Номер карты</Label>
                <Input
                  id="pay-card"
                  inputMode="numeric"
                  placeholder="0000 0000 0000 0000"
                  value={card}
                  onChange={(e) =>
                    setCard(
                      e.target.value
                        .replace(/[^\d]/g, '')
                        .slice(0, 16)
                        .replace(/(\d{4})(?=\d)/g, '$1 ')
                    )
                  }
                />
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('plans')} className="flex-1" disabled={paying}>
                Назад
              </Button>
              <Button onClick={handlePay} className="flex-1" disabled={paying}>
                {paying ? 'Проводим оплату…' : `Оплатить ${plan === 'month' ? '990 ₽' : '9 900 ₽'}`}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {apiConfigured
                ? 'Платёж создаётся на сервере; без ключей провайдера API работает в демо-режиме.'
                : 'Демо-оплата: карта не списывается, подключение настоящего эквайринга — на этапе продакшена'}
            </p>
          </div>
        )}

        {step === 'redirect' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Платёж создан. Перейдите к оплате по ссылке провайдера — после подтверждения
              лицензия активируется автоматически (webhook).
            </p>
            {confirmUrl && (
              <Button asChild className="w-full">
                <a href={confirmUrl} target="_blank" rel="noreferrer">
                  Перейти к оплате
                </a>
              </Button>
            )}
            <Button variant="outline" className="w-full" onClick={() => close(false)}>
              Закрыть
            </Button>
          </div>
        )}

        {step === 'done' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckIcon className="size-5" />
              </span>
              <p className="text-sm">
                Тариф «{plan === 'month' ? 'Месяц PRO' : 'Навсегда'}» активирован.
                Теперь откройте раздел «Генерация» — кнопка запуска разблокирована.
              </p>
            </div>
            <Button className="w-full" onClick={() => close(false)}>
              Понятно
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
