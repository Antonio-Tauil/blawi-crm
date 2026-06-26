'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { Props as LegendContentProps, LegendPayload } from 'recharts/types/component/DefaultLegendContent'
import { formatCurrency } from '@/lib/utils'
import type { DealStage, ContactStatus } from '@/types'

// ─── Shared token ────────────────────────────────────────────────────────────

const FONT_STYLE = { fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)', fontSize: 12 }

// ─── DealsChart ──────────────────────────────────────────────────────────────

export interface DealChartDatum {
  stage: DealStage
  count: number
  value: number
}

const STAGE_COLORS: Record<DealStage, string> = {
  LEAD:        '#EAB308', // yellow-500
  QUALIFIED:   '#3B82F6', // blue-500
  PROPOSAL:    '#A855F7', // purple-500
  NEGOTIATION: '#F97316', // orange-500
  WON:         '#22C55E', // green-500
  LOST:        '#EF4444', // red-500
}

const STAGE_LABEL: Record<DealStage, string> = {
  LEAD:        'Lead',
  QUALIFIED:   'Qualified',
  PROPOSAL:    'Proposal',
  NEGOTIATION: 'Negotiate',
  WON:         'Won',
  LOST:        'Lost',
}

interface DealsTooltipProps {
  active?: boolean
  payload?: Array<{ payload: DealChartDatum }>
}

function DealsTooltip({ active, payload }: DealsTooltipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2.5 text-left">
      <p className="text-xs font-semibold text-gray-700 mb-1">{STAGE_LABEL[d.stage]}</p>
      <p className="text-xs text-gray-500">{d.count} deal{d.count !== 1 ? 's' : ''}</p>
      <p className="text-xs text-gray-500">{formatCurrency(d.value)} total</p>
    </div>
  )
}

interface DealsChartProps {
  data: DealChartDatum[]
}

export function DealsChart({ data }: DealsChartProps) {
  const chartData = data.map(d => ({
    ...d,
    name: STAGE_LABEL[d.stage],
    fill: STAGE_COLORS[d.stage],
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 4, right: 8, bottom: 4, left: 0 }}
        barCategoryGap="28%"
      >
        <XAxis
          dataKey="name"
          tick={{ ...FONT_STYLE, fill: '#6B7280' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ ...FONT_STYLE, fill: '#9CA3AF' }}
          axisLine={false}
          tickLine={false}
          width={28}
        />
        <Tooltip
          content={<DealsTooltip />}
          cursor={{ fill: '#F3F4F6' }}
        />
        <Bar
          dataKey="count"
          radius={[5, 5, 0, 0]}
          maxBarSize={48}
        >
          {chartData.map((entry, index) => (
            <Cell key={`bar-${index}`} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── ContactsChart ────────────────────────────────────────────────────────────

export interface ContactChartDatum {
  status: ContactStatus
  count: number
}

const CONTACT_COLORS: Record<ContactStatus, string> = {
  LEAD:     '#EAB308', // yellow-500
  ACTIVE:   '#22C55E', // green-500
  INACTIVE: '#9CA3AF', // gray-400
  CUSTOMER: '#3B82F6', // blue-500
}

const CONTACT_LABEL: Record<ContactStatus, string> = {
  LEAD:     'Lead',
  ACTIVE:   'Active',
  INACTIVE: 'Inactive',
  CUSTOMER: 'Customer',
}

interface ContactsTooltipProps {
  active?: boolean
  payload?: Array<{ name: string; value: number; payload: ContactChartDatum }>
}

function ContactsTooltip({ active, payload }: ContactsTooltipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2.5 text-left">
      <p className="text-xs font-semibold text-gray-700 mb-0.5">{CONTACT_LABEL[d.status]}</p>
      <p className="text-xs text-gray-500">{d.count} contact{d.count !== 1 ? 's' : ''}</p>
    </div>
  )
}

function renderCustomLegend(props: LegendContentProps) {
  const items = props.payload ?? []
  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-1">
      {items.map((entry, i) => (
        <div key={i} className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: entry.color ?? undefined }} />
          <span style={{ ...FONT_STYLE, color: '#6B7280' }}>{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

interface ContactsChartProps {
  data: ContactChartDatum[]
}

export function ContactsChart({ data }: ContactsChartProps) {
  const chartData = data
    .filter(d => d.count > 0)
    .map(d => ({
      ...d,
      name:  CONTACT_LABEL[d.status],
      color: CONTACT_COLORS[d.status],
    }))

  const total = chartData.reduce((sum, d) => sum + d.count, 0)

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="46%"
            innerRadius={68}
            outerRadius={100}
            paddingAngle={3}
            dataKey="count"
            strokeWidth={0}
          >
            {chartData.map((entry, index) => (
              <Cell key={`slice-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<ContactsTooltip />} />
          <Legend content={renderCustomLegend} />
        </PieChart>
      </ResponsiveContainer>

      {/* Donut center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
           style={{ paddingBottom: '32px' }}>
        <span className="text-2xl font-semibold text-gray-900 leading-none">{total}</span>
        <span className="text-xs text-gray-400 mt-1">total</span>
      </div>
    </div>
  )
}
