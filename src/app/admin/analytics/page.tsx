'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
// import type { TooltipProps } from 'recharts';
// import type {
//   ValueType,
//   NameType,
// } from 'recharts/types/component/DefaultTooltipContent';
import {
  TrendingUp,
  Users,
  MessageSquare,
  DollarSign,
  Globe,
  ArrowLeft,
  RefreshCw,
  BarChart3,
  Zap,
  Calendar,
  Code2,
  Brain,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { format, subDays } from 'date-fns';

// ─── Types ────────────────────────────────────────────────────
interface AnalyticsData {
  events: {
    pageViews: number;
    chatOpens: number;
    fileUploads: number;
    contactForms: number;
    byCountry: [string, number][];
  };
  leadsOverTime: {
    date: string;
    total: number;
    software: number;
    data: number;
    ai: number;
  }[];
  conversations: {
    totalConversations: number;
    avgMessages: number;
    byProvider: Record<string, number>;
    byLanguage: [string, number][];
  };
  revenue: {
    pipelineValue: number;
    weightedValue: number;
    leadCount: number;
  };
  leadStats: {
    total: number;
    byStatus: Record<string, number>;
    byService: Record<string, number>;
    avgScore: number;
    hotLeads: number;
    warmLeads: number;
    coldLeads: number;
    topCountries: [string, number][];
  };
  period: number;
}

// ─── Chart colors ─────────────────────────────────────────────
const COLORS = {
  primary: '#0066FF',
  software: '#0066FF',
  data: '#00C896',
  ai: '#9D4EDD',
  multiple: '#F59E0B',
  hot: '#EF4444',
  warm: '#F59E0B',
  cold: '#3B82F6',
};

const SERVICE_PIE_COLORS = [
  COLORS.software,
  COLORS.data,
  COLORS.ai,
  COLORS.multiple,
  '#6B7280',
];

const STATUS_COLORS: Record<string, string> = {
  new: '#6B7280',
  contacted: '#3B82F6',
  qualified: '#8B5CF6',
  proposal: '#F59E0B',
  negotiating: '#F97316',
  won: '#10B981',
  lost: '#EF4444',
};

// ─── Custom tooltip ───────────────────────────────────────────
interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    name: string;
    value: string | number;
    color: string;
  }[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-xl">
      <p className="text-gray-400 text-xs mb-2">{label}</p>
      {payload.map((entry, i: number) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-300 capitalize">
            {entry.name}:
          </span>
          <span className="text-white font-semibold">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─── Stat card ────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  color,
  subtitle,
  delay = 0,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  subtitle?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="p-6 rounded-2xl bg-gray-900 border border-gray-800"
    >
      <div className="flex items-center justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
        {subtitle && (
          <span className="text-xs text-gray-500">
            {subtitle}
          </span>
        )}
      </div>
      <div
        className="text-3xl font-bold text-white mb-1"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {typeof value === 'number'
          ? value.toLocaleString()
          : value}
      </div>
      <div className="text-sm text-gray-400">{label}</div>
    </motion.div>
  );
}

// ─── Chart card ───────────────────────────────────────────────
function ChartCard({
  title,
  icon: Icon,
  children,
  delay = 0,
  className = '',
  badge,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  delay?: number;
  className?: string;
  badge?: { label: string; color: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`p-6 rounded-2xl bg-gray-900 border border-gray-800 ${className}`}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Icon size={16} className="text-primary" />
          {title}
        </h3>
        {badge && (
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              backgroundColor: `${badge.color}20`,
              color: badge.color,
              border: `1px solid ${badge.color}30`,
            }}
          >
            {badge.label}
          </span>
        )}
      </div>
      {children}
    </motion.div>
  );
}

// ─── Service score card (uses Code2, Brain, BarChart3) ────────
function ServiceInsightCard({
  service,
  count,
  total,
  avgScore,
}: {
  service: string;
  count: number;
  total: number;
  avgScore: number;
}) {
  const config: Record<string,
    { icon: LucideIcon; color: string; label: string }
  > = {
    software: {
      icon: Code2,
      color: COLORS.software,
      label: 'Software Dev',
    },
    data: {
      icon: BarChart3,
      color: COLORS.data,
      label: 'Data Intelligence',
    },
    ai: {
      icon: Brain,
      color: COLORS.ai,
      label: 'AI & ML',
    },
    multiple: {
      icon: Zap,
      color: COLORS.multiple,
      label: 'Multiple',
    },
  };

  const cfg = config[service] || config['multiple'];
  const Icon = cfg.icon;
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="p-4 rounded-xl bg-gray-800 border border-gray-700 hover:border-gray-600 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${cfg.color}20` }}
          >
            <Icon size={15} style={{ color: cfg.color }} />
          </div>
          <span className="text-sm font-medium text-gray-300">
            {cfg.label}
          </span>
        </div>
        <span
          className="text-lg font-bold"
          style={{ color: cfg.color }}
        >
          {count}
        </span>
      </div>
      {/* Mini progress bar */}
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ backgroundColor: cfg.color }}
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{pct}% of leads</span>
        <span className="text-xs text-gray-500">
          Avg score: {avgScore}
        </span>
      </div>
    </div>
  );
}

// ─── Date range badge (uses Calendar) ────────────────────────
function DateRangeBadge({ period }: { period: number }) {
  const end = new Date();
  const start = subDays(end, period);
  return (
    <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-700">
      <Calendar size={12} className="text-primary" />
      <span>
        {format(start, 'MMM d')} — {format(end, 'MMM d, yyyy')}
      </span>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────
export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/analytics?days=${period}`
      );
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (error) {
      console.error('Analytics fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Format dates for area chart
  const formattedLeadsData =
    data?.leadsOverTime?.map((d) => ({
      ...d,
      label: format(new Date(d.date), 'MMM d'),
    })) || [];

  // Line chart data — cumulative leads over time
  const cumulativeData = formattedLeadsData.reduce(
    (acc, point, i) => {
      const prev = i > 0 ? acc[i - 1].cumulative : 0;
      acc.push({ ...point, cumulative: prev + point.total });
      return acc;
    },
    [] as (typeof formattedLeadsData[0] & { cumulative: number })[]
  );

  // Service pie data
  const servicePieData = data?.leadStats?.byService
    ? Object.entries(data.leadStats.byService).map(
      ([name, value]) => ({ name, value })
    )
    : [];

  // Status bar data
  const statusBarData = data?.leadStats?.byStatus
    ? Object.entries(data.leadStats.byStatus).map(
      ([status, count]) => ({
        status:
          status.charAt(0).toUpperCase() + status.slice(1),
        count,
      })
    )
    : [];

  // Language data
  const languageData =
    data?.conversations?.byLanguage?.map(([lang, count]) => ({
      language:
        lang === 'en'
          ? 'English'
          : lang === 'sw'
            ? 'Swahili'
            : lang === 'fr'
              ? 'French'
              : lang === 'de'
                ? 'German'
                : lang === 'ar'
                  ? 'Arabic'
                  : lang.toUpperCase(),
      count,
    })) || [];

  // Top countries enriched
  const topCountriesData = (
    data?.leadStats?.topCountries || []
  ).map(([code, count]) => ({
    code,
    count,
    pct: Math.round(
      (count / Math.max(data?.leadStats?.total || 1, 1)) * 100
    ),
  }));

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/admin/dashboard"
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <ArrowLeft size={18} />
              </Link>
              <div>
                <h1 className="text-white font-bold text-lg">
                  Analytics
                </h1>
                <p className="text-gray-400 text-xs">
                  Platform performance & insights
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Date range badge uses Calendar */}
              <DateRangeBadge period={period} />

              {/* Period selector */}
              <div className="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
                {[7, 14, 30, 90].map((d) => (
                  <button
                    key={d}
                    onClick={() => setPeriod(d)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${period === d
                        ? 'bg-primary text-white'
                        : 'text-gray-400 hover:text-white'
                      }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>

              <button
                onClick={fetchData}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm transition-colors"
              >
                <RefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-4">
              <RefreshCw
                size={32}
                className="text-primary animate-spin"
              />
              <p className="text-gray-400">
                Loading analytics...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* ── KPI Row ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                label="Total Leads"
                value={data?.leadStats?.total || 0}
                icon={Users}
                color={COLORS.primary}
                subtitle={`Last ${period}d`}
                delay={0}
              />
              <StatCard
                label="Pipeline Value"
                value={`$${(
                  (data?.revenue?.pipelineValue || 0) / 1000
                ).toFixed(0)}K`}
                icon={DollarSign}
                color="#10B981"
                subtitle="Est. USD"
                delay={0.05}
              />
              <StatCard
                label="Conversations"
                value={
                  data?.conversations?.totalConversations || 0
                }
                icon={MessageSquare}
                color={COLORS.ai}
                subtitle={`Avg ${data?.conversations?.avgMessages || 0} msgs`}
                delay={0.1}
              />
              <StatCard
                label="Avg Lead Score"
                value={`${data?.leadStats?.avgScore || 0}/100`}
                icon={Zap}
                color={COLORS.multiple}
                subtitle="Quality metric"
                delay={0.15}
              />
            </div>

            {/* ── Service Insights — uses Code2, Brain, BarChart3 ── */}
            <ChartCard
              title="Service Interest Breakdown"
              icon={BarChart3}
              delay={0.18}
              className="mb-6"
              badge={{ label: 'Live', color: '#10B981' }}
            >
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {['software', 'data', 'ai', 'multiple'].map(
                  (service) => (
                    <ServiceInsightCard
                      key={service}
                      service={service}
                      count={
                        data?.leadStats?.byService?.[service] ||
                        0
                      }
                      total={data?.leadStats?.total || 0}
                      avgScore={data?.leadStats?.avgScore || 0}
                    />
                  )
                )}
              </div>
            </ChartCard>

            {/* ── Leads Over Time (Area) + Cumulative (Line) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Area chart — daily new leads */}
              <ChartCard
                title="Daily Lead Acquisition"
                icon={TrendingUp}
                delay={0.2}
                badge={{
                  label: `${period}d window`,
                  color: COLORS.primary,
                }}
              >
                {formattedLeadsData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={formattedLeadsData}>
                      <defs>
                        <linearGradient
                          id="gradTotal"
                          x1="0" y1="0" x2="0" y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={COLORS.primary}
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor={COLORS.primary}
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="gradAI"
                          x1="0" y1="0" x2="0" y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={COLORS.ai}
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="95%"
                            stopColor={COLORS.ai}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#1f2937"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={{ stroke: '#374151' }}
                        tickLine={false}
                        interval={
                          period <= 14 ? 0 : period <= 30 ? 3 : 6
                        }
                      />
                      <YAxis
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        wrapperStyle={{
                          paddingTop: '12px',
                          fontSize: '11px',
                          color: '#9ca3af',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        name="Total"
                        stroke={COLORS.primary}
                        strokeWidth={2.5}
                        fill="url(#gradTotal)"
                        dot={false}
                        activeDot={{ r: 5, fill: COLORS.primary }}
                      />
                      <Area
                        type="monotone"
                        dataKey="software"
                        name="Software"
                        stroke={COLORS.software}
                        strokeWidth={1.5}
                        fill="none"
                        strokeDasharray="4 4"
                        dot={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="data"
                        name="Data"
                        stroke={COLORS.data}
                        strokeWidth={1.5}
                        fill="none"
                        strokeDasharray="4 4"
                        dot={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="ai"
                        name="AI/ML"
                        stroke={COLORS.ai}
                        strokeWidth={1.5}
                        fill="url(#gradAI)"
                        strokeDasharray="4 4"
                        dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-56 text-gray-500">
                    <p className="text-sm">No data for this period</p>
                  </div>
                )}
              </ChartCard>

              {/* Line chart — cumulative growth (uses LineChart & Line) */}
              <ChartCard
                title="Cumulative Lead Growth"
                icon={TrendingUp}
                delay={0.25}
                badge={{ label: 'Growth', color: '#10B981' }}
              >
                {cumulativeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={cumulativeData}>
                      <defs>
                        <linearGradient
                          id="gradCumulative"
                          x1="0" y1="0" x2="1" y2="0"
                        >
                          <stop
                            offset="0%"
                            stopColor={COLORS.primary}
                          />
                          <stop
                            offset="50%"
                            stopColor={COLORS.ai}
                          />
                          <stop
                            offset="100%"
                            stopColor={COLORS.data}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#1f2937"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={{ stroke: '#374151' }}
                        tickLine={false}
                        interval={
                          period <= 14 ? 0 : period <= 30 ? 3 : 6
                        }
                      />
                      <YAxis
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="cumulative"
                        name="Total Leads"
                        stroke="url(#gradCumulative)"
                        strokeWidth={3}
                        dot={false}
                        activeDot={{
                          r: 6,
                          fill: COLORS.primary,
                          stroke: '#fff',
                          strokeWidth: 2,
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="software"
                        name="Software"
                        stroke={COLORS.software}
                        strokeWidth={1.5}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="ai"
                        name="AI/ML"
                        stroke={COLORS.ai}
                        strokeWidth={1.5}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                      <Legend
                        wrapperStyle={{
                          paddingTop: '12px',
                          fontSize: '11px',
                          color: '#9ca3af',
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-56 text-gray-500">
                    <p className="text-sm">No data for this period</p>
                  </div>
                )}
              </ChartCard>
            </div>

            {/* ── Middle row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Service Breakdown Pie — uses COLORS */}
              <ChartCard
                title="Leads by Service"
                icon={BarChart3}
                delay={0.3}
              >
                {servicePieData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={servicePieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={75}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {servicePieData.map((_, index) => (
                            <Cell
                              key={index}
                              fill={
                                SERVICE_PIE_COLORS[
                                index % SERVICE_PIE_COLORS.length
                                ]
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 mt-2">
                      {servicePieData.map((item, i) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2.5 h-2.5 rounded-full"
                              style={{
                                backgroundColor:
                                  SERVICE_PIE_COLORS[
                                  i % SERVICE_PIE_COLORS.length
                                  ],
                              }}
                            />
                            <span className="text-gray-400 capitalize">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-white font-medium">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
                    No data yet
                  </div>
                )}
              </ChartCard>

              {/* Pipeline Status */}
              <ChartCard
                title="Pipeline Status"
                icon={TrendingUp}
                delay={0.35}
              >
                {statusBarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={statusBarData}
                      layout="vertical"
                      margin={{ left: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#1f2937"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="status"
                        tick={{ fill: '#9ca3af', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={72}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar
                        dataKey="count"
                        name="Leads"
                        radius={[0, 6, 6, 0]}
                      >
                        {statusBarData.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={
                              STATUS_COLORS[
                              entry.status.toLowerCase()
                              ] || '#6b7280'
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
                    No pipeline data yet
                  </div>
                )}
              </ChartCard>

              {/* Revenue Potential */}
              <ChartCard
                title="Revenue Potential"
                icon={DollarSign}
                delay={0.4}
              >
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-gray-800 border border-gray-700">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                      Total Pipeline
                    </p>
                    <p className="text-2xl font-bold text-white">
                      $
                      {(
                        (data?.revenue?.pipelineValue || 0) / 1000
                      ).toFixed(0)}
                      K
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {data?.revenue?.leadCount || 0} active leads
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-gray-800 border border-gray-700">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                      Weighted (Probability)
                    </p>
                    <p className="text-2xl font-bold text-emerald-400">
                      $
                      {(
                        (data?.revenue?.weightedValue || 0) / 1000
                      ).toFixed(0)}
                      K
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Based on stage × score
                    </p>
                  </div>

                  {/* Lead quality — uses COLORS.hot/warm/cold */}
                  <div>
                    <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">
                      Lead Quality
                    </p>
                    {[
                      {
                        label: '🔥 Hot',
                        count: data?.leadStats?.hotLeads || 0,
                        color: COLORS.hot,
                      },
                      {
                        label: '🌡️ Warm',
                        count: data?.leadStats?.warmLeads || 0,
                        color: COLORS.warm,
                      },
                      {
                        label: '❄️ Cold',
                        count: data?.leadStats?.coldLeads || 0,
                        color: COLORS.cold,
                      },
                    ].map((tier) => (
                      <div
                        key={tier.label}
                        className="flex items-center justify-between mb-2"
                      >
                        <span className="text-sm text-gray-400">
                          {tier.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.round(
                                  (tier.count /
                                    Math.max(
                                      data?.leadStats?.total || 1,
                                      1
                                    )) *
                                  100
                                )}%`,
                              }}
                              transition={{
                                duration: 0.8,
                                ease: 'easeOut',
                              }}
                              className="h-full rounded-full"
                              style={{
                                backgroundColor: tier.color,
                              }}
                            />
                          </div>
                          <span
                            className="text-sm font-medium w-4 text-right"
                            style={{ color: tier.color }}
                          >
                            {tier.count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ChartCard>
            </div>

            {/* ── Bottom row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Top Countries — uses topCountries enriched data */}
              <ChartCard
                title="Leads by Country"
                icon={Globe}
                delay={0.45}
                badge={{
                  label: `${topCountriesData.length} countries`,
                  color: COLORS.primary,
                }}
              >
                {topCountriesData.length > 0 ? (
                  <div className="space-y-3">
                    {topCountriesData.map(
                      ({ code, count, pct }, i) => (
                        <div key={code}>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-bold text-gray-600 w-4">
                                {i + 1}
                              </span>
                              <span className="text-sm font-semibold text-gray-300">
                                {code}
                              </span>
                              {i === 0 && (
                                <span
                                  className="text-xs px-1.5 py-0.5 rounded font-medium"
                                  style={{
                                    backgroundColor: `${COLORS.hot}20`,
                                    color: COLORS.hot,
                                  }}
                                >
                                  Top
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">
                                {pct}%
                              </span>
                              <span className="text-sm text-white font-bold w-6 text-right">
                                {count}
                              </span>
                            </div>
                          </div>
                          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{
                                duration: 0.7,
                                delay: i * 0.05,
                                ease: 'easeOut',
                              }}
                              className="h-full rounded-full"
                              style={{
                                background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.ai})`,
                              }}
                            />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
                    No country data yet
                  </div>
                )}
              </ChartCard>

              {/* Language Distribution */}
              <ChartCard
                title="Chat Languages"
                icon={MessageSquare}
                delay={0.5}
              >
                {languageData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={languageData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#1f2937"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="language"
                          tick={{ fill: '#9ca3af', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#6b7280', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar
                          dataKey="count"
                          name="Conversations"
                          radius={[6, 6, 0, 0]}
                        >
                          {languageData.map((_, index) => (
                            <Cell
                              key={index}
                              fill={
                                SERVICE_PIE_COLORS[
                                index % SERVICE_PIE_COLORS.length
                                ]
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 pt-4 border-t border-gray-800">
                      <p className="text-xs text-gray-500">
                        Total conversations:{' '}
                        <span className="text-white font-medium">
                          {data?.conversations
                            ?.totalConversations || 0}
                        </span>{' '}
                        · Avg messages per session:{' '}
                        <span className="text-white font-medium">
                          {data?.conversations?.avgMessages || 0}
                        </span>
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
                    No conversation data yet
                  </div>
                )}
              </ChartCard>
            </div>

            {/* ── Engagement metrics row ── */}
            <ChartCard
              title="Platform Engagement"
              icon={BarChart3}
              delay={0.55}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  {
                    label: 'Page Views',
                    value: data?.events?.pageViews || 0,
                    icon: '👁️',
                    color: COLORS.primary,
                  },
                  {
                    label: 'Chat Opens',
                    value: data?.events?.chatOpens || 0,
                    icon: '💬',
                    color: COLORS.ai,
                  },
                  {
                    label: 'File Uploads',
                    value: data?.events?.fileUploads || 0,
                    icon: '📎',
                    color: COLORS.multiple,
                  },
                  {
                    label: 'Contact Forms',
                    value: data?.events?.contactForms || 0,
                    icon: '📝',
                    color: COLORS.data,
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="text-center p-4 rounded-xl bg-gray-800 border border-gray-700"
                  >
                    <div className="text-2xl mb-2">
                      {metric.icon}
                    </div>
                    <div
                      className="text-2xl font-bold mb-1"
                      style={{ color: metric.color }}
                    >
                      {metric.value.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-800">
                <p className="text-xs text-gray-500">
                  Data from the last{' '}
                  <span className="text-white">{period} days</span>
                  . Events are recorded automatically as users
                  interact with the platform.
                </p>
              </div>
            </ChartCard>
          </>
        )}
      </div>
    </div>
  );
}