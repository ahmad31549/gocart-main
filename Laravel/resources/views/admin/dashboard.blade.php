@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h1 class="text-xl sm:text-2xl font-black text-slate-800 uppercase tracking-tight">Console Overview</h1>
            <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time store performance</p>
        </div>

        <form action="/admin" method="GET" id="rangeForm" class="w-full sm:w-auto">
            <select name="range" onchange="document.getElementById('rangeForm').submit()" class="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 px-5 py-3 rounded-2xl shadow-sm focus:ring-4 focus:ring-slate-100 outline-none cursor-pointer font-black text-[10px] uppercase tracking-widest appearance-none">
                <option value="today" {{ $range == 'today' ? 'selected' : '' }}>Today</option>
                <option value="yesterday" {{ $range == 'yesterday' ? 'selected' : '' }}>Yesterday</option>
                <option value="7d" {{ $range == '7d' ? 'selected' : '' }}>Last 7 Days</option>
                <option value="this_month" {{ $range == 'this_month' ? 'selected' : '' }}>This Month</option>
                <option value="6m" {{ $range == '6m' ? 'selected' : '' }}>Last 6 Months</option>
                <option value="all" {{ $range == 'all' ? 'selected' : '' }}>All Time</option>
            </select>
        </form>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <!-- Revenue -->
        <div class="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl shadow-slate-200 relative overflow-hidden group">
            <div class="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-125 transition duration-700 ease-out"></div>
            <div class="relative z-10">
                <div class="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md border border-white/10">
                    <svg class="h-6 w-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <h3 class="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Gross Revenue</h3>
                <p class="text-2xl sm:text-3xl font-black mt-2 tracking-tighter">PKR {{ number_format($summary['totalRevenue']) }}</p>
                <div class="mt-4 flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-widest">+12% vs last</span>
                </div>
            </div>
        </div>

        <!-- Orders -->
        <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
            <div class="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 text-indigo-600 border border-indigo-100">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            </div>
            <h3 class="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Total Orders</h3>
            <p class="text-2xl sm:text-3xl font-black mt-2 text-slate-800 tracking-tighter">{{ $summary['totalOrders'] }}</p>
            <div class="mt-4 flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-widest">Captured Volume</span>
            </div>
        </div>

        <!-- AOV -->
        <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
            <div class="bg-emerald-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 text-emerald-600 border border-emerald-100">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </div>
            <h3 class="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Average Basket</h3>
            <p class="text-2xl sm:text-3xl font-black mt-2 text-slate-800 tracking-tighter">PKR {{ number_format($summary['averageOrderValue']) }}</p>
            <div class="mt-4 flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-widest">Order Ticket Size</span>
            </div>
        </div>

        <!-- Customers -->
        <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
            <div class="bg-orange-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 text-orange-600 border border-orange-100">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4.354a4 4 0 110 15.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            </div>
            <h3 class="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Acquisition</h3>
            <p class="text-2xl sm:text-3xl font-black mt-2 text-slate-800 tracking-tighter">{{ $summary['totalCustomers'] }}</p>
            <div class="mt-4 flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-widest">New Signups</span>
            </div>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Top Products -->
        <div class="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div class="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                <h3 class="text-sm font-black text-slate-800 uppercase tracking-widest">Marketplace Leaders</h3>
                <a href="/admin/products" class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition shadow-sm">Audit Catalog</a>
            </div>
            <div class="flex-1 divide-y divide-slate-50">
                @forelse($topProducts as $idx => $tp)
                    <div class="flex items-center p-6 hover:bg-slate-50/50 transition-colors group">
                        <span class="text-slate-200 font-black text-2xl w-10 italic">0{{ $idx + 1 }}</span>
                        <div class="w-16 h-16 rounded-2xl bg-white overflow-hidden ml-4 flex-shrink-0 border border-slate-100 shadow-sm">
                            <img src="{{ Str::startsWith($tp['image'], '/') ? $tp['image'] : asset('uploads/' . ($tp['image'] ?? 'logo.png')) }}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700">
                        </div>
                        <div class="ml-6 flex-1 min-w-0">
                            <h4 class="font-black text-slate-800 text-sm tracking-tight truncate">{{ $tp['name'] }}</h4>
                            <p class="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">{{ $tp['sales'] }} Transactional Units</p>
                        </div>
                        <div class="text-right">
                            <p class="font-black text-slate-900 text-sm">PKR {{ number_format($tp['revenue']) }}</p>
                            <span class="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Net Revenue</span>
                        </div>
                    </div>
                @empty
                    <div class="p-20 text-center">
                        <p class="text-[10px] font-black text-slate-300 uppercase tracking-widest">No activity data available</p>
                    </div>
                @endforelse
            </div>
        </div>

        <!-- Low Stock Alerts -->
        <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div class="p-8 border-b border-slate-50 bg-red-50/40">
                <h3 class="text-sm font-black text-slate-800 flex items-center gap-3 uppercase tracking-widest">
                    <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    Critical Stock
                </h3>
            </div>
            <div class="p-6 space-y-4">
                @forelse($lowStockProducts as $lp)
                    <div class="flex items-center p-5 bg-white rounded-3xl border border-slate-100 shadow-sm hover:border-red-100 transition-colors">
                        <div class="w-14 h-14 rounded-2xl bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-100">
                             @php $images = is_string($lp->images) ? json_decode($lp->images) : $lp->images; @endphp
                             <img src="{{ Str::startsWith($images[0] ?? '', '/') ? $images[0] : asset('uploads/' . ($images[0] ?? 'logo.png')) }}" class="w-full h-full object-cover">
                        </div>
                        <div class="ml-5 flex-1 min-w-0">
                            <h4 class="font-black text-slate-800 text-xs truncate uppercase tracking-tight">{{ $lp->name }}</h4>
                            <div class="flex items-center gap-2 mt-1.5">
                                <span class="px-2 py-0.5 rounded-lg bg-red-50 text-red-600 font-black text-[9px] uppercase tracking-widest border border-red-100">{{ $lp->stockQuantity }} Units Left</span>
                            </div>
                        </div>
                    </div>
                @empty
                    <div class="py-24 text-center">
                        <div class="h-16 w-16 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-500 mx-auto mb-6 border border-emerald-100">
                            <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        </div>
                        <p class="text-[9px] font-black text-slate-300 uppercase tracking-widest">Inventory Health Optimal</p>
                    </div>
                @endforelse
            </div>
        </div>
    </div>

    <!-- Recent Orders -->
    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden mb-12">
        <div class="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
            <h3 class="text-sm font-black text-slate-800 uppercase tracking-widest">Latest Stream</h3>
            <a href="/admin/orders" class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition shadow-sm">Full Ledger</a>
        </div>
        <div class="overflow-x-auto scrollbar-hide">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] bg-slate-50/30">
                        <th class="px-8 py-6">Ref. Number</th>
                        <th class="px-8 py-6">Identity</th>
                        <th class="px-8 py-6 hidden sm:table-cell">Valuation</th>
                        <th class="px-8 py-6">Stage</th>
                        <th class="px-8 py-6 text-right">Access</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($recentOrders as $ro)
                        <tr class="hover:bg-slate-50/50 transition-colors group">
                            <td class="px-8 py-6">
                                <span class="font-black text-slate-800 text-sm tracking-tight">#{{ substr($ro->id, -6) }}</span>
                                <p class="text-[9px] font-bold text-slate-300 uppercase mt-1">Ref ID</p>
                            </td>
                            <td class="px-8 py-6">
                                <div class="flex flex-col">
                                    <span class="font-black text-slate-800 text-sm leading-none">{{ $ro->user->name ?? 'Guest User' }}</span>
                                    <span class="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-1.5">{{ $ro->user->email ?? 'No email linked' }}</span>
                                </div>
                            </td>
                            <td class="px-8 py-6 hidden sm:table-cell font-black text-slate-900 text-sm">PKR {{ number_format($ro->total) }}</td>
                            <td class="px-8 py-6">
                                @php
                                    $colors = [
                                        'Order Placed' => 'bg-blue-50 text-blue-600 border-blue-100',
                                        'Processing' => 'bg-amber-50 text-amber-600 border-amber-100',
                                        'Shipped' => 'bg-indigo-50 text-indigo-600 border-indigo-100',
                                        'Delivered' => 'bg-emerald-50 text-emerald-600 border-emerald-100',
                                        'Canceled' => 'bg-red-50 text-red-600 border-red-100',
                                    ];
                                    $statusClass = $colors[$ro->status] ?? 'bg-slate-100 text-slate-500 border-slate-200';
                                @endphp
                                <span class="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border {{ $statusClass }}">
                                    {{ $ro->status }}
                                </span>
                            </td>
                            <td class="px-8 py-6 text-right">
                                <a href="/admin/orders/{{ $ro->id }}" class="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 rounded-xl transition duration-300 shadow-sm inline-block">
                                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="p-24 text-center">
                                <p class="text-[10px] font-black text-slate-300 uppercase tracking-widest">No recent transactions captured</p>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

</div>
@endsection
