'use client'

import { ArrowCounterClockwise, Info, Plus, SlidersHorizontal } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatLongDate, todayParts } from '@/lib/os/format'
import { AREAS } from '@/lib/os/nav'
import { isWidgetLocked } from '@/lib/os/rbac'
import { branchName, widgetSpanClass } from '@/lib/os/selectors'
import { useOs, useT } from '@/lib/os/store'
import type { Columns, Range, WidgetSize } from '@/lib/os/types'
import { LockedWidgetBody, WidgetBody } from '../overview-widgets'
import { Segmented } from '../segmented'
import { StatusPill } from '../status-pill'
import { WidgetCard } from '../widget-card'

const OVERVIEW = AREAS[0]

export function OverviewArea() {
  const t = useT()
  const lang = useOs((state) => state.lang)
  const role = useOs((state) => state.role)
  const branch = useOs((state) => state.branch)
  const range = useOs((state) => state.range)
  const setRange = useOs((state) => state.setRange)
  const widgets = useOs((state) => state.widgets)
  const columns = useOs((state) => state.columns)
  const setColumns = useOs((state) => state.setColumns)
  const preset = useOs((state) => state.preset)
  const applyPreset = useOs((state) => state.applyPreset)
  const editMode = useOs((state) => state.editMode)
  const setEditMode = useOs((state) => state.setEditMode)
  const moveWidget = useOs((state) => state.moveWidget)
  const resizeWidget = useOs((state) => state.resizeWidget)
  const toggleWidgetVisibility = useOs((state) => state.toggleWidgetVisibility)
  const resetLayout = useOs((state) => state.resetLayout)

  const visible = widgets.filter((widget) => widget.visible)
  const hidden = widgets.filter((widget) => !widget.visible)
  const scopeLabel = branch === 'all' ? t('common.allBranches') : branchName(branch)
  const today = todayParts(lang)

  const rangeOptions: { value: Range; label: string }[] = [
    { value: 'today', label: t('common.today') },
    { value: 'week', label: t('common.week') },
    { value: 'month', label: t('common.month') },
  ]

  const columnOptions: { value: string; label: string }[] = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
  ]

  const presetItems = [
    { value: 'owner', label: t('preset.owner') },
    { value: 'ops', label: t('preset.ops') },
    { value: 'minimal', label: t('preset.minimal') },
    { value: 'custom', label: t('preset.custom') },
  ]

  return (
    <>
      <section
        aria-labelledby="overview-title"
        className="surface-panel overflow-hidden rounded-sheet"
      >
        <div className="flex flex-col gap-8 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
            <div className="flex max-w-3xl flex-col gap-4">
              <p className="flex items-center gap-2.5 font-mono text-eyebrow text-on-surface-secondary uppercase">
                <span className="text-gold tabular-nums">{OVERVIEW.num}</span>
                <span
                  aria-hidden="true"
                  className="h-px w-7 [background:linear-gradient(90deg,var(--gold),transparent)]"
                />
                <span>{t(OVERVIEW.domainKey)}</span>
              </p>
              <h1
                id="overview-title"
                className="font-display text-headline-lg text-balance text-on-surface md:text-display lg:text-[48px] lg:leading-[52px] lg:tracking-[-0.04em]"
              >
                {t(OVERVIEW.titleKey)}
              </h1>
              <p className="max-w-2xl text-pretty text-body-md text-on-surface-secondary">
                {t(OVERVIEW.descKey)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-5 lg:flex-col lg:items-end lg:gap-1.5">
              <span className="font-mono text-[48px] leading-none font-medium tracking-[-0.05em] text-on-surface tabular-nums lg:text-[56px]">
                {today.day}
              </span>
              <div className="flex flex-col lg:items-end">
                <span className="font-mono text-[11px] tracking-[0.16em] text-gold uppercase">
                  {today.weekday}
                </span>
                <span className="mt-1 text-label-sm text-on-surface-secondary">{today.monthYear}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-body-sm text-on-surface-secondary">
            <StatusPill tone="success" label={`${t('brand.live')} · ${scopeLabel}`} />
            <span className="hidden h-1 w-1 rounded-full bg-outline-strong sm:block" aria-hidden="true" />
            <span>
              Welcome back, Amine — {formatLongDate(lang)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-outline-subtle/80 pt-6">
            <Segmented
              ariaLabel={t('common.range')}
              value={range}
              onChange={(value) => setRange(value as Range)}
              options={rangeOptions}
            />

            <div className="ms-auto flex flex-wrap items-center gap-2.5">
              <Select
                items={presetItems}
                value={preset}
                onValueChange={(value) => {
                  if (value === 'owner' || value === 'ops' || value === 'minimal') applyPreset(value)
                }}
              >
                <SelectTrigger
                  aria-label={t('common.preset')}
                  className="h-10 w-[176px] rounded-button border-outline-subtle bg-surface"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="owner">{t('preset.owner')}</SelectItem>
                    <SelectItem value="ops">{t('preset.ops')}</SelectItem>
                    <SelectItem value="minimal">{t('preset.minimal')}</SelectItem>
                    {preset === 'custom' ? (
                      <SelectItem value="custom" disabled>
                        {t('preset.custom')}
                      </SelectItem>
                    ) : null}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Segmented
                ariaLabel={t('common.columns')}
                value={String(columns)}
                onChange={(value) => setColumns(Number(value) as Columns)}
                options={columnOptions}
              />

              <Button
                variant={editMode ? 'default' : 'outline'}
                onClick={() => setEditMode(!editMode)}
                aria-pressed={editMode}
              >
                <SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
                {editMode ? t('common.done') : t('common.customize')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {editMode ? (
        <section
          aria-label={t('common.editBanner')}
          className="flex flex-col gap-4 rounded-surface border border-dashed border-novrah-blue/60 bg-novrah-blue/[0.04] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-body-sm text-on-surface-secondary">
              <Info size={16} aria-hidden="true" className="shrink-0 text-novrah-blue" />
              {t('common.editBanner')}
            </p>
            <Button variant="outline" size="sm" onClick={resetLayout}>
              <ArrowCounterClockwise data-icon="inline-start" aria-hidden="true" />
              {t('common.resetLayout')}
            </Button>
          </div>

          {hidden.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow text-[10.5px]">
                {t('common.hiddenWidgets')}:
              </span>
              {hidden.map((widget) => {
                const locked = isWidgetLocked(widget.type, role)
                return (
                  <Button
                    key={widget.id}
                    variant="outline"
                    size="sm"
                    disabled={locked}
                    title={locked ? t('common.ownerPermission') : undefined}
                    onClick={() => toggleWidgetVisibility(widget.id)}
                    aria-label={`${t('common.show')} ${t(`widget.${widget.type}`)}`}
                  >
                    <Plus data-icon="inline-start" aria-hidden="true" />
                    {t(`widget.${widget.type}`)}
                  </Button>
                )
              })}
            </div>
          ) : (
            <p className="text-label-sm text-on-surface-secondary">
              Every widget is visible. Hide one to focus a teammate’s workspace.
            </p>
          )}
        </section>
      ) : null}

      <section aria-label="Dashboard widgets" className="os-grid grid grid-cols-12">
        {visible.map((widget, index) => {
          const locked = isWidgetLocked(widget.type, role)
          const title = t(`widget.${widget.type}`)
          return (
            <WidgetCard
              key={widget.id}
              title={title}
              size={widget.size}
              locked={locked}
              editing={editMode}
              canMoveLeft={index > 0}
              canMoveRight={index < visible.length - 1}
              onMoveLeft={() => moveWidget(widget.id, -1)}
              onMoveRight={() => moveWidget(widget.id, 1)}
              onResize={(size: WidgetSize) => resizeWidget(widget.id, size)}
              onHide={() => toggleWidgetVisibility(widget.id)}
              className={widgetSpanClass(widget.size, columns)}
            >
              {locked ? <LockedWidgetBody /> : <WidgetBody type={widget.type} />}
            </WidgetCard>
          )
        })}
      </section>
    </>
  )
}
