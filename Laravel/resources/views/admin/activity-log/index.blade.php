@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Security & Activity Log</h1>
            <p class="text-slate-500 text-sm">Monitor all administrative actions and system updates</p>
        </div>
        <form action="{{ route('admin.activity-log.clear') }}" method="POST" onsubmit="return confirm('Clear logs older than 30 days?')">
            @csrf
            <button type="submit" class="flex items-center gap-2 bg-slate-100 text-slate-600 px-6 py-2.5 rounded-xl font-bold hover:bg-red-50 hover:text-red-600 transition border border-slate-200">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                Clear Old Logs
            </button>
        </form>
    </div>

    <!-- Filters -->
    <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-wrap items-end gap-6">
        <form action="{{ route('admin.activity-log.index') }}" method="GET" class="contents">
            <div class="flex-1 min-w-[200px]">
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Action Type</label>
                <select name="action" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">All Actions</option>
                    <option value="create" {{ request('action') == 'create' ? 'selected' : '' }}>Create</option>
                    <option value="update" {{ request('action') == 'update' ? 'selected' : '' }}>Update</option>
                    <option value="delete" {{ request('action') == 'delete' ? 'selected' : '' }}>Delete</option>
                    <option value="login" {{ request('action') == 'login' ? 'selected' : '' }}>Login</option>
                </select>
            </div>
            <div class="flex-1 min-w-[200px]">
                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">From Date</label>
                <input type="date" name="from_date" value="{{ request('from_date') }}" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="flex items-center gap-3">
                <button type="submit" class="px-8 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-200">Filter</button>
                <a href="{{ route('admin.activity-log.index') }}" class="px-6 py-2.5 text-slate-400 hover:text-slate-600 font-bold transition">Reset</a>
            </div>
        </form>
    </div>

    <!-- Activity Log Table -->
    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-slate-400 text-xs uppercase tracking-widest bg-slate-50/50">
                        <th class="px-8 py-5 font-bold">Admin</th>
                        <th class="px-8 py-5 font-bold">Action</th>
                        <th class="px-8 py-5 font-bold">Details</th>
                        <th class="px-8 py-5 font-bold">IP Address</th>
                        <th class="px-8 py-5 font-bold">Time</th>
                        <th class="px-8 py-5 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($activities as $activity)
                        <tr class="hover:bg-slate-50/50 transition">
                            <td class="px-8 py-5">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">
                                        {{ strtoupper(substr($activity->admin->name ?? 'A', 0, 1)) }}
                                    </div>
                                    <span class="font-bold text-slate-700">{{ $activity->admin->name ?? 'System' }}</span>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                @php
                                    $actionColors = [
                                        'create' => 'bg-emerald-50 text-emerald-600 border-emerald-100',
                                        'update' => 'bg-amber-50 text-amber-600 border-amber-100',
                                        'delete' => 'bg-red-50 text-red-600 border-red-100',
                                        'login' => 'bg-indigo-50 text-indigo-600 border-indigo-100',
                                    ];
                                    $color = $actionColors[strtolower($activity->action)] ?? 'bg-slate-50 text-slate-600 border-slate-100';
                                @endphp
                                <span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase border {{ $color }}">
                                    {{ $activity->action }}
                                </span>
                            </td>
                            <td class="px-8 py-5">
                                <div class="text-sm text-slate-600 max-w-sm truncate">
                                    <span class="font-bold text-slate-900">{{ $activity->model ?? 'N/A' }}</span>:
                                    {{ $activity->description ?? 'Performed action on ' . ($activity->model_id ?? 'record') }}
                                </div>
                            </td>
                            <td class="px-8 py-5 text-sm text-slate-400 font-mono">
                                {{ $activity->ip_address ?? '0.0.0.0' }}
                            </td>
                            <td class="px-8 py-5">
                                <div class="text-sm text-slate-800 font-medium">{{ $activity->created_at->format('M d, H:i') }}</div>
                                <div class="text-[10px] text-slate-400">{{ $activity->created_at->diffForHumans() }}</div>
                            </td>
                            <td class="px-8 py-5 text-right font-bold">
                                <a href="{{ route('admin.activity-log.show', $activity->id) }}" class="text-indigo-600 hover:underline text-sm">Details</a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="p-20 text-center text-slate-300">
                                <svg class="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                                No activity logs recorded yet.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
        @if($activities->hasPages())
            <div class="px-8 py-6 bg-slate-50/50 border-t border-slate-100">
                {{ $activities->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
