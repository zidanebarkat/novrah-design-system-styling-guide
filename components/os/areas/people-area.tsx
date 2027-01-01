'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { Check, Minus, ShieldCheck, Star, UserPlus } from '@phosphor-icons/react'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BRANCHES } from '@/lib/os/data'
import { avatarDataUri, formatDZD, formatNumber } from '@/lib/os/format'
import { ROLE_CAPABILITY_MATRIX, ROLE_SCOPE_HINT, can } from '@/lib/os/rbac'
import { averageUtilization, branchName } from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { BranchId, CustomerTier, Role } from '@/lib/os/types'
import { AnimatedTooltip } from '@/components/ui/animated-tooltip'
import { PageHeader } from '../page-header'
import { Panel } from '../panel'
import { Segmented } from '../segmented'
import { StatCard } from '../stat-card'
import { StatusPill, type StatusTone } from '../status-pill'

type PeopleTab = 'specialists' | 'customers' | 'matrix'

const TITLES = ['Master Barber', 'Senior Barber', 'Barber', 'Colour Specialist', 'Studio Manager']
const ROLES: Role[] = ['owner', 'manager', 'employee']

function tierTone(tier: CustomerTier): StatusTone {
  if (tier === 'VIP') return 'royal'
  if (tier === 'Regular') return 'neutral'
  return 'success'
}

export function PeopleArea() {
  const t = useT()
  const role = useOs((state) => state.role)
  const setRole = useOs((state) => state.setRole)
  const branch = useOs((state) => state.branch)
  const staff = useOs((state) => state.staff)
  const customers = useOs((state) => state.customers)
  const addStaff = useOs((state) => state.addStaff)

  const [tab, setTab] = useState<PeopleTab>('specialists')
  const [inviteOpen, setInviteOpen] = useState(false)

  const canManage = can(role, 'employees.manage')

  const team = useMemo(
    () =>
      staff.map((member, index) => ({
        id: index + 1,
        name: member.name,
        designation: `${member.title} · ${branchName(member.branchId)}`,
        image: avatarDataUri(member.name, member.color),
      })),
    [staff]
  )

  const retention = customers.length
    ? Math.round((customers.filter((customer) => customer.visits > 1).length / customers.length) * 100)
    : 0
  const vipCount = customers.filter((customer) => customer.tier === 'VIP').length
  const lifetime = customers.reduce((total, customer) => total + customer.totalSpend, 0)
  const avgRating =
    staff.length > 0 ? staff.reduce((total, member) => total + member.rating, 0) / staff.length : 0

  return (
    <>
      <PageHeader
        area="people"
        actions={
          <Button
            variant="action"
            disabled={!canManage}
            title={canManage ? undefined : t('common.ownerPermission')}
            onClick={() => setInviteOpen(true)}
          >
            <UserPlus data-icon="inline-start" aria-hidden="true" />
            {t('common.newEmployee')}
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(value) => setTab(value as PeopleTab)} className="gap-5">
        <TabsList>
          <TabsTrigger value="specialists">Specialists {staff.length}</TabsTrigger>
          <TabsTrigger value="customers">Customers {customers.length}</TabsTrigger>
          <TabsTrigger value="matrix">Role matrix</TabsTrigger>
        </TabsList>

        <TabsContent value="specialists" className="flex flex-col gap-5">
          <section className="surface-panel flex flex-wrap items-center justify-between gap-5 rounded-surface p-5">
            <div className="flex items-center gap-4">
              <AnimatedTooltip items={team} />
              <div>
                <p className="font-label text-label-lg text-on-surface">
                  {staff.length} active specialists
                </p>
                <p className="text-body-sm text-on-surface-secondary">
                  Average utilisation {averageUtilization(staff, branch)}% · average rating{' '}
                  {avgRating.toFixed(1)} / 5
                </p>
              </div>
            </div>
            <p className="max-w-sm text-body-sm text-on-surface-secondary">
              Hover an avatar to see the specialist&apos;s name and title. Assignments below follow
              the current branch scope.
            </p>
          </section>

          <section aria-label="Specialists" className="os-grid grid grid-cols-12">
            {staff
              .filter((member) => branch === 'all' || member.branchId === branch)
              .map((member) => (
                <article
                  key={member.id}
                  className="surface-panel os-card col-span-12 flex flex-col gap-4 rounded-surface transition-colors duration-200 hover:border-outline-strong md:col-span-6 xl:col-span-4"
                >
                  <header className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={avatarDataUri(member.name, member.color)}
                      alt=""
                      className="size-11 shrink-0 rounded-full ring-2 ring-surface-tertiary"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-title text-title-lg text-on-surface">
                        {member.name}
                      </p>
                      <p className="truncate text-body-sm text-on-surface-secondary">
                        {member.title} · {branchName(member.branchId)}
                      </p>
                    </div>
                    <StatusPill tone="success" label="Active" />
                  </header>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-body-sm text-on-surface-secondary">
                      <span>Utilisation</span>
                      <span className="font-mono text-on-surface tabular-nums">
                        {member.utilization}%
                      </span>
                    </div>
                    <Progress
                      value={member.utilization}
                      className="gap-0"
                      aria-label={`${member.name} utilisation`}
                    />
                  </div>
                  <footer className="flex items-center justify-between gap-2 text-body-sm text-on-surface-secondary">
                    <span className="flex items-center gap-1.5">
                      <Star size={14} weight="fill" aria-hidden="true" className="text-warning" />
                      <span className="font-mono tabular-nums">{member.rating.toFixed(1)}</span>
                      rating
                    </span>
                    <span>{member.chair}</span>
                  </footer>
                </article>
              ))}
          </section>
        </TabsContent>

        <TabsContent value="customers" className="flex flex-col gap-5">
          <section aria-label="Retention summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Returning customers', value: `${retention}%`, hint: 'booked more than once' },
              { label: 'VIP accounts', value: formatNumber(vipCount), hint: 'priority treatment' },
              { label: 'Lifetime value', value: formatDZD(lifetime), hint: 'recorded spend' },
              { label: 'Total customers', value: formatNumber(customers.length), hint: 'in directory' },
            ].map((item) => (
              <StatCard key={item.label} label={item.label} value={item.value} hint={item.hint} />
            ))}
          </section>

          <Panel title="Customer directory" description="Retention tiers feed booking rules and deposits.">
            <div className="-mx-5 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="ps-5 text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Customer
                    </TableHead>
                    <TableHead className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Tier
                    </TableHead>
                    <TableHead className="text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Visits
                    </TableHead>
                    <TableHead className="text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Total spend
                    </TableHead>
                    <TableHead className="pe-5 text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Last visit
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="ps-5">
                        <div className="flex items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={avatarDataUri(customer.name)}
                            alt=""
                            className="size-8 shrink-0 rounded-full"
                          />
                          <div>
                            <p className="font-label text-label-lg text-on-surface">
                              {customer.name}
                            </p>
                            <p className="font-mono text-body-sm text-on-surface-secondary">
                              {customer.phone}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusPill tone={tierTone(customer.tier)} label={customer.tier} />
                      </TableCell>
                      <TableCell className="text-end font-mono text-label-lg text-on-surface tabular-nums">
                        {customer.visits}
                      </TableCell>
                      <TableCell className="text-end font-mono text-label-lg text-on-surface tabular-nums">
                        {formatDZD(customer.totalSpend)}
                      </TableCell>
                      <TableCell className="pe-5 text-end text-body-sm text-on-surface-secondary">
                        {customer.lastVisit}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="matrix" className="flex flex-col gap-5">
          <div className="surface-panel edge-light flex flex-wrap items-center justify-between gap-5 rounded-surface p-5">
            <div className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-outline-subtle bg-surface-tertiary/70 text-novrah-blue">
                <ShieldCheck size={20} weight="duotone" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-lg text-on-surface">
                  Permission-aware UI, backend-enforced RBAC
                </p>
                <p className="max-w-2xl text-body-sm text-on-surface-secondary">
                  The interface adapts to the signed-in role. Flask validates every capability on the
                  server — switching the preview role never unlocks a restricted operation.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface-secondary">{t('common.roleLabel')}</span>
              <Segmented
                ariaLabel={t('common.roleLabel')}
                value={role}
                onChange={setRole}
                options={ROLES.map((item) => ({ value: item, label: t(`role.${item}`) }))}
              />
              <span className="text-label-sm text-on-surface-secondary">{ROLE_SCOPE_HINT[role]}</span>
            </div>
          </div>

          <Panel
            title="Role capability matrix"
            description="Yes · Limited (scoped or partial) · No"
          >
            <div className="-mx-5 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="ps-5 text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Capability
                    </TableHead>
                    {ROLES.map((item) => (
                      <TableHead
                        key={item}
                        className="text-label-sm tracking-wide text-on-surface-secondary uppercase"
                      >
                        <span className="flex items-center gap-2">
                          {t(`role.${item}`)}
                          {role === item ? <StatusPill tone="royal" label="You" /> : null}
                        </span>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROLE_CAPABILITY_MATRIX.map((row) => (
                    <TableRow key={row.capability}>
                      <TableCell className="ps-5 font-label text-label-lg text-on-surface">
                        {row.capability}
                      </TableCell>
                      {ROLES.map((item) => {
                        const value = row[item]
                        return (
                          <TableCell key={item}>
                            {value === 'yes' ? (
                              <span className="flex items-center gap-1.5 text-success">
                                <Check size={16} weight="bold" aria-hidden="true" />
                                <span className="text-label-sm">Yes</span>
                              </span>
                            ) : value === 'limited' ? (
                              <StatusPill tone="warning" label="Limited" />
                            ) : (
                              <span className="flex items-center gap-1.5 text-on-surface-secondary">
                                <Minus size={16} aria-hidden="true" />
                                <span className="text-label-sm">No</span>
                              </span>
                            )}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      <InviteEmployeeDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        canManage={canManage}
        onInvite={(name, title, branchId) => {
          const member = addStaff({ name, title, branchId })
          if (!member) {
            toast.error(t('common.ownerPermission'))
            return false
          }
          toast.success('Employee invited', {
            description: `${member.name} · ${member.title} · ${branchName(member.branchId)}`,
          })
          return true
        }}
      />
    </>
  )
}

function InviteEmployeeDialog({
  open,
  onOpenChange,
  canManage,
  onInvite,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  canManage: boolean
  onInvite: (name: string, title: string, branchId: BranchId) => boolean
}) {
  const t = useT()
  const [name, setName] = useState('')
  const [title, setTitle] = useState(TITLES[0])
  const [branchId, setBranchId] = useState<BranchId>('setif')
  const [submitted, setSubmitted] = useState(false)

  const nameInvalid = name.trim().length < 2

  const reset = () => {
    setName('')
    setTitle(TITLES[0])
    setBranchId('setif')
    setSubmitted(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (nameInvalid || !canManage) return
    if (onInvite(name.trim(), title, branchId)) {
      reset()
      onOpenChange(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) reset()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle className="font-display text-headline-md">
              {t('common.newEmployee')}
            </DialogTitle>
            <DialogDescription>
              Invite a specialist to a branch. Access follows the role matrix — employees only see
              their assigned bookings.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="gap-4">
            <Field data-invalid={submitted && nameInvalid ? true : undefined}>
              <FieldLabel htmlFor="employee-name">Full name</FieldLabel>
              <Input
                id="employee-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Rania Ouali"
                aria-invalid={submitted && nameInvalid ? true : undefined}
                className="h-9 rounded-control bg-surface-secondary"
              />
              {submitted && nameInvalid ? <FieldError>Enter the employee’s full name.</FieldError> : null}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="employee-title">Job title</FieldLabel>
                <Select
                  items={TITLES.map((item) => ({ value: item, label: item }))}
                  value={title}
                  onValueChange={(value) => {
                    if (value) setTitle(value)
                  }}
                >
                  <SelectTrigger
                    id="employee-title"
                    className="h-9 w-full rounded-control border-outline bg-surface-secondary"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {TITLES.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="employee-branch">Branch</FieldLabel>
                <Select
                  items={BRANCHES.map((branch) => ({ value: branch.id, label: branch.name }))}
                  value={branchId}
                  onValueChange={(value) => {
                    if (value) setBranchId(value as BranchId)
                  }}
                >
                  <SelectTrigger
                    id="employee-branch"
                    className="h-9 w-full rounded-control border-outline bg-surface-secondary"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {BRANCHES.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <FieldDescription>
              New employees start with a 0% utilisation baseline until their first bookings.
            </FieldDescription>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="action" disabled={!canManage}>
              Send invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
