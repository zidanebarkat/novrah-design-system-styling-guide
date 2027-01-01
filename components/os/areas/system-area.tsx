'use client'

import { useState, type FormEvent } from 'react'
import { CreditCard, Lightning, Plus, Pulse, ShieldCheck, Trash } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { API_HEALTH, SUBSCRIPTION } from '@/lib/os/data'
import { can } from '@/lib/os/rbac'
import { useOs, useT } from '@/lib/os/store'
import { cn } from '@/lib/utils'
import { PageHeader } from '../page-header'
import { Panel } from '../panel'
import { StatusPill, type StatusTone } from '../status-pill'

const TRIGGERS = [
  'Customer cancels booking',
  'Booking created',
  'Walk-in arrives',
  'Price override requested',
  'Customer no-show',
]
const CONDITIONS = [
  'Notice < 4 hours',
  'Total > 5,000 DZD',
  'Client tier = VIP',
  'Branch = Sétif',
  'Branch = Algiers',
  'Duration > 90 minutes',
]
const ACTIONS = [
  'Apply 25% late-cancellation fee',
  'Require 30% deposit before confirmation',
  'Notify Branch Manager & hold next slot',
  'Allow 10% loyalty discount',
  'Require prepayment in full',
]

function RuleBlock({ label, tone, text }: { label: string; tone: StatusTone; text: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-control border border-outline-subtle bg-surface-secondary p-3">
      <StatusPill label={label} tone={tone} className="w-fit font-mono tracking-[0.12em]" />
      <p className="text-body-md text-on-surface">{text}</p>
    </div>
  )
}

export function SystemArea() {
  const t = useT()
  const role = useOs((state) => state.role)
  const rules = useOs((state) => state.rules)
  const audit = useOs((state) => state.audit)
  const toggleRule = useOs((state) => state.toggleRule)
  const removeRule = useOs((state) => state.removeRule)

  const [dialogOpen, setDialogOpen] = useState(false)

  const canConfigure = can(role, 'business.configure')
  const canBilling = can(role, 'billing.manage')

  const activeRules = rules.filter((rule) => rule.active).length
  const seatUsage = Math.round((SUBSCRIPTION.seatsUsed / SUBSCRIPTION.seatsTotal) * 100)

  const healthRows = [
    { label: 'API', value: API_HEALTH.api },
    { label: 'Database', value: API_HEALTH.database },
    { label: 'Latency', value: `${API_HEALTH.latencyMs} ms` },
    { label: 'Uptime (30d)', value: API_HEALTH.uptime },
    { label: 'Region', value: API_HEALTH.region },
    { label: 'Last deploy', value: API_HEALTH.lastDeploy },
  ]

  return (
    <>
      <PageHeader
        area="system"
        actions={
          <Button
            variant="action"
            disabled={!canConfigure}
            title={canConfigure ? undefined : t('common.ownerPermission')}
            onClick={() => setDialogOpen(true)}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t('common.newRule')}
          </Button>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel
            title="Business rule builder"
            description="Declarative WHEN / IF / THEN policies — evaluated server-side on every booking"
            action={
              <StatusPill
                tone={activeRules > 0 ? 'success' : 'neutral'}
                label={`${activeRules} active of ${rules.length}`}
              />
            }
          >
            <ul className="flex flex-col gap-3">
              {rules.map((rule) => (
                <li
                  key={rule.id}
                  className={cn(
                    'flex flex-col gap-4 rounded-surface border border-outline-subtle bg-surface p-4 transition-opacity',
                    !rule.active && 'opacity-70'
                  )}
                >
                  <header className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <p className="font-label text-label-lg text-on-surface">{rule.name}</p>
                      <p className="font-mono text-label-sm text-on-surface-secondary tabular-nums">
                        Triggered {rule.hits}× this month
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusPill
                        tone={rule.active ? 'success' : 'neutral'}
                        label={rule.active ? 'Active' : 'Paused'}
                      />
                      <Switch
                        checked={rule.active}
                        disabled={!canConfigure}
                        aria-label={`${rule.active ? 'Pause' : 'Activate'} rule: ${rule.name}`}
                        onCheckedChange={() => {
                          toggleRule(rule.id)
                          toast(rule.active ? 'Rule paused' : 'Rule activated', {
                            description: rule.name,
                          })
                        }}
                      />
                      <Button
                        variant="rose"
                        size="icon-sm"
                        aria-label={`Delete rule: ${rule.name}`}
                        disabled={!canConfigure}
                        onClick={() => {
                          removeRule(rule.id)
                          toast('Rule deleted', { description: rule.name })
                        }}
                      >
                        <Trash size={16} aria-hidden="true" />
                      </Button>
                    </div>
                  </header>
                  <div className="grid gap-2 md:grid-cols-3">
                    <RuleBlock label="WHEN" tone="neutral" text={rule.when} />
                    <RuleBlock label="IF" tone="warning" text={rule.condition} />
                    <RuleBlock label="THEN" tone="royal" text={rule.then} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            title="Audit history"
            description="Every privileged change is recorded with actor and target"
          >
            <ol className="flex flex-col divide-y divide-outline-subtle">
              {audit.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-novrah-blue"
                    />
                    <div className="min-w-0">
                      <p className="text-body-md text-on-surface">
                        <span className="font-label">{entry.action}</span>{' '}
                        <span className="text-on-surface-secondary">— {entry.target}</span>
                      </p>
                      <p className="text-body-sm text-on-surface-secondary">{entry.actor}</p>
                    </div>
                  </div>
                  <span className="font-mono text-label-sm whitespace-nowrap text-on-surface-secondary tabular-nums">
                    {entry.time}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="flex flex-col gap-5">
          <Panel
            title="API health"
            description="Flask backend · PostgreSQL"
            action={
              <StatusPill
                tone="success"
                label={
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
                    {API_HEALTH.status}
                  </span>
                }
              />
            }
          >
            <div className="flex items-center gap-3 rounded-2xl border border-outline-subtle bg-surface p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft text-on-success-soft ring-1 ring-success/25">
                <Pulse size={18} weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-surface">
                  {API_HEALTH.latencyMs} ms median response
                </p>
                <p className="text-body-sm text-on-surface-secondary">
                  Health probe passing across {API_HEALTH.region}
                </p>
              </div>
            </div>
            <dl className="flex flex-col divide-y divide-outline-subtle">
              {healthRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 py-2.5 text-body-sm">
                  <dt className="text-on-surface-secondary">{row.label}</dt>
                  <dd className="font-mono text-on-surface tabular-nums">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel
            title="Subscription plan"
            description="Owner-only billing controls"
            action={
              <Button
                variant="action"
                size="sm"
                disabled={!canBilling}
                title={canBilling ? undefined : t('common.ownerPermission')}
                onClick={() =>
                  toast('Billing portal', {
                    description: 'Connect a billing provider to manage the subscription.',
                  })
                }
              >
                <CreditCard data-icon="inline-start" aria-hidden="true" />
                Manage plan
              </Button>
            }
          >
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-display text-headline-md text-on-surface">{SUBSCRIPTION.plan}</p>
                <p className="font-mono text-body-sm text-on-surface-secondary tabular-nums">
                  {SUBSCRIPTION.price}
                </p>
              </div>
              <StatusPill tone="success" label={SUBSCRIPTION.status} />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-body-sm text-on-surface-secondary">
                <span>Seats</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {SUBSCRIPTION.seatsUsed} / {SUBSCRIPTION.seatsTotal}
                </span>
              </div>
              <Progress value={seatUsage} className="gap-0" aria-label="Seats used" />
            </div>
            <div className="flex items-center justify-between text-body-sm text-on-surface-secondary">
              <span>Renews</span>
              <span className="font-mono text-on-surface tabular-nums">{SUBSCRIPTION.renews}</span>
            </div>
            {!canBilling ? (
              <p className="flex items-start gap-2 rounded-control border border-outline-subtle bg-surface p-3 text-body-sm text-on-surface-secondary">
                <ShieldCheck
                  size={16}
                  weight="duotone"
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-novrah-blue"
                />
                Subscription and billing are restricted to the Owner role.
              </p>
            ) : null}
          </Panel>
        </div>
      </div>

      <NewRuleDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}

function NewRuleDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const t = useT()
  const role = useOs((state) => state.role)
  const addRule = useOs((state) => state.addRule)

  const [name, setName] = useState('')
  const [when, setWhen] = useState(TRIGGERS[0])
  const [condition, setCondition] = useState(CONDITIONS[0])
  const [then, setThen] = useState(ACTIONS[0])
  const [submitted, setSubmitted] = useState(false)

  const allowed = can(role, 'business.configure')
  const nameInvalid = name.trim().length < 2

  const reset = () => {
    setName('')
    setWhen(TRIGGERS[0])
    setCondition(CONDITIONS[0])
    setThen(ACTIONS[0])
    setSubmitted(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (nameInvalid || !allowed) return
    const rule = addRule({ name: name.trim(), when, condition, then })
    if (!rule) {
      toast.error(t('common.ownerPermission'))
      return
    }
    toast.success('Rule created', {
      description: `${rule.when} · ${rule.condition} → ${rule.then}`,
    })
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) reset()
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-headline-md">
              <Lightning size={20} weight="duotone" aria-hidden="true" className="text-novrah-blue" />
              New business rule
            </DialogTitle>
            <DialogDescription>
              Compose a WHEN / IF / THEN policy. It becomes active immediately and is enforced by
              the API on every matching event.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="gap-4">
            <Field data-invalid={submitted && nameInvalid ? true : undefined}>
              <FieldLabel htmlFor="rule-name">Rule name</FieldLabel>
              <Input
                id="rule-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. No-show protection"
                aria-invalid={submitted && nameInvalid ? true : undefined}
                className="h-9 rounded-control bg-surface-secondary"
              />
              {submitted && nameInvalid ? <FieldError>Give the rule a short name.</FieldError> : null}
            </Field>

            <Field>
              <FieldLabel htmlFor="rule-when">WHEN — trigger</FieldLabel>
              <Select
                items={TRIGGERS.map((item) => ({ value: item, label: item }))}
                value={when}
                onValueChange={(value) => {
                  if (value) setWhen(value)
                }}
              >
                <SelectTrigger
                  id="rule-when"
                  className="h-9 w-full rounded-control border-outline bg-surface-secondary"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {TRIGGERS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="rule-if">IF — condition</FieldLabel>
              <Select
                items={CONDITIONS.map((item) => ({ value: item, label: item }))}
                value={condition}
                onValueChange={(value) => {
                  if (value) setCondition(value)
                }}
              >
                <SelectTrigger
                  id="rule-if"
                  className="h-9 w-full rounded-control border-outline bg-surface-secondary"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {CONDITIONS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="rule-then">THEN — action</FieldLabel>
              <Select
                items={ACTIONS.map((item) => ({ value: item, label: item }))}
                value={then}
                onValueChange={(value) => {
                  if (value) setThen(value)
                }}
              >
                <SelectTrigger
                  id="rule-then"
                  className="h-9 w-full rounded-control border-outline bg-surface-secondary"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {ACTIONS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                Preview: WHEN {when} · IF {condition} · THEN {then}
              </FieldDescription>
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={!allowed}>
              Create rule
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
