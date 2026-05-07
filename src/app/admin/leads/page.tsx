'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  ArrowLeft,
  User,
  Mail,
  Phone,
  Globe,
  Clock,
  Zap,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Lead } from '@/lib/api/supabase';

const statusColors: Record<string, string> = {
  new: '#6B7280',
  contacted: '#3B82F6',
  qualified: '#8B5CF6',
  proposal: '#F59E0B',
  negotiating: '#F97316',
  won: '#10B981',
  lost: '#EF4444',
};

const priorityColors: Record<string, string> = {
  low: '#6B7280',
  medium: '#3B82F6',
  high: '#F59E0B',
  urgent: '#EF4444',
};

const serviceLabels: Record<string, string> = {
  software: '💻 Software',
  data: '📊 Data',
  ai: '🤖 AI/ML',
  multiple: '⚡ Multiple',
  unknown: '❓ Unknown',
};

export default function LeadsPage() {
  const searchParams = useSearchParams();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get('status') || ''
  );
  const [serviceFilter, setServiceFilter] = useState('');
  const [page, setPage] = useState(0);
  const limit = 20;

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (serviceFilter) params.set('service', serviceFilter);
      params.set('limit', limit.toString());
      params.set('offset', (page * limit).toString());

      const res = await fetch(`/api/admin/leads?${params}`);
      const data = await res.json();

      setLeads(data.leads || []);
      setTotal(data.count || 0);
    } catch (error) {
      console.error('Fetch leads error:', error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, serviceFilter, page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filteredLeads = search
    ? leads.filter(
        (l) =>
          l.name.toLowerCase().includes(search.toLowerCase()) ||
          l.email.toLowerCase().includes(search.toLowerCase()) ||
          l.company?.toLowerCase().includes(search.toLowerCase())
      )
    : leads;

  const updateLeadStatus = async (
    leadId: string,
    status: string
  ) => {
    try {
      await fetch(`/api/admin/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchLeads();
    } catch (error) {
      console.error('Update status error:', error);
    }
  };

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
                  Leads
                </h1>
                <p className="text-gray-400 text-xs">
                  {total} total leads
                </p>
              </div>
            </div>

            <button
              onClick={fetchLeads}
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

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="text"
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary"
            >
              <option value="">All Status</option>
              {[
                'new',
                'contacted',
                'qualified',
                'proposal',
                'won',
                'lost',
              ].map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </select>

            {/* Service Filter */}
            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setPage(0);
              }}
              className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary"
            >
              <option value="">All Services</option>
              {['software', 'data', 'ai', 'multiple'].map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <RefreshCw
              size={24}
              className="text-primary animate-spin"
            />
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="text-center py-16">
            <User
              size={48}
              className="text-gray-700 mx-auto mb-4"
            />
            <p className="text-gray-400">No leads found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLeads.map((lead, index) => (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="p-5 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Lead Info */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Score Badge */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
                      style={{
                        backgroundColor:
                          lead.lead_score >= 80
                            ? '#EF444420'
                            : lead.lead_score >= 50
                            ? '#F59E0B20'
                            : '#3B82F620',
                        color:
                          lead.lead_score >= 80
                            ? '#EF4444'
                            : lead.lead_score >= 50
                            ? '#F59E0B'
                            : '#3B82F6',
                      }}
                    >
                      {lead.lead_score}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="text-white font-semibold">
                          {lead.name}
                        </span>
                        {lead.company && (
                          <span className="text-gray-400 text-sm">
                            @ {lead.company}
                          </span>
                        )}
                        <span className="text-xs text-gray-500">
                          {serviceLabels[
                            lead.service_interest || 'unknown'
                          ]}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-2">
                        <span className="flex items-center gap-1">
                          <Mail size={12} />
                          {lead.email}
                        </span>
                        {lead.phone && (
                          <span className="flex items-center gap-1">
                            <Phone size={12} />
                            {lead.phone}
                          </span>
                        )}
                        {lead.country && (
                          <span className="flex items-center gap-1">
                            <Globe size={12} />
                            {lead.country}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(
                            lead.created_at
                          ).toLocaleDateString()}
                        </span>
                      </div>

                      {lead.project_description && (
                        <p className="text-gray-500 text-xs line-clamp-1">
                          {lead.project_description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {/* Priority */}
                    <span
                      className="text-xs font-semibold px-2 py-1 rounded-full"
                      style={{
                        backgroundColor: `${priorityColors[lead.priority] || '#6B7280'}20`,
                        color:
                          priorityColors[lead.priority] || '#6B7280',
                      }}
                    >
                      {lead.priority}
                    </span>

                    {/* Status dropdown */}
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateLeadStatus(lead.id, e.target.value)
                      }
                      className="text-xs px-2 py-1 rounded-lg border focus:outline-none cursor-pointer"
                      style={{
                        backgroundColor: `${statusColors[lead.status] || '#6B7280'}20`,
                        borderColor: `${statusColors[lead.status] || '#6B7280'}40`,
                        color: statusColors[lead.status] || '#6B7280',
                      }}
                    >
                      {[
                        'new',
                        'contacted',
                        'qualified',
                        'proposal',
                        'negotiating',
                        'won',
                        'lost',
                      ].map((s) => (
                        <option
                          key={s}
                          value={s}
                          className="bg-gray-800 text-white"
                        >
                          {s}
                        </option>
                      ))}
                    </select>

                    {/* View detail */}
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="p-2 text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {total > limit && (
          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-gray-500">
              Showing {page * limit + 1}–
              {Math.min((page + 1) * limit, total)} of {total}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 disabled:opacity-40 hover:bg-gray-700 text-sm transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={(page + 1) * limit >= total}
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 disabled:opacity-40 hover:bg-gray-700 text-sm transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}