'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  TrendingUp,
  MessageSquare,
  FileText,
  Globe,
  Zap,
  RefreshCw,
  Eye,
  Code2,
  BarChart3,
  Brain,
  Clock,
  LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { LOGO } from '@/lib/constants/config';


interface DashboardStats {
  leads: {
    total: number;
    new: number;
    qualified: number;
    won: number;
    hotLeads: number;
    warmLeads: number;
    coldLeads: number;
    avgScore: number;
    byStatus: Record<string, number>;
    byService: Record<string, number>;
    topCountries: [string, number][];
  };
  analytics: {
    pageViews: number;
    chatOpens: number;
    fileUploads: number;
    contactForms: number;
    period: number;
  };
}

const serviceColors: Record<string, string> = {
  software: '#0066FF',
  data: '#00C896',
  ai: '#9D4EDD',
  multiple: '#F59E0B',
  unknown: '#6B7280',
};

const serviceIcons: Record<string, LucideIcon> = {
  software: Code2,
  data: BarChart3,
  ai: Brain,
  multiple: Zap,
  unknown: Globe,
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [leadsRes, analyticsRes] = await Promise.all([
        fetch('/api/admin/stats/leads'),
        fetch('/api/admin/stats/analytics'),
      ]);

      const leadsData = await leadsRes.json();
      const analyticsData = await analyticsRes.json();

      setStats({
        leads: leadsData.stats,
        analytics: analyticsData.stats,
      });
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchStats, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Logo with round white 2px solid border */}
              <div
                className="rounded-full shrink-0 overflow-hidden"
                style={{ border: '2px solid white', lineHeight: 0 }}
              >
                <Image
                  src={LOGO.roundw}
                  alt={LOGO.title}
                  width={44}
                  height={44}
                  className="rounded-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-white font-bold text-lg">
                  Admin Dashboard
                </h1>
                <p className="text-gray-400 text-xs">
                  Vix Technologies Platform
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <p className="text-gray-500 text-xs flex items-center gap-1">
                <Clock size={12} />
                Updated {lastUpdated.toLocaleTimeString()}
              </p>
              <button
                onClick={fetchStats}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm"
              >
                <RefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
              <Link
                href="/admin/leads"
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-600 transition-colors"
              >
                View Leads
              </Link>
              <Link
                href="/"
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 text-sm hover:bg-gray-700 transition-colors flex items-center gap-2"
              >
                <Eye size={14} />
                View Site
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading && !stats ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-4">
              <RefreshCw
                size={32}
                className="text-primary animate-spin"
              />
              <p className="text-gray-400">Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                {
                  label: 'Total Leads',
                  value: stats?.leads?.total || 0,
                  icon: Users,
                  color: '#0066FF',
                  change: '+12%',
                },
                {
                  label: 'Hot Leads',
                  value: stats?.leads?.hotLeads || 0,
                  icon: Zap,
                  color: '#EF4444',
                  change: 'Score 80+',
                },
                {
                  label: 'Chat Opens',
                  value: stats?.analytics?.chatOpens || 0,
                  icon: MessageSquare,
                  color: '#9D4EDD',
                  change: 'Last 30 days',
                },
                {
                  label: 'Page Views',
                  value: stats?.analytics?.pageViews || 0,
                  icon: TrendingUp,
                  color: '#00C896',
                  change: 'Last 30 days',
                },
              ].map((kpi, index) => {
                const Icon = kpi.icon;
                return (
                  <motion.div
                    key={kpi.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="p-6 rounded-2xl bg-gray-900 border border-gray-800"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: `${kpi.color}20`,
                        }}
                      >
                        <Icon
                          size={20}
                          style={{ color: kpi.color }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {kpi.change}
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                      {kpi.value.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-400">
                      {kpi.label}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Lead Status Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="lg:col-span-1 p-6 rounded-2xl bg-gray-900 border border-gray-800"
              >
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Users size={16} className="text-primary" />
                  Lead Pipeline
                </h3>
                <div className="space-y-3">
                  {[
                    { status: 'new', label: 'New', color: '#6B7280' },
                    { status: 'contacted', label: 'Contacted', color: '#3B82F6' },
                    { status: 'qualified', label: 'Qualified', color: '#8B5CF6' },
                    { status: 'proposal', label: 'Proposal', color: '#F59E0B' },
                    { status: 'won', label: 'Won', color: '#10B981' },
                    { status: 'lost', label: 'Lost', color: '#EF4444' },
                  ].map((item) => {
                    const count =
                      stats?.leads?.byStatus?.[item.status] || 0;
                    const total = stats?.leads?.total || 1;
                    const pct = Math.round((count / total) * 100);

                    return (
                      <div key={item.status}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-gray-400">
                            {item.label}
                          </span>
                          <span className="text-sm text-white font-medium">
                            {count}
                          </span>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Services Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="p-6 rounded-2xl bg-gray-900 border border-gray-800"
              >
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 size={16} className="text-primary" />
                  By Service
                </h3>
                <div className="space-y-4">
                  {Object.entries(
                    stats?.leads?.byService || {}
                  ).map(([service, count]) => {
                    const Icon = serviceIcons[service] || Globe;
                    const color = serviceColors[service] || '#6B7280';
                    const total = stats?.leads?.total || 1;
                    const pct = Math.round(
                      ((count as number) / total) * 100
                    );

                    return (
                      <div key={service}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <Icon size={14} style={{ color }} />
                            <span className="text-sm text-gray-400 capitalize">
                              {service}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                              {pct}%
                            </span>
                            <span className="text-sm text-white font-medium">
                              {count as number}
                            </span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Top Countries */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-6 rounded-2xl bg-gray-900 border border-gray-800"
              >
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Globe size={16} className="text-primary" />
                  Top Countries
                </h3>
                <div className="space-y-3">
                  {(stats?.leads?.topCountries || []).map(
                    ([code, count], i) => (
                      <div
                        key={code}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-500 w-4">
                            {i + 1}
                          </span>
                          <span className="text-sm font-semibold text-gray-300">
                            {code}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{
                                width: `${Math.round(
                                  ((count as number) /
                                    (stats?.leads?.total || 1)) *
                                  100
                                )}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm text-white font-medium w-6 text-right">
                            {count as number}
                          </span>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </motion.div>
            </div>

            {/* Lead Score Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="p-6 rounded-2xl bg-gray-900 border border-gray-800 mb-8"
            >
              <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
                <Zap size={16} className="text-primary" />
                Lead Quality Distribution
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    label: '🔥 Hot Leads',
                    count: stats?.leads?.hotLeads || 0,
                    desc: 'Score 80–100',
                    color: '#EF4444',
                    action: 'Contact immediately',
                  },
                  {
                    label: '🌡️ Warm Leads',
                    count: stats?.leads?.warmLeads || 0,
                    desc: 'Score 50–79',
                    color: '#F59E0B',
                    action: 'Follow up within 24h',
                  },
                  {
                    label: '❄️ Cold Leads',
                    count: stats?.leads?.coldLeads || 0,
                    desc: 'Score 0–49',
                    color: '#3B82F6',
                    action: 'Add to nurture campaign',
                  },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    className="p-4 rounded-xl bg-gray-800 border border-gray-700"
                  >
                    <div className="text-2xl font-bold text-white mb-1">
                      {tier.count}
                    </div>
                    <div className="text-sm font-medium text-gray-300 mb-1">
                      {tier.label}
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      {tier.desc}
                    </div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: tier.color }}
                    >
                      → {tier.action}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-800">
                <p className="text-sm text-gray-400">
                  Average Lead Score:{' '}
                  <span className="text-white font-semibold">
                    {stats?.leads?.avgScore || 0}/100
                  </span>
                </p>
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {[
                {
                  label: 'All Leads',
                  href: '/admin/leads',
                  icon: Users,
                  color: '#0066FF',
                },
                {
                  label: 'New Leads',
                  href: '/admin/leads?status=new',
                  icon: Zap,
                  color: '#10B981',
                },
                {
                  label: 'File Uploads',
                  href: '/admin/files',
                  icon: FileText,
                  color: '#9D4EDD',
                },
                {
                  label: 'View Website',
                  href: '/',
                  icon: Eye,
                  color: '#F59E0B',
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="p-4 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-600 transition-colors flex items-center gap-3 group"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: `${action.color}20`,
                      }}
                    >
                      <Icon
                        size={16}
                        style={{ color: action.color }}
                      />
                    </div>
                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                      {action.label}
                    </span>
                  </Link>
                );
              })}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}