'use client'

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

const GRID_STROKE = 'var(--outline-subtle)'
const TICK = {
  fill: 'var(--on-surface-tertiary)',
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
}

export function RevenueSparkChart({ data }: { data: { label: string; revenue: number }[] }) {
  return (
    <ChartContainer
      config={{ revenue: { label: 'Revenue', color: 'var(--chart-1)' } }}
      className="aspect-auto h-[132px] w-full"
    >
      <AreaChart data={data} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
        <defs>
          <linearGradient id="novrah-revenue-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.4} />
            <stop offset="55%" stopColor="var(--color-revenue)" stopOpacity={0.12} />
            <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 6" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} tick={TICK} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="var(--color-revenue)"
          strokeWidth={2.5}
          fill="url(#novrah-revenue-fill)"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0, fill: 'var(--color-revenue)' }}
        />
      </AreaChart>
    </ChartContainer>
  )
}

export function BookingsSparkChart({ data }: { data: { label: string; bookings: number }[] }) {
  return (
    <ChartContainer
      config={{ bookings: { label: 'Bookings', color: 'var(--chart-2)' } }}
      className="aspect-auto h-[132px] w-full"
    >
      <BarChart data={data} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
        <defs>
          <linearGradient id="novrah-bookings-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-bookings)" stopOpacity={0.95} />
            <stop offset="100%" stopColor="var(--color-bookings)" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 6" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} tick={TICK} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
        <Bar dataKey="bookings" fill="url(#novrah-bookings-fill)" radius={[7, 7, 3, 3]} barSize={16} />
      </BarChart>
    </ChartContainer>
  )
}

export function RevenueTrendChart({ data }: { data: { label: string; revenue: number }[] }) {
  return (
    <ChartContainer
      config={{ revenue: { label: 'Revenue', color: 'var(--chart-1)' } }}
      className="aspect-auto h-[280px] w-full"
    >
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
        <defs>
          <linearGradient id="novrah-analytics-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.38} />
            <stop offset="55%" stopColor="var(--color-revenue)" stopOpacity={0.1} />
            <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 6" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} tick={TICK} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="var(--color-revenue)"
          strokeWidth={2.5}
          fill="url(#novrah-analytics-fill)"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0, fill: 'var(--color-revenue)' }}
        />
      </AreaChart>
    </ChartContainer>
  )
}

export function ServiceBarChart({ data }: { data: { name: string; revenue: number }[] }) {
  return (
    <ChartContainer
      config={{ revenue: { label: 'Revenue', color: 'var(--chart-2)' } }}
      className="aspect-auto h-[300px] w-full"
    >
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="novrah-service-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
            <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0.95} />
          </linearGradient>
        </defs>
        <CartesianGrid horizontal={false} stroke={GRID_STROKE} strokeDasharray="3 6" />
        <XAxis type="number" dataKey="revenue" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={136}
          tickLine={false}
          axisLine={false}
          tick={{ fill: 'var(--on-surface-secondary)', fontSize: 12, fontFamily: 'var(--font-sans)' }}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
        <Bar dataKey="revenue" fill="url(#novrah-service-fill)" radius={[4, 8, 8, 4]} barSize={16} />
      </BarChart>
    </ChartContainer>
  )
}
