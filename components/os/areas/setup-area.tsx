'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, RocketLaunch } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { BRANCHES, BUSINESS_WORLDS, REVENUE_SERIES } from '@/lib/os/data'
import { avatarDataUri, formatDZD, todayIso } from '@/lib/os/format'
import { branchName } from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { SetupData } from '@/lib/os/types'
import { cn } from '@/lib/utils'
import { PageHeader } from '../page-header'
import { Segmented } from '../segmented'
import { StatusPill } from '../status-pill'

function ActivationCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-surface border border-outline-subtle p-4">
      <div>{children}</div>
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-title-md text-on-surface">{title}</h3>
        <p className="text-body-sm text-pretty text-on-surface-secondary">{description}</p>
      </div>
    </section>
  )
}

const STEPS = [
  { id: 'identity', label: 'Identity' },
  { id: 'structure', label: 'Structure' },
  { id: 'location', label: 'Location Config' },
  { id: 'rules', label: 'Business Rules' },
  { id: 'review', label: 'Review & Activation' },
]

const TIMEZONES = ['Africa/Algiers (GMT+1)', 'Europe/Paris (GMT+1)', 'UTC (GMT+0)']
const CURRENCIES = ['DZD — Algerian Dinar', 'EUR — Euro', 'USD — US Dollar']

export function SetupArea() {
  const t = useT()
  const router = useRouter()

  const step = useOs((state) => state.setupStep)
  const setStep = useOs((state) => state.setSetupStep)
  const setup = useOs((state) => state.setup)
  const updateSetup = useOs((state) => state.updateSetup)
  const activated = useOs((state) => state.activated)
  const activateWorkspace = useOs((state) => state.activateWorkspace)
  const restartSetup = useOs((state) => state.restartSetup)
  const setWorldId = useOs((state) => state.setWorldId)
  const services = useOs((state) => state.services)
  const staff = useOs((state) => state.staff)
  const exceptions = useOs((state) => state.exceptions)
  const rules = useOs((state) => state.rules)

  const [attemptedStep, setAttemptedStep] = useState<number | null>(null)

  const world = BUSINESS_WORLDS.find((item) => item.id === setup.category) ?? BUSINESS_WORLDS[0]

  const isStepValid = (index: number): boolean => {
    if (index === 0) return setup.name.trim().length >= 2
    if (index === 2) return setup.city.trim().length >= 2 && setup.address.trim().length >= 2
    return true
  }

  const goTo = (index: number) => {
    setAttemptedStep(null)
    setStep(Math.max(0, Math.min(STEPS.length - 1, index)))
  }

  const next = () => {
    if (!isStepValid(step)) {
      setAttemptedStep(step)
      toast.error('Complete the required fields to continue')
      return
    }
    setAttemptedStep(null)
    setStep(step + 1)
  }

  const back = () => {
    setAttemptedStep(null)
    setStep(step - 1)
  }

  const activate = () => {
    const firstInvalid = [0, 2].find((index) => !isStepValid(index))
    if (firstInvalid !== undefined) {
      setStep(firstInvalid)
      setAttemptedStep(firstInvalid)
      toast.error('Some setup details need attention')
      return
    }
    activateWorkspace()
    toast.success('Workspace activated', {
      description: `${setup.name} is live across ${setup.structure === 'multi' ? '2 branches' : '1 branch'}.`,
    })
  }

  const enabledRules = [
    setup.ruleCancellationFee,
    setup.ruleDeposit,
    setup.ruleWalkIns,
    setup.ruleOnlineBooking,
  ].filter(Boolean).length

  const summary = [
    {
      label: 'Identity',
      value: `${setup.name} · ${world.name}`,
      step: 0,
    },
    {
      label: 'Structure',
      value: setup.structure === 'multi' ? 'Multi-branch (2 locations)' : 'Single location',
      step: 1,
    },
    {
      label: 'Location',
      value: `${setup.city || '—'} · ${setup.timezone.split(' ')[0]} · ${setup.currency.split(' ')[0]}`,
      step: 2,
    },
    {
      label: 'Business rules',
      value: `${enabledRules} of 4 rules enabled`,
      step: 3,
    },
  ]

  const activationSummary = [
    { label: 'Branches configured', value: setup.structure === 'multi' ? '2' : '1' },
    { label: 'Time zone', value: setup.timezone.split(' ')[0] },
    { label: 'Currency', value: setup.currency.split(' ')[0] },
    { label: 'Rules enabled', value: String(enabledRules) },
  ]

  return (
    <>
      <PageHeader
        area="setup"
        actions={
          activated ? (
            <>
              <StatusPill tone="success" label="Activated" />
              <Button variant="outline" onClick={restartSetup}>
                Run setup again
              </Button>
            </>
          ) : (
            <StatusPill tone="neutral" label={`Draft · Step ${step + 1} of ${STEPS.length}`} />
          )
        }
      />

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5" aria-label="Setup steps">
        {STEPS.map((item, index) => {
          const done = index < step || activated
          const active = index === step && !activated
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'premium-ring flex w-full items-center gap-3 rounded-surface border px-3.5 py-3 text-start transition-all focus-visible:outline-none',
                  active
                    ? 'btn-active border-transparent text-white-pure'
                    : 'surface-panel hover:border-outline-strong'
                )}
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full font-mono text-label-sm tabular-nums',
                    done
                      ? 'bg-success-soft text-on-success-soft'
                      : active
                        ? 'bg-white-pure/20 text-white-pure'
                        : 'bg-surface-tertiary text-on-surface-secondary'
                  )}
                >
                  {done ? <Check size={14} weight="bold" aria-hidden="true" /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      'block font-mono text-label-sm tabular-nums',
                      active ? 'text-white-pure/75' : 'text-on-surface-secondary'
                    )}
                  >
                    0{index + 1}
                  </span>
                  <span
                    className={cn(
                      'block truncate font-label text-label-lg',
                      active ? 'text-white-pure' : 'text-on-surface'
                    )}
                  >
                    {item.label}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {activated ? (
        <section
          aria-labelledby="activation-title"
          className="surface-panel overflow-hidden rounded-sheet"
        >
          <div className="flex flex-col gap-7 p-5 sm:p-6 lg:p-8">
            <div className="flex flex-col items-start gap-2">
              <StatusPill tone="success" label="Workspace live" />
              <h2
                id="activation-title"
                className="font-display text-headline-md text-balance text-on-surface"
              >
                Your operating system is live.
              </h2>
              <p className="max-w-2xl text-pretty text-body-md text-on-surface-secondary">
                {setup.name} is configured and running across{' '}
                {setup.structure === 'multi' ? 'Sétif and Algiers' : setup.city || 'your location'}.
                Here is what went live for your team.
              </p>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {activationSummary.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1.5 rounded-2xl border border-outline-subtle bg-surface p-4"
                >
                  <dt className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                    {item.label}
                  </dt>
                  <dd className="font-mono text-headline-md text-on-surface tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="grid w-full gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ActivationCard
                title="Branches"
                description={
                  setup.structure === 'multi'
                    ? 'Sétif & Algiers · shared catalogue, separate schedules'
                    : 'Single location · one shared schedule'
                }
              >
                <div className="flex flex-col gap-1.5">
                  {(setup.structure === 'multi' ? BRANCHES : BRANCHES.slice(0, 1)).map((branch) => (
                    <div
                      key={branch.id}
                      className="flex items-center justify-between gap-2 rounded-control border border-outline-subtle bg-surface px-3 py-2"
                    >
                      <span className="min-w-0">
                        <span className="block font-label text-label-lg text-on-surface">
                          {branch.name}
                        </span>
                        <span className="block truncate text-label-sm text-on-surface-secondary">
                          {branch.address}
                        </span>
                      </span>
                      <StatusPill tone="success" label="Open" />
                    </div>
                  ))}
                </div>
              </ActivationCard>

              <ActivationCard
                title="Catalogue"
                description={`${services.filter((service) => service.active).length} active services · DZD pricing · bulk-ready`}
              >
                <div className="flex flex-col gap-1.5">
                  {services.slice(0, 3).map((service) => (
                    <div
                      key={service.id}
                      className="flex items-center justify-between gap-2 rounded-control border border-outline-subtle bg-surface px-3 py-2"
                    >
                      <span className="truncate font-label text-label-lg text-on-surface">
                        {service.name}
                      </span>
                      <span className="shrink-0 font-mono text-label-sm text-on-surface-secondary tabular-nums">
                        {formatDZD(service.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </ActivationCard>

              <ActivationCard
                title="People & access"
                description={`${staff.length} specialists · permission-aware UI, backend-enforced RBAC`}
              >
                <div className="flex min-h-24 items-center justify-between gap-3 rounded-control border border-outline-subtle bg-surface px-4">
                  <div className="flex items-center ps-2">
                    {staff.slice(0, 4).map((member) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={member.id}
                        src={avatarDataUri(member.name, member.color)}
                        alt={member.name}
                        className="-me-2 size-9 rounded-full ring-2 ring-surface"
                      />
                    ))}
                    <span className="ms-4 font-mono text-label-sm text-on-surface-secondary tabular-nums">
                      +{Math.max(staff.length - 4, 0)}
                    </span>
                  </div>
                  <StatusPill tone="royal" label="Owner +2 roles" />
                </div>
              </ActivationCard>

              <ActivationCard
                title="Exception Engine"
                description="Non-destructive overrides — weekly hours are never rewritten"
              >
                <div className="flex flex-col gap-2 rounded-control border border-outline-subtle bg-surface p-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill tone="warning" label="Staff absence" />
                    <span className="font-mono text-label-sm text-on-surface-secondary">
                      {todayIso()}
                    </span>
                  </div>
                  <p className="text-body-sm text-on-surface-secondary">
                    {staff[3]?.name ?? 'Specialist'} · {branchName(staff[3]?.branchId ?? 'algiers')} —
                    pending reassignment
                  </p>
                </div>
              </ActivationCard>

              <ActivationCard
                title="Analytics"
                description="Revenue attribution, branch share & utilisation intelligence"
              >
                <div className="flex min-h-24 items-end gap-1.5 rounded-control border border-outline-subtle bg-surface px-4 pt-4 pb-3">
                  {REVENUE_SERIES.setif.week.map((point) => {
                    const max = Math.max(...REVENUE_SERIES.setif.week.map((item) => item.revenue))
                    return (
                      <span
                        key={point.label}
                        aria-hidden="true"
                        className="flex-1 rounded-t-[4px] bg-royal-violet/80"
                        style={{ height: `${Math.round((point.revenue / max) * 100)}%` }}
                      />
                    )
                  })}
                </div>
              </ActivationCard>

              <ActivationCard
                title="Rule builder"
                description={`${rules.filter((rule) => rule.active).length} active rules · WHEN / IF / THEN`}
              >
                <div className="flex flex-col gap-1.5 rounded-control border border-outline-subtle bg-surface p-3 font-mono text-label-sm">
                  <span className="text-on-surface-secondary">
                    <span className="text-on-surface">WHEN</span> customer cancels booking
                  </span>
                  <span className="text-on-surface-secondary">
                    <span className="text-on-surface">IF</span> notice &lt; 4 hours
                  </span>
                  <span className="text-on-surface-secondary">
                    <span className="text-on-surface">THEN</span> apply 25% fee
                  </span>
                </div>
              </ActivationCard>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="action" onClick={() => router.push('/overview')}>
                <RocketLaunch data-icon="inline-start" aria-hidden="true" />
                Open the Control Center
              </Button>
              <Button variant="outline" onClick={restartSetup}>
                Run setup again
              </Button>
              <StatusPill
                tone="neutral"
                label={`${exceptions.length} exception${exceptions.length === 1 ? '' : 's'} carried over`}
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="surface-panel edge-light flex flex-col gap-6 rounded-sheet p-5 sm:p-6 lg:p-8">
          <header className="flex flex-col gap-2">
            <p className="font-mono text-eyebrow text-on-surface-secondary uppercase">
              <span className="text-gold">Step 0{step + 1}</span>
              <span aria-hidden="true" className="mx-2 text-outline-strong">/</span>
              {STEPS[step].label}
            </p>
            <h2 className="font-display text-headline-md text-balance text-on-surface">
              {step === 0
                ? 'Name your business and pick its world'
                : step === 1
                  ? 'Choose how many locations you operate'
                  : step === 2
                    ? 'Set the address, timezone and currency'
                    : step === 3
                      ? 'Decide which policies start switched on'
                      : 'Review everything before going live'}
            </h2>
          </header>

          {step === 0 ? (
            <FieldGroup className="max-w-2xl gap-4">
              <Field data-invalid={attemptedStep === 0 && setup.name.trim().length < 2 ? true : undefined}>
                <FieldLabel htmlFor="setup-name">Business name</FieldLabel>
                <Input
                  id="setup-name"
                  value={setup.name}
                  onChange={(event) => updateSetup({ name: event.target.value })}
                  placeholder="e.g. NOVRAH Studio"
                  aria-invalid={attemptedStep === 0 && setup.name.trim().length < 2 ? true : undefined}
                  className="h-10 rounded-control bg-surface text-body-md"
                />
                {attemptedStep === 0 && setup.name.trim().length < 2 ? (
                  <FieldError>Enter your business name (2 characters minimum).</FieldError>
                ) : null}
                <FieldDescription>Shown on booking confirmations and receipts.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="setup-category">Business world</FieldLabel>
                <Select
                  items={BUSINESS_WORLDS.map((item) => ({ value: item.id, label: item.name }))}
                  value={setup.category}
                  onValueChange={(value) => {
                    if (!value) return
                    updateSetup({ category: value })
                    setWorldId(value)
                  }}
                >
                  <SelectTrigger
                    id="setup-category"
                    className="h-10 w-full rounded-control border-outline bg-surface"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {BUSINESS_WORLDS.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          <span
                            aria-hidden="true"
                            className="size-2.5 rounded-full"
                            style={{ backgroundColor: item.hex }}
                          />
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  The world sets subtle accents across the workspace — you can change it later.
                </FieldDescription>
              </Field>
              <div className="flex items-center gap-3 rounded-control border border-outline-subtle bg-surface p-4">
                <span
                  aria-hidden="true"
                  className="size-9 rounded-control"
                  style={{ backgroundColor: 'var(--world)' }}
                />
                <div>
                  <p className="font-label text-label-lg text-on-surface">{world.name} world</p>
                  <p className="text-body-sm text-on-surface-secondary">
                    Accent preview · {world.hex.toUpperCase()}
                  </p>
                </div>
              </div>
            </FieldGroup>
          ) : null}

          {step === 1 ? (
            <div className="flex max-w-2xl flex-col gap-4">
              <Segmented
                ariaLabel="Business structure"
                value={setup.structure}
                onChange={(value) => updateSetup({ structure: value })}
                options={[
                  { value: 'single' as const, label: 'Single location' },
                  { value: 'multi' as const, label: 'Multi-branch' },
                ]}
              />
              <div className="flex flex-col gap-2">
                {(setup.structure === 'multi' ? BRANCHES : BRANCHES.slice(0, 1)).map((branch) => (
                  <div
                    key={branch.id}
                    className="flex items-center justify-between gap-3 rounded-control border border-outline-subtle bg-surface p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface">
                        {branch.name}
                      </p>
                      <p className="truncate text-body-sm text-on-surface-secondary">
                        {branch.address} · {branch.phone}
                      </p>
                    </div>
                    <StatusPill tone="neutral" label="Branch 01" />
                  </div>
                ))}
              </div>
              <FieldDescription>
                Multi-branch shares one catalogue and team while keeping schedules, exceptions and
                analytics scoped per branch. You can add more branches after activation.
              </FieldDescription>
            </div>
          ) : null}

          {step === 2 ? (
            <FieldGroup className="max-w-2xl gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={attemptedStep === 2 && setup.city.trim().length < 2 ? true : undefined}>
                  <FieldLabel htmlFor="setup-city">City</FieldLabel>
                  <Input
                    id="setup-city"
                    value={setup.city}
                    onChange={(event) => updateSetup({ city: event.target.value })}
                    placeholder="e.g. Sétif"
                    aria-invalid={attemptedStep === 2 && setup.city.trim().length < 2 ? true : undefined}
                    className="h-9 rounded-control bg-surface"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="setup-timezone">Timezone</FieldLabel>
                  <Select
                    items={TIMEZONES.map((item) => ({ value: item, label: item }))}
                    value={setup.timezone}
                    onValueChange={(value) => {
                      if (value) updateSetup({ timezone: value })
                    }}
                  >
                    <SelectTrigger
                      id="setup-timezone"
                      className="h-9 w-full rounded-control border-outline bg-surface"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {TIMEZONES.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field
                data-invalid={attemptedStep === 2 && setup.address.trim().length < 2 ? true : undefined}
              >
                <FieldLabel htmlFor="setup-address">Street address</FieldLabel>
                <Input
                  id="setup-address"
                  value={setup.address}
                  onChange={(event) => updateSetup({ address: event.target.value })}
                  placeholder="e.g. 12 Boulevard de l’ALN, Sétif 19000"
                  aria-invalid={attemptedStep === 2 && setup.address.trim().length < 2 ? true : undefined}
                  className="h-9 rounded-control bg-surface"
                />
                {attemptedStep === 2 && setup.address.trim().length < 2 ? (
                  <FieldError>Enter the street address customers will see.</FieldError>
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="setup-currency">Currency</FieldLabel>
                <Select
                  items={CURRENCIES.map((item) => ({ value: item, label: item }))}
                  value={setup.currency}
                  onValueChange={(value) => {
                    if (value) updateSetup({ currency: value })
                  }}
                >
                  <SelectTrigger
                    id="setup-currency"
                    className="h-9 w-full rounded-control border-outline bg-surface sm:w-[280px]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {CURRENCIES.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  All prices, deposits and analytics are presented in this currency with 24-hour
                  time.
                </FieldDescription>
              </Field>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body-sm text-on-surface-secondary">Locale preview:</span>
                <span className="rounded-control border border-outline-subtle bg-surface px-3 py-1.5 font-mono text-label-lg text-on-surface">
                  {setup.currency.split(' ')[0]} · {setup.timezone.split(' ')[0]} · 24h
                </span>
              </div>
            </FieldGroup>
          ) : null}

          {step === 3 ? (
            <FieldGroup className="max-w-2xl gap-3">
              {(
                [
                  {
                    key: 'ruleCancellationFee',
                    label: 'Late cancellation fee',
                    hint: 'Apply a 25% fee when a customer cancels with less than 4 hours notice.',
                  },
                  {
                    key: 'ruleDeposit',
                    label: 'Deposit on high-value bookings',
                    hint: 'Require a 30% deposit above 5,000 DZD before confirming.',
                  },
                  {
                    key: 'ruleWalkIns',
                    label: 'Accept walk-ins',
                    hint: 'Let the queue add customers without a prior booking.',
                  },
                  {
                    key: 'ruleOnlineBooking',
                    label: 'Online booking link',
                    hint: 'Publish a public booking page for this business.',
                  },
                ] as const
              ).map((item) => (
                <Field
                  key={item.key}
                  orientation="horizontal"
                  className="items-center justify-between rounded-control border border-outline-subtle bg-surface px-4 py-3"
                >
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor={`setup-${item.key}`}>{item.label}</FieldLabel>
                    <FieldDescription>{item.hint}</FieldDescription>
                  </div>
                  <Switch
                    id={`setup-${item.key}`}
                    checked={setup[item.key]}
                    onCheckedChange={(checked) =>
                      updateSetup({ [item.key]: checked === true } as Partial<SetupData>)
                    }
                  />
                </Field>
              ))}
              <FieldDescription>
                Rules can be edited in detail later in 08 · System → Rule Builder.
              </FieldDescription>
            </FieldGroup>
          ) : null}

          {step === 4 ? (
            <div className="flex flex-col gap-5">
              <ul className="flex flex-col divide-y divide-outline-subtle rounded-surface border border-outline-subtle bg-surface">
                {summary.map((item) => (
                  <li key={item.label} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <div className="flex min-w-0 flex-col">
                      <span className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                        {item.label}
                      </span>
                      <span className="truncate font-label text-label-lg text-on-surface">
                        {item.value}
                      </span>
                    </div>
                    <Button variant="ghost" size="xs" onClick={() => goTo(item.step)}>
                      Edit
                    </Button>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col items-start gap-4 rounded-surface border border-outline-subtle bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-1">
                  <p className="font-label text-label-lg text-on-surface">Everything checks out</p>
                  <p className="max-w-md text-body-sm text-on-surface-secondary">
                    Activation publishes this configuration to your team. You can re-run the wizard
                    at any time without losing data.
                  </p>
                </div>
                <Button variant="action" size="lg" className="w-[250px]" onClick={activate}>
                  <RocketLaunch data-icon="inline-start" aria-hidden="true" />
                  Activate workspace
                </Button>
              </div>
            </div>
          ) : null}

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-subtle pt-5">
            <Button variant="outline" onClick={back} disabled={step === 0}>
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Back
            </Button>
            <span className="font-mono text-label-sm text-on-surface-secondary tabular-nums">
              {step + 1} / {STEPS.length}
            </span>
            {step < STEPS.length - 1 ? (
              <Button variant="action" onClick={next}>
                Continue
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            ) : (
              <span aria-hidden="true" className="w-[104px]" />
            )}
          </footer>
        </section>
      )}
    </>
  )
}
