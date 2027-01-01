'use client'

import { useMemo, useState } from 'react'
import { MagnifyingGlass, PencilSimple, Plus, Stack, UploadSimple, X } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { BRANCHES } from '@/lib/os/data'
import { formatDZD, formatMinutes } from '@/lib/os/format'
import { can } from '@/lib/os/rbac'
import { branchName } from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import { PageHeader } from '../page-header'
import { Panel } from '../panel'
import { Segmented } from '../segmented'
import { StatusPill } from '../status-pill'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | 'active' | 'archived'

interface ParsedRow {
  name: string
  category: string
  durationMin: number
  price: number
  branches: ('setif' | 'algiers')[]
}

function parseCatalogue(text: string): { rows: ParsedRow[]; invalid: number } {
  const rows: ParsedRow[] = []
  let invalid = 0
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const parts = line.split(/[,;]/).map((part) => part.trim())
    const [name, durationRaw, priceRaw] = parts
    const duration = Number(durationRaw)
    const price = Number(priceRaw)
    if (
      !name ||
      !Number.isFinite(duration) ||
      !Number.isFinite(price) ||
      duration < 5 ||
      duration > 600 ||
      price < 0
    ) {
      invalid += 1
      continue
    }
    rows.push({
      name,
      category: parts[3] ?? 'Imported',
      durationMin: Math.round(duration),
      price: Math.round(price),
      branches: ['setif', 'algiers'],
    })
  }
  return { rows, invalid }
}

// Category colours for badges and card accents.
const CATEGORY_COLORS: Record<string, string> = {
  Cuts: 'bg-royal-violet text-white-pure',
  Beard: 'bg-novrah-blue text-white-pure',
  Kids: 'bg-emerald-500 text-white-pure',
  Rituals: 'bg-amber-500 text-white-pure',
  Colouring: 'bg-fuchsia-500 text-white-pure',
  Imported: 'bg-surface-tertiary text-on-surface-secondary',
}

const VIEW_MODES: ('grid' | 'list')[] = ['grid', 'list']

function CategoryBadge({ category }: { category: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider',
        CATEGORY_COLORS[category] || CATEGORY_COLORS.Imported,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-60" />
      {category}
    </span>
  )
}

function ServiceCard({
  service,
  isFeatured,
  onSelect,
  canManage,
}: {
  service: import('@/lib/os/types').Service
  isFeatured?: boolean
  onSelect: (service: import('@/lib/os/types').Service) => void
  canManage?: boolean
}) {
  const t = useT()
  const branch = useOs((state) => state.branch)
  const branchLabel = branchName(branch)

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-feature border border-outline overflow-hidden transition-all duration-300 hover:border-outline-strong hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.25)]',
        isFeatured
          ? 'bg-surface-secondary border-outline-strong shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)]'
          : 'bg-surface hover:-translate-y-1',
      )}
    >
      {/* Cover photo */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img
          src={service.imageUrl}
          alt={service.name}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        {/* Category overlay */}
        <div className="absolute top-4 left-4 z-10">
          <CategoryBadge category={service.category} />
        </div>
        {/* Active/archived overlay */}
        {!service.active && (
          <div className="absolute top-4 right-4 z-10">
            <StatusPill tone="neutral" label="Archived" className="text-[10px] px-2 py-0.5" />
          </div>
        )}
        {/* Featured badge */}
        {isFeatured && (
          <div className="absolute bottom-4 left-4 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-violet px-2.5 py-0.5 text-[10px] font-bold text-white-pure shadow-[0_4px_12px_-4px_rgba(91,33,214,0.4)]">
              <span className="size-1.5 rounded-full bg-white-pure opacity-60" />
              Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-title-lg text-on-surface leading-tight">
              {service.name}
            </p>
            <p className="text-body-sm text-on-surface-secondary line-clamp-2">
              {service.description ?? `Professional ${service.category.toLowerCase()} service.`}
            </p>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-mono font-bold text-label-lg text-on-surface tabular-nums">
              {formatDZD(service.price)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-on-surface-tertiary">
          <span className="flex items-center gap-1">
            <span className="size-3.5 opacity-50" />
            {formatMinutes(service.durationMin)}
          </span>
          <span className="flex items-center gap-1">
            <span className="size-3.5 opacity-50" />
            {service.branches.map((b) => branchName(b)).join(' • ')}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSelect(service)}
            className="flex-1 text-label-sm"
          >
            {t('common.customize')}
          </Button>
          {canManage && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${service.name}`}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(service)
              }}
            >
              <PencilSimple size={14} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export function ServicesArea() {
  const t = useT()
  const role = useOs((state) => state.role)
  const services = useOs((state) => state.services)
  const setDrawer = useOs((state) => state.setDrawer)
  const setServicesActive = useOs((state) => state.setServicesActive)
  const assignServicesBranch = useOs((state) => state.assignServicesBranch)
  const importServices = useOs((state) => state.importServices)

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState<string | null | undefined>(undefined)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const canManage = can(role, 'catalogue.manage')

  // Unique categories from services
  const categories = useMemo(
    () => ['all', ...new Set(services.map((s) => s.category))],
    [services],
  )

  const featuredService = services.find((s) => s.active) ?? services[0]

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return services.filter((service) => {
      const matchesQuery =
        needle.length === 0 ||
        `${service.name} ${service.category} ${service.description ?? ''}`.toLowerCase().includes(needle)
      const matchesStatus =
        statusFilter === 'all' || (statusFilter === 'active' ? service.active : !service.active)
      const matchesCategory =
        categoryFilter === 'all' || service.category === categoryFilter
      return matchesQuery && matchesStatus && matchesCategory
    })
  }, [services, query, statusFilter, categoryFilter])

  const activeCount = services.filter((service) => service.active).length
  const archivedCount = services.length - activeCount
  const averageDuration = Math.round(
    services.reduce((total, service) => total + service.durationMin, 0) /
      Math.max(services.length, 1)
  )

  const visibleIds = filtered.map((service) => service.id)
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id))
  const selectedIds = [...selected]

  const toggleSelect = (id: string, checked: boolean) => {
    setSelected((previous) => {
      const next = new Set(previous)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleAll = (checked: boolean) => {
    setSelected(checked ? new Set(visibleIds) : new Set())
  }

  const bulkAssign = (branchId: 'setif' | 'algiers') => {
    assignServicesBranch(selectedIds, branchId, true)
    toast.success(`Assigned to ${branchName(branchId)}`, {
      description: `${selectedIds.length} service${selectedIds.length === 1 ? '' : 's'} now offered in ${branchName(branchId)}.`,
    })
    setSelected(new Set())
  }

  const bulkSetActive = (active: boolean) => {
    setServicesActive(selectedIds, active)
    toast.success(active ? 'Services restored' : 'Services archived', {
      description: `${selectedIds.length} service${selectedIds.length === 1 ? '' : 's'} updated.`,
    })
    setSelected(new Set())
  }

  const submitImport = () => {
    if (!canManage) {
      toast.error(t('common.ownerPermission'))
      return
    }
    const { rows, invalid } = parseCatalogue(importText)
    if (rows.length === 0) {
      setImportError('No valid rows found. Use one line per service: Name, minutes, price.')
      return
    }
    const count = importServices(rows)
    toast.success(`${count} service${count === 1 ? '' : 's'} imported`, {
      description:
        invalid > 0
          ? `${invalid} line${invalid === 1 ? '' : 's'} skipped — check the format.`
          : 'Available in Sétif and Algiers.',
    })
    setImportOpen(false)
    setImportText('')
    setImportError(undefined)
  }

  const filterOptions: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: `All ${services.length}` },
    { value: 'active', label: `Active ${activeCount}` },
    { value: 'archived', label: `Archived ${archivedCount}` },
  ]

  return (
    <>
      <PageHeader
        area="services"
        actions={
          <>
            <Button
              variant="action"
              disabled={!canManage}
              title={canManage ? undefined : t('common.ownerPermission')}
              onClick={() => setImportOpen(true)}
            >
              <UploadSimple data-icon="inline-start" aria-hidden="true" />
              {t('common.importCatalogue')}
            </Button>
            <Button
              variant="action"
              disabled={!canManage}
              title={canManage ? undefined : t('common.ownerPermission')}
              onClick={() => setDrawer({ kind: 'service' })}
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              {t('common.newService')}
            </Button>
          </>
        }
      />

      {/* Service discovery carousel */}
      <section aria-label='Service discovery' className='mb-8'>
        <Carousel>
          <CarouselContent className='flex gap-4 h-[260px] sm:h-[320px] px-4 sm:px-6 lg:px-8'>
            {filtered.slice(0, 6).map((service) => (
              <CarouselItem key={service.id} className='w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[420px] shrink-0'>
                <div className='relative h-full rounded-2xl border border-outline overflow-hidden bg-surface transition-all duration-300 hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.25)] hover:border-outline-strong'>
                  {/* Cover photo */}
                  <div className='h-[160px] sm:h-[200px] overflow-hidden relative'>
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className='w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105'
                    />
                    {/* Category badge */}
                    <div className='absolute top-3 left-3 z-10'>
                      <CategoryBadge category={service.category} />
                    </div>
                    {/* Active/archived overlay */}
                    {!service.active && (
                      <div className='absolute top-3 right-3 z-10'>
                        <StatusPill tone='neutral' label='Archived' className='text-[10px] px-2 py-0.5' />
                      </div>
                    )}
                  </div>

                  <div className='p-5 flex flex-col h-[calc(100%-160px)] sm:h-[calc(100%-200px)] justify-between'>
                    <div className='flex-1'>
                      <p className='font-display font-bold text-title-lg text-on-surface leading-tight line-clamp-2'>
                        {service.name}
                      </p>
                      <p className='mt-2 text-body-sm text-on-surface-secondary line-clamp-3'>
                        {service.description ?? `Professional ${service.category.toLowerCase()} service.`}
                      </p>
                    </div>
                    <div className='flex items-center justify-between gap-3 pt-4 border-t border-outline-subtle'>
                      <div className='flex items-center gap-1 text-xs text-on-surface-tertiary'>
                        <span className='size-3.5 opacity-50' />
                        {formatMinutes(service.durationMin)}
                      </div>
                      <span className='font-mono font-bold text-label-lg text-on-action tabular-nums'>
                        {formatDZD(service.price)}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant='action'
                    size='sm'
                    className='w-full mt-4 text-label-sm'
                    onClick={() => setDrawer({ kind: 'service', serviceId: service.id })}
                  >
                    {t('common.customize')}
                  </Button>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </section>

      {/* Summary strip */}
      <section
        aria-label="Catalogue summary"
        className="surface-panel edge-light flex flex-wrap items-center gap-x-8 gap-y-3 rounded-surface px-5 py-4 text-body-sm text-on-surface-secondary"
      >
        {[
          { label: 'active services', value: activeCount },
          { label: 'archived', value: archivedCount },
          { label: 'average duration', value: formatMinutes(averageDuration) },
          {
            label: 'average price',
            value: formatDZD(
              Math.round(
                services.reduce((sum, item) => sum + item.price, 0) / Math.max(services.length, 1)
              )
            ),
          },
        ].map((item, index) => (
          <span key={item.label} className="flex items-center gap-2.5">
            {index > 0 ? (
              <span aria-hidden="true" className="hidden h-6 w-px bg-outline-subtle sm:block" />
            ) : null}
            <span className="font-mono text-title-lg tracking-tight text-on-surface tabular-nums">
              {item.value}
            </span>
            <span className="text-label-sm text-on-surface-secondary">{item.label}</span>
          </span>
        ))}
      </section>

      {/* Featured cover card — main discovery hero */}
      {featuredService && (
        <Panel title="Featured service" description="Discover our signature offering.">
          <ServiceCard
            service={featuredService}
            isFeatured
            onSelect={(svc) => setDrawer({ kind: 'service', serviceId: svc.id })}
            canManage={canManage}
          />
        </Panel>
      )}

      {/* Category filter chips */}
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2 my-6">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={categoryFilter === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategoryFilter(cat)}
              className="text-label-sm"
            >
              {cat === 'all' ? t('common.allBranches') : cat}
            </Button>
          ))}
        </div>
      )}

      {/* View toggle + search */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <InputGroup className="h-10 max-w-sm flex-1 rounded-control border-outline-subtle bg-surface">
            <InputGroupAddon>
              <MagnifyingGlass size={16} aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search services or categories…"
              aria-label="Search services"
            />
          </InputGroup>
          <p className="text-body-sm text-on-surface-secondary">
            Durations and prices are shown in 24-hour operations context.
          </p>
        </div>

        <div className="flex items-center gap-2 border border-outline-subtle bg-surface rounded-control p-1">
          {VIEW_MODES.map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? 'default' : 'outline'}
              size="icon"
              aria-label={viewMode === mode ? t('common.hide') : t('common.show')}
              onClick={() => setViewMode(mode)}
              className="text-on-surface-secondary hover:text-on-surface"
            >
              {mode === 'grid' ? (
                <Stack size={16} aria-hidden="true" />
              ) : (
                <MagnifyingGlass size={16} aria-hidden="true" />
              )}
            </Button>
          ))}
        </div>
      </div>

      {selected.size > 0 ? (
        <div className="btn-active flex flex-wrap items-center gap-1.5 overflow-hidden rounded-control px-3 py-2 text-white-pure mb-4">
          <span className="me-2 font-label text-label-lg tabular-nums">
            {selected.size} selected
          </span>
          {BRANCHES.map((branch) => (
            <Button
              key={branch.id}
              size="sm"
              variant="ghost"
              disabled={!canManage}
              className="text-white-pure hover:bg-white-pure/15 hover:text-white-pure"
              onClick={() => bulkAssign(branch.id)}
            >
              Assign {branch.name}
            </Button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            disabled={!canManage}
            className="text-white-pure hover:bg-white-pure/15 hover:text-white-pure"
            onClick={() => bulkSetActive(false)}
          >
            Archive
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={!canManage}
            className="text-white-pure hover:bg-white-pure/15 hover:text-white-pure"
            onClick={() => bulkSetActive(true)}
          >
            Restore
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Clear selection"
            className="ms-auto text-white-pure hover:bg-white-pure/15 hover:text-white-pure"
            onClick={() => setSelected(new Set())}
          >
            <X size={14} aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {/* Grid view — service discovery cards */}
      {viewMode === 'grid' ? (
        filtered.length === 0 ? (
          <Empty className="border border-dashed border-outline-subtle p-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Stack aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No services match</EmptyTitle>
              <EmptyDescription>
                Try another search term or switch the status filter.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isFeatured={false}
                onSelect={(svc) => setDrawer({ kind: 'service', serviceId: svc.id })}
                canManage={canManage}
              />
            ))}
          </div>
        )
      ) : (
        /* List view — table */
        filtered.length === 0 ? (
          <Empty className="border border-dashed border-outline-subtle p-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Stack aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No services match</EmptyTitle>
              <EmptyDescription>
                Try another search term or switch the status filter.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Panel title="Service catalogue" description={`${filtered.length} of ${services.length} services shown`}>
            <div className="-mx-5 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-10 ps-5">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={(checked) => toggleAll(checked === true)}
                        aria-label="Select all visible services"
                        disabled={!canManage}
                      />
                    </TableHead>
                    <TableHead className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Service
                    </TableHead>
                    <TableHead className="text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Duration
                    </TableHead>
                    <TableHead className="text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Price
                    </TableHead>
                    <TableHead className="hidden text-label-sm tracking-wide text-on-surface-secondary uppercase md:table-cell">
                      Branches
                    </TableHead>
                    <TableHead className="text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      Status
                    </TableHead>
                    <TableHead className="pe-5 text-end text-label-sm tracking-wide text-on-surface-secondary uppercase">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((service) => (
                    <TableRow
                      key={service.id}
                      data-state={selected.has(service.id) ? 'selected' : undefined}
                    >
                      <TableCell className="w-10 ps-5">
                        <Checkbox
                          checked={selected.has(service.id)}
                          onCheckedChange={(checked) => toggleSelect(service.id, checked === true)}
                          aria-label={`Select ${service.name}`}
                          disabled={!canManage}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={service.imageUrl}
                            alt={service.name}
                            className="size-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-label text-label-lg text-on-surface">
                              {service.name}
                            </p>
                            <p className="text-body-sm text-on-surface-secondary">
                              {service.category}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-end font-mono text-body-sm text-on-surface tabular-nums">
                        {formatMinutes(service.durationMin)}
                      </TableCell>
                      <TableCell className="text-end font-mono text-label-lg text-on-surface tabular-nums">
                        {formatDZD(service.price)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {service.branches.map((branchId) => (
                            <StatusPill key={branchId} tone="neutral" label={branchName(branchId)} />
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusPill
                          tone={service.active ? 'success' : 'neutral'}
                          label={service.active ? 'Active' : 'Archived'}
                        />
                      </TableCell>
                      <TableCell className="pe-5 text-end">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${service.name}`}
                          disabled={!canManage}
                          onClick={() => setDrawer({ kind: 'service', serviceId: service.id })}
                        >
                          <PencilSimple size={16} aria-hidden="true" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Panel>
        )
      )}

      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-headline-md">Import catalogue</DialogTitle>
            <DialogDescription>
              Paste one service per line as <span className="font-mono">Name, minutes, price</span>.
              Rows are validated before anything is written — invalid lines are skipped.
            </DialogDescription>
          </DialogHeader>
          <Field data-invalid={importError ? true : undefined}>
            <FieldLabel htmlFor="import-catalogue">Catalogue rows</FieldLabel>
            <Textarea
              id="import-catalogue"
              rows={6}
              value={importText}
              onChange={(event) => {
                setImportText(event.target.value)
                if (importError) setImportError(undefined)
              }}
              placeholder={'Hair Spa, 60, 4500\nBeard Colour, 30, 2000\nKids Fade, 30, 1800'}
              aria-invalid={importError ? true : undefined}
              className="rounded-control bg-surface-secondary font-mono text-body-sm"
            />
            <FieldDescription>
              Valid duration: 5–600 minutes. Price in DZD. New services are assigned to Sétif and
              Algiers.
            </FieldDescription>
            {importError ? (
              <p role="alert" className="text-sm text-destructive">
                {importError}
              </p>
            ) : null}
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="action" onClick={submitImport}>
              Validate & import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
