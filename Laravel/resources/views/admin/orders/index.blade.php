@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
            <h1 class="text-xl sm:text-2xl font-black text-slate-800 uppercase tracking-tight">Sales & Orders</h1>
            <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Transaction Performance</p>
        </div>
        <div class="grid grid-cols-2 sm:flex items-center gap-3 sm:gap-4">
            <div class="bg-white px-4 py-3 sm:px-6 sm:py-3.5 rounded-2xl border border-slate-200 shadow-sm flex-1 sm:flex-none">
                <div class="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Total Sales</div>
                <div class="text-sm sm:text-lg font-black text-slate-800 leading-none">PKR {{ number_format($orders->sum('total')) }}</div>
            </div>
            <div class="bg-white px-4 py-3 sm:px-6 sm:py-3.5 rounded-2xl border border-slate-200 shadow-sm flex-1 sm:flex-none">
                <div class="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Orders</div>
                <div class="text-sm sm:text-lg font-black text-slate-800 leading-none">{{ $orders->total() }}</div>
            </div>
        </div>
    </div>

    <!-- Search/Filters -->
    <div class="bg-white p-4 rounded-[1.5rem] border border-slate-200 shadow-sm">
        <form action="{{ route('admin.orders.index') }}" method="GET" class="relative group">
            <input type="text" name="search" placeholder="SEARCH ORDERS BY ID OR CUSTOMER..."
                class="w-full pl-10 pr-4 py-2 bg-transparent text-[10px] font-bold uppercase tracking-widest outline-none">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </form>
    </div>

    <!-- Orders Table -->
    <div class="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto scrollbar-hide">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-[10px] uppercase font-black text-slate-400 tracking-widest border-b border-slate-100 bg-slate-50/50">
                        <th class="px-6 py-5">Order Reference</th>
                        <th class="px-6 py-5">Customer</th>
                        <th class="px-6 py-5 hidden md:table-cell">Amount</th>
                        <th class="px-6 py-5 hidden sm:table-cell">Status</th>
                        <th class="px-6 py-5 text-right">Actions</th>
                    </tr>
                </thead>

                <tbody class="divide-y divide-slate-50">
                    @forelse($orders as $order)
                        <tr class="hover:bg-slate-50/50 transition duration-300 group">
                            <td class="px-6 py-5">
                                <div class="flex flex-col">
                                    <span class="font-black text-sm text-slate-800 tracking-tight">#{{ substr($order->id, 0, 8) }}</span>
                                    <span class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{{ $order->created_at->format('M d, H:i') }}</span>
                                </div>
                            </td>
                            <td class="px-6 py-5">
                                <div class="flex items-center gap-3">
                                    <div class="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 font-black text-xs">
                                        {{ strtoupper(substr($order->user->name ?? 'G', 0, 1)) }}
                                    </div>
                                    <div class="flex flex-col min-w-0">
                                        <span class="text-sm font-bold text-slate-700 truncate">{{ $order->user->name ?? 'Guest Customer' }}</span>
                                        <div class="flex items-center gap-2 sm:hidden">
                                             <span class="text-[9px] font-black uppercase text-indigo-500">PKR {{ number_format($order->total) }}</span>
                                             <span class="h-1 w-1 rounded-full bg-slate-200"></span>
                                             <span class="text-[9px] font-black uppercase text-slate-400">{{ $order->status }}</span>
                                        </div>
                                        <span class="hidden sm:block text-[10px] text-slate-400 font-medium truncate">{{ $order->user->email ?? 'No email linked' }}</span>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-5 hidden md:table-cell whitespace-nowrap">
                                <div class="flex flex-col">
                                    <span class="text-sm font-black text-slate-800 leading-none">PKR {{ number_format($order->total) }}</span>
                                    <span class="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">{{ $order->paymentMethod }}</span>
                                </div>
                            </td>
                            <td class="px-6 py-5 hidden sm:table-cell">
                                @php
                                    $statusColors = [
                                        'PENDING'    => 'bg-amber-50 text-amber-600 border-amber-100',
                                        'PROCESSING' => 'bg-indigo-50 text-indigo-600 border-indigo-100',
                                        'SHIPPED'    => 'bg-blue-50 text-blue-600 border-blue-100',
                                        'DELIVERED'  => 'bg-emerald-50 text-emerald-600 border-emerald-100',
                                        'CANCELLED'  => 'bg-red-50 text-red-600 border-red-100',
                                    ];
                                    $statusNorm = strtoupper($order->status);
                                    $colorClass = $statusColors[$statusNorm] ?? 'bg-slate-100 text-slate-500 border-slate-200';
                                @endphp
                                <span class="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border {{ $colorClass }}">
                                    {{ $order->status }}
                                </span>
                            </td>
                            <td class="px-6 py-5 text-right">
                                <div class="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                    <a href="{{ route('admin.orders.show', $order) }}" class="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-500/10 rounded-xl transition duration-300">
                                         <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                                    </a>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="px-6 py-24 text-center">
                                <div class="flex flex-col items-center gap-4">
                                    <div class="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200 border border-slate-100">
                                        <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                                    </div>
                                    <div>
                                        <p class="font-black text-slate-400 uppercase tracking-widest text-xs">No orders yet</p>
                                        <p class="text-[10px] font-bold text-slate-300 uppercase tracking-tight mt-1">Once orders come in, they will appear here.</p>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($orders->hasPages())
            <div class="p-8 border-t border-slate-50">
                {{ $orders->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
