@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">User Management</h1>
            <p class="text-slate-500 text-sm">Manage customers, permissions, and account statuses</p>
        </div>
        <div class="flex items-center gap-4">
            <div class="bg-white px-6 py-2.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6">
                <div class="text-center">
                    <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Users</div>
                    <div class="text-lg font-bold text-slate-800">{{ $users->total() }}</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Filters & Search -->
    <div class="flex flex-wrap items-center justify-between gap-4">
        <form action="{{ route('admin.users.index') }}" method="GET" class="relative group w-full max-w-md">
            <input type="text" name="search" value="{{ request('search') }}" placeholder="Search by name or email..."
                class="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition shadow-sm group-hover:border-slate-300">
            <svg class="w-5 h-5 text-slate-400 absolute left-4 top-3.5 group-hover:text-indigo-500 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </form>
    </div>

    <!-- Users Table -->
    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-slate-400 text-xs uppercase tracking-widest bg-slate-50/50">
                        <th class="px-8 py-5 font-bold">User details</th>
                        <th class="px-8 py-5 font-bold">Contact Info</th>
                        <th class="px-8 py-5 font-bold">Status</th>
                        <th class="px-8 py-5 font-bold">Activity</th>
                        <th class="px-8 py-5 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($users as $user)
                        <tr class="hover:bg-slate-50/50 transition group">
                            <td class="px-8 py-5">
                                <div class="flex items-center gap-4">
                                    <div class="h-12 w-12 rounded-[1rem] bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-lg border border-indigo-100/50 overflow-hidden shadow-sm">
                                        @if($user->image)
                                            <img src="{{ $user->image }}" alt="{{ $user->name }}" class="h-full w-full object-cover">
                                        @else
                                            {{ strtoupper(substr($user->name, 0, 1)) }}
                                        @endif
                                    </div>
                                    <div>
                                        <div class="font-bold text-slate-800">{{ $user->name }}</div>
                                        <div class="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">ID: {{ substr($user->id, 0, 8) }}...</div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                <div class="flex flex-col">
                                    <span class="text-sm font-medium text-slate-600">{{ $user->email }}</span>
                                    <span class="text-[10px] text-slate-400">Verified at: {{ $user->email_verified_at ? $user->email_verified_at->format('M d, Y') : 'Pending' }}</span>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                @if($user->isBlocked)
                                    <span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-100">Blocked</span>
                                @else
                                    <span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">Active</span>
                                @endif
                            </td>
                             <td class="px-8 py-5">
                                <div class="flex flex-col">
                                    <span class="text-sm font-bold text-slate-700">{{ $user->orders_count }} Orders</span>
                                    <span class="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Joined {{ $user->created_at->diffForHumans() }}</span>
                                </div>
                            </td>
                            <td class="px-8 py-5 text-right">
                                <div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                                    <a href="{{ route('admin.users.show', $user) }}" class="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition" title="Profile View">
                                        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                                    </a>

                                    <form action="{{ route('admin.users.block', $user) }}" method="POST">
                                        @csrf
                                        <button type="submit" class="p-2.5 rounded-xl transition {{ $user->isBlocked ? 'text-emerald-500 hover:bg-emerald-50' : 'text-amber-500 hover:bg-amber-50' }}" title="{{ $user->isBlocked ? 'Unblock' : 'Block Access' }}">
                                            @if($user->isBlocked)
                                                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                                            @else
                                                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                                            @endif
                                        </button>
                                    </form>

                                    <form action="{{ route('admin.users.destroy', $user) }}" method="POST" onsubmit="return confirm('Archive user permanently?')">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition">
                                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="p-24 text-center text-slate-400">
                                <div class="flex flex-col items-center">
                                    <div class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                        <svg class="w-8 h-8 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 15.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                                    </div>
                                    <p class="font-bold text-slate-800">No users matched your criteria</p>
                                    <a href="{{ route('admin.users.index') }}" class="text-indigo-600 text-sm font-bold hover:underline mt-2">Clear search filters</a>
                                </div>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($users->hasPages())
            <div class="p-8 border-t border-slate-50">
                {{ $users->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
