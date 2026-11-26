import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../services/rpgServices';
import { AdminUserListItem } from '../types';
import {
  ShieldCheck,
  Users,
  Flame,
  Activity,
  Calendar,
  ScrollText,
  CheckCircle2,
  Search,
  LogOut,
  RefreshCw,
  ExternalLink,
  UserCheck,
  UserX,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Shield,
  Clock,
  Award,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Search, filter, pagination state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Confirmation modal state for user status toggle
  const [targetUser, setTargetUser] = useState<AdminUserListItem | null>(null);
  const [actionType, setActionType] = useState<'activate' | 'deactivate'>('deactivate');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Fetch real-time dashboard analytics
  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
    isRefetching: statsRefetching,
  } = useQuery({
    queryKey: ['admin_stats'],
    queryFn: () => adminApi.getStats(),
  });

  // Fetch paginated, filtered user list
  const {
    data: usersData,
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['admin_users', { search, statusFilter, page, pageSize }],
    queryFn: () =>
      adminApi.getUsers({
        search: search.trim() || undefined,
        status: statusFilter,
        page,
        page_size: pageSize,
      }),
  });

  // Toggle user status mutation
  const statusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: number; isActive: boolean }) =>
      adminApi.updateUserStatus(userId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin_users'] });
      queryClient.invalidateQueries({ queryKey: ['admin_stats'] });
      setConfirmModalOpen(false);
      setTargetUser(null);
      setActionError(null);
    },
    onError: (err: any) => {
      setActionError(err.message || 'Failed to update user status.');
    },
  });

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleOpenConfirm = (target: AdminUserListItem) => {
    setActionError(null);
    setTargetUser(target);
    setActionType(target.is_active ? 'deactivate' : 'activate');
    setConfirmModalOpen(true);
  };

  const handleConfirmAction = () => {
    if (!targetUser) return;
    statusMutation.mutate({
      userId: targetUser.id,
      isActive: actionType === 'activate',
    });
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#0a0d16]/95 backdrop-blur-md border-b border-red-950/40 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.3)] border border-amber-500/40">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-rpg font-bold tracking-wider text-xl text-amber-400">REALM OVERSEER</h1>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-950/80 text-red-300 border border-red-500/40 font-mono font-bold uppercase tracking-widest">
                ADMIN CONSOLE
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Cryptographically Authoritative System Administration</p>
          </div>
        </div>

        {/* Admin Navigation & User Info */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-slate-200">{user?.username}</span>
            <span className="text-[10px] text-amber-400 font-mono font-bold">({user?.email})</span>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            title="Open the player RPG experience"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Player Realm</span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/80 text-red-300 hover:text-white border border-red-500/40 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Admin Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-8">
        {/* Section 1: Overview KPIs Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-rpg text-2xl font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-6 h-6 text-amber-400" />
              Realm Real-Time Analytics
            </h2>
            <p className="text-xs text-slate-400">
              Live metrics calculated directly from relational database records.
            </p>
          </div>

          <button
            onClick={() => {
              refetchStats();
              refetchUsers();
            }}
            disabled={statsRefetching}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-amber-400 text-xs font-semibold transition-all self-start sm:self-auto cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${statsRefetching ? 'animate-spin text-amber-400' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>

        {/* 6 Real Database Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Total Registered Users */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101422] to-[#0a0d16] border border-blue-500/30 shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Users</span>
              <div className="p-2 rounded-lg bg-blue-950/40 text-blue-400 border border-blue-500/20">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black font-mono text-slate-100">
              {statsLoading ? '...' : (stats?.total_registered_users ?? 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-500">Registered Adventurers</p>
          </div>

          {/* Daily Active Users (DAU) */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101422] to-[#0a0d16] border border-emerald-500/30 shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">DAU (24h)</span>
              <div className="p-2 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-500/20">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black font-mono text-emerald-400">
              {statsLoading ? '...' : (stats?.daily_active_users ?? 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-500">Active Past 24h</p>
          </div>

          {/* Weekly Active Users (WAU) */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101422] to-[#0a0d16] border border-purple-500/30 shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">WAU (7d)</span>
              <div className="p-2 rounded-lg bg-purple-950/40 text-purple-400 border border-purple-500/20">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black font-mono text-purple-300">
              {statsLoading ? '...' : (stats?.weekly_active_users ?? 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-500">Active Past 7 Days</p>
          </div>

          {/* Monthly Active Users (MAU) */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101422] to-[#0a0d16] border border-indigo-500/30 shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">MAU (30d)</span>
              <div className="p-2 rounded-lg bg-indigo-950/40 text-indigo-400 border border-indigo-500/20">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black font-mono text-indigo-300">
              {statsLoading ? '...' : (stats?.monthly_active_users ?? 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-500">Active Past 30 Days</p>
          </div>

          {/* Total Quests Created */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101422] to-[#0a0d16] border border-amber-500/30 shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Quests Created</span>
              <div className="p-2 rounded-lg bg-amber-950/40 text-amber-400 border border-amber-500/20 shadow-glow-gold">
                <ScrollText className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black font-mono text-amber-400">
              {statsLoading ? '...' : (stats?.total_quests_created ?? 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-500">Forged in Realm</p>
          </div>

          {/* Total Quests Completed */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101422] to-[#0a0d16] border border-emerald-500/30 shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Conquered</span>
              <div className="p-2 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black font-mono text-emerald-300">
              {statsLoading ? '...' : (stats?.total_quests_completed ?? 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-500">Completed Victories</p>
          </div>
        </div>

        {/* Section 2: User Management Table */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-rpg text-xl font-bold text-slate-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                Adventurer Directory & Access Management
              </h3>
              <p className="text-xs text-slate-400">
                Manage account authorization, view activity timestamps, and monitor user achievements.
              </p>
            </div>

            {/* Search & Status Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Search users by username or email"
                  placeholder="Search username or email..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 text-slate-100"
                />
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {(['all', 'active', 'inactive'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                      statusFilter === st
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'all' ? 'All Users' : st === 'active' ? 'Active' : 'Deactivated'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="rounded-2xl bg-[#0b0e17]/90 border border-slate-800 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Hero / Username</th>
                    <th className="py-3 px-4">Email Address</th>
                    <th className="py-3 px-4">Initiation Date</th>
                    <th className="py-3 px-4">Last Active</th>
                    <th className="py-3 px-4 text-center">Completed Quests</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {usersLoading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs text-slate-500 animate-pulse">
                        Scanning realm adventurer registry...
                      </td>
                    </tr>
                  ) : usersData && usersData.items.length > 0 ? (
                    usersData.items.map((u) => {
                      const isCurrentAdmin = u.id === user?.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-900/40 transition-colors">
                          {/* Username & Role badge */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-100 font-mono text-sm">{u.username}</span>
                              {u.role === 'admin' ? (
                                <span className="px-2 py-0.5 rounded bg-red-950/80 text-red-300 border border-red-500/40 font-mono text-[9px] font-bold">
                                  ADMIN
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[9px]">
                                  HERO
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Email */}
                          <td className="py-3 px-4 text-slate-300 font-mono">{u.email}</td>

                          {/* Registration Date */}
                          <td className="py-3 px-4 text-slate-400">
                            {new Date(u.created_at).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>

                          {/* Last Active Date */}
                          <td className="py-3 px-4">
                            {u.last_active_at ? (
                              <span className="flex items-center gap-1 text-slate-300">
                                <Clock className="w-3 h-3 text-slate-500" />
                                {new Date(u.last_active_at).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            ) : (
                              <span className="text-slate-600 italic">Never</span>
                            )}
                          </td>

                          {/* Completed Quests Count */}
                          <td className="py-3 px-4 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-950/40 text-purple-300 border border-purple-500/30 font-mono font-bold text-xs">
                              <Award className="w-3 h-3 text-purple-400" />
                              {u.completed_quests_count}
                            </span>
                          </td>

                          {/* Status Badge */}
                          <td className="py-3 px-4">
                            {u.is_active ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/50 text-emerald-300 border border-emerald-500/40 font-semibold text-[10px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950/50 text-rose-300 border border-rose-500/40 font-semibold text-[10px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                                Deactivated
                              </span>
                            )}
                          </td>

                          {/* Action Button */}
                          <td className="py-3 px-4 text-right">
                            {isCurrentAdmin ? (
                              <span
                                className="text-[11px] text-slate-500 italic px-2 py-1 rounded bg-slate-900 border border-slate-800"
                                title="Active session administrator safeguard prevents self-deactivation"
                              >
                                Current Admin
                              </span>
                            ) : u.is_active ? (
                              <button
                                onClick={() => handleOpenConfirm(u)}
                                aria-label={`Deactivate user ${u.username}`}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-950/30 hover:bg-rose-900/50 text-rose-300 hover:text-white border border-rose-500/40 transition-colors cursor-pointer text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                <span>Deactivate</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleOpenConfirm(u)}
                                aria-label={`Activate user ${u.username}`}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-950/30 hover:bg-emerald-900/50 text-emerald-300 hover:text-white border border-emerald-500/40 transition-colors cursor-pointer text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Activate</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs text-slate-500">
                        No adventurer records found matching query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {usersData && usersData.total > 0 && (
              <div className="p-4 bg-slate-900/60 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                <div>
                  Showing{' '}
                  <span className="font-bold text-slate-200">
                    {(page - 1) * pageSize + 1}
                  </span>{' '}
                  to{' '}
                  <span className="font-bold text-slate-200">
                    {Math.min(page * pageSize, usersData.total)}
                  </span>{' '}
                  of <span className="font-bold text-slate-200">{usersData.total}</span> users
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    aria-label="Previous Page"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="px-3 py-1 rounded-lg bg-slate-950 font-mono text-slate-200 border border-slate-800">
                    Page {page} of {usersData.total_pages}
                  </span>

                  <button
                    onClick={() => setPage((p) => Math.min(usersData.total_pages, p + 1))}
                    disabled={page >= usersData.total_pages}
                    aria-label="Next Page"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Confirmation Modal for Account Activation / Deactivation */}
      {confirmModalOpen && targetUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <div className="relative w-full max-w-md rounded-2xl bg-[#0f1422] border border-slate-700/80 shadow-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  actionType === 'deactivate'
                    ? 'bg-rose-950/60 text-rose-400 border border-rose-500/40'
                    : 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/40'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 id="confirm-modal-title" className="font-rpg font-bold text-lg text-slate-100">
                  {actionType === 'deactivate' ? 'Confirm Deactivation' : 'Confirm Activation'}
                </h3>
                <p className="text-xs text-slate-400">Account status modification safeguard.</p>
              </div>
            </div>

            {actionError && (
              <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs">
                {actionError}
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1.5 font-mono">
              <p>
                <span className="text-slate-500 uppercase text-[10px]">Adventurer:</span>{' '}
                <span className="text-amber-400 font-bold">{targetUser.username}</span>
              </p>
              <p>
                <span className="text-slate-500 uppercase text-[10px]">Email:</span>{' '}
                <span className="text-slate-300">{targetUser.email}</span>
              </p>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {actionType === 'deactivate'
                ? 'Deactivating this user will immediately block all subsequent logins and API requests. The user will be informed that their account has been deactivated.'
                : 'Reactivating this user will immediately restore login privileges and access to their saved character progression.'}
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setConfirmModalOpen(false);
                  setTargetUser(null);
                  setActionError(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={statusMutation.isPending}
                className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md ${
                  actionType === 'deactivate'
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                } disabled:opacity-50`}
              >
                {statusMutation.isPending
                  ? 'Executing...'
                  : actionType === 'deactivate'
                  ? 'Deactivate User'
                  : 'Reactivate User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
