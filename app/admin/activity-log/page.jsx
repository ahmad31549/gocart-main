'use client'

import { useEffect, useMemo, useState } from 'react'
import Loading from '@/components/Loading'
import {
    ActivityIcon,
    Clock4Icon,
    FilterIcon,
    RefreshCwIcon,
    SearchIcon,
    ShieldCheckIcon,
    UserCheckIcon
} from 'lucide-react'

const PAGE_SIZE = 15

export default function ActivityLogPage() {
    const [activities, setActivities] = useState([])
    const [adminOptions, setAdminOptions] = useState([])
    const [page, setPage] = useState(1)
    const [pageInfo, setPageInfo] = useState({ totalPages: 1, total: 0, pageSize: PAGE_SIZE })
    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState('')
    const [adminFilter, setAdminFilter] = useState('')
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [warning, setWarning] = useState('')

    const hasFilters = useMemo(() => {
        return Boolean(search?.trim() || roleFilter || adminFilter)
    }, [search, roleFilter, adminFilter])

    const fetchLogs = async ({ pageOverride, showLoader = false } = {}) => {
        const targetPage = pageOverride ?? page
        showLoader ? setLoading(true) : setRefreshing(true)
        setError('')
        setWarning('')

        try {
            const params = new URLSearchParams({
                page: targetPage.toString(),
                limit: PAGE_SIZE.toString()
            })

            if (search.trim()) params.set('search', search.trim())
            if (roleFilter) params.set('role', roleFilter)
            if (adminFilter) params.set('adminId', adminFilter)

            const res = await fetch(`/api/admin/activity?${params.toString()}`)
            if (!res.ok) {
                throw new Error('Unable to load activity log')
            }

            const data = await res.json()
            setActivities(data.activities || [])
            setAdminOptions(data.adminOptions || [])
            setPageInfo({
                totalPages: data.totalPages || 1,
                total: data.total || 0,
                pageSize: data.pageSize || PAGE_SIZE
            })
            setPage(data.page || targetPage)
            if (data.warning) {
                setWarning(data.warning)
            }
        } catch (err) {
            console.error('Activity log fetch failed:', err)
            setError(err.message || 'Failed to load activity log')
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    useEffect(() => {
        fetchLogs({ showLoader: true })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        // Re-fetch when filters change
        fetchLogs({ pageOverride: 1 })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roleFilter, adminFilter])

    const handleSearch = (e) => {
        e.preventDefault()
        setPage(1)
        fetchLogs({ pageOverride: 1, showLoader: true })
    }

    const clearFilters = () => {
        setSearch('')
        setRoleFilter('')
        setAdminFilter('')
        setPage(1)
        fetchLogs({ pageOverride: 1, showLoader: true })
    }

    if (loading) {
        return <Loading />
    }

    return (
        <div className="flex flex-col gap-6 pb-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                        <ActivityIcon className="text-indigo-600" />
                        Activity Log
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Track every change made by admins and super admins.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {hasFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-sm px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                            Clear filters
                        </button>
                    )}
                    <button
                        onClick={() => fetchLogs({ showLoader: false })}
                        className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                        <RefreshCwIcon size={16} className={refreshing ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 lg:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <form onSubmit={handleSearch} className="flex-1 flex items-center gap-3">
                        <div className="flex items-center gap-2 px-3 py-2 w-full lg:w-96 border border-slate-200 rounded-lg bg-slate-50/50 focus-within:border-indigo-300">
                            <SearchIcon size={16} className="text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search actions, admin name, email or target..."
                                className="flex-1 bg-transparent text-sm outline-none text-slate-700"
                            />
                        </div>
                        <button
                            type="submit"
                            className="hidden lg:inline-flex items-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            Search
                        </button>
                    </form>
                    <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
                        <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg bg-white">
                            <FilterIcon size={16} className="text-slate-400" />
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="text-sm text-slate-700 bg-transparent outline-none"
                            >
                                <option value="">All roles</option>
                                <option value="super_admin">Super Admin</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg bg-white">
                            <UserCheckIcon size={16} className="text-slate-400" />
                            <select
                                value={adminFilter}
                                onChange={(e) => setAdminFilter(e.target.value)}
                                className="text-sm text-slate-700 bg-transparent outline-none min-w-[180px]"
                            >
                                <option value="">All admins</option>
                                {adminOptions.map((admin) => (
                                    <option key={admin.id} value={admin.id}>
                                        {admin.name} ({admin.role})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            Search
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                        {error}
                    </div>
                )}
                {warning && !error && (
                    <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        {warning}
                    </div>
                )}

                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-xs">
                            <tr>
                                <th className="px-4 py-3 text-left">Action</th>
                                <th className="px-4 py-3 text-left">Performed By</th>
                                <th className="px-4 py-3 text-left">Target</th>
                                <th className="px-4 py-3 text-left">Details</th>
                                <th className="px-4 py-3 text-left">When</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {activities.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/60">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-slate-800">{item.action}</p>
                                        {item.targetType && (
                                            <p className="text-xs text-slate-500 mt-0.5">{item.targetType}</p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-slate-800">
                                                {item.adminName || item.admin?.name || 'Unknown'}
                                            </span>
                                            <span className="text-xs text-slate-500">{item.adminEmail || item.admin?.email}</span>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 mt-1 px-2 py-1 rounded-full text-[11px] font-semibold border ${
                                            (item.adminRole || item.admin?.role) === 'super_admin'
                                                ? 'text-indigo-700 bg-indigo-50 border-indigo-100'
                                                : 'text-emerald-700 bg-emerald-50 border-emerald-100'
                                        }`}>
                                            <ShieldCheckIcon size={12} />
                                            {item.adminRole || item.admin?.role || 'admin'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-slate-700">
                                            {item.targetId ? `#${item.targetId.slice(-8)}` : '—'}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {item.targetType || 'Not specified'}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {renderDetails(item.details)}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        <div className="flex items-center gap-1 text-xs">
                                            <Clock4Icon size={14} className="text-slate-400" />
                                            {new Date(item.createdAt).toLocaleString()}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {activities.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-4 py-10 text-center text-slate-400">
                                        No activities found for the selected filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pt-2 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                        <ActivityIcon size={16} className="text-slate-400" />
                        <span>
                            Showing {(page - 1) * pageInfo.pageSize + 1} -{' '}
                            {Math.min(page * pageInfo.pageSize, pageInfo.total)} of {pageInfo.total} records
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => {
                                const nextPage = page - 1
                                setPage(nextPage)
                                fetchLogs({ pageOverride: nextPage, showLoader: false })
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                        >
                            Prev
                        </button>
                        <span className="text-xs text-slate-500">
                            Page {page} of {pageInfo.totalPages}
                        </span>
                        <button
                            disabled={page >= pageInfo.totalPages}
                            onClick={() => {
                                const nextPage = page + 1
                                setPage(nextPage)
                                fetchLogs({ pageOverride: nextPage, showLoader: false })
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function renderDetails(details) {
    if (!details) return <span className="text-slate-400 text-xs">—</span>

    if (typeof details === 'string') {
        return <span className="text-slate-700">{details}</span>
    }

    if (Array.isArray(details)) {
        return <span className="text-slate-700">{JSON.stringify(details)}</span>
    }

    if (typeof details === 'object') {
        const entries = Object.entries(details).slice(0, 3)
        return (
            <div className="text-slate-700 space-y-0.5">
                {entries.map(([key, value]) => (
                    <div key={key} className="text-xs">
                        <span className="font-semibold text-slate-800">{key}:</span>{' '}
                        <span className="text-slate-600">{String(value)}</span>
                    </div>
                ))}
                {Object.entries(details).length > 3 && (
                    <div className="text-[11px] text-slate-400">+ more</div>
                )}
            </div>
        )
    }

    return <span className="text-slate-700">{String(details)}</span>
}

