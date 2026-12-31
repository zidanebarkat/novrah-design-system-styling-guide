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
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState<string | null>(null)

  const canManage = can(role, 'catalogue.manage')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return services.filter((service) => {
      const matchesQuery =
        needle.length === 0 ||
        `${service.name} ${service.category}`.toLowerCase().includes(needle)
      const matchesStatus =
        statusFilter === 'all' || (statusFilter === 'active' ? service.active : !service.active)
      return matchesQuery && matchesStatus
    })
  }, [services, query, statusFilter])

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
    setImportError(null)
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
              variant="outline"
              disabled={!canManage}
              title={canManage ? undefined : t('common.ownerPermission')}
              onClick={() => setImportOpen(true)}
            >
              <UploadSimple data-icon="inline-start" aria-hidden="true" />
              {t('common.importCatalogue')}
            </Button>
            <Button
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

      <Panel
        title="Service catalogue"
        description={`${filtered.length} of ${services.length} services shown`}
        action={
          <Segmented
            ariaLabel="Filter services by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={filterOptions}
          />
        }
      >
        <div className="flex flex-wrap items-center gap-3">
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

        {selected.size > 0 ? (
          <div className="btn-active flex flex-wrap items-center gap-1.5 overflow-hidden rounded-control px-3 py-2 text-white-pure">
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

        {filtered.length === 0 ? (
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
                  <TableRow key={service.id} data-state={selected.has(service.id) ? 'selected' : undefined}>
                    <TableCell className="w-10 ps-5">
                      <Checkbox
                        checked={selected.has(service.id)}
                        onCheckedChange={(checked) => toggleSelect(service.id, checked === true)}
                        aria-label={`Select ${service.name}`}
                        disabled={!canManage}
                      />
                    </TableCell>
                    <TableCell>
                      <p className="font-label text-label-lg text-on-surface">{service.name}</p>
                      <p className="text-body-sm text-on-surface-secondary">{service.category}</p>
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
        )}
      </Panel>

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
                if (importError) setImportError(null)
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
            <Button onClick={submitImport}>Validate & import</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
