@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
        <a href="{{ route('admin.users.index') }}" class="p-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 transition text-slate-500 shadow-sm">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
        </a>
        <div>
            <h1 class="text-2xl font-bold text-slate-800">User Profile</h1>
            <p class="text-slate-500 text-sm">Detailed customer insights and management</p>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Customer Profile & Action -->
        <div class="space-y-8">
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50 p-8 text-center relative overflow-hidden">
                <div class="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>

                <div class="h-28 w-28 rounded-[2rem] bg-indigo-50 mx-auto flex items-center justify-center text-indigo-600 font-bold text-3xl overflow-hidden border-4 border-white shadow-md mb-6 transition hover:scale-105 duration-300">
                    @if($user->image)
                        <img src="{{ $user->image }}" alt="{{ $user->name }}" class="h-full w-full object-cover">
                    @else
                        {{ strtoupper(substr($user->name, 0, 1)) }}
                    @endif
                </div>

                <div class="mb-8">
                    <h2 class="text-2xl font-bold text-slate-900 leading-tight">{{ $user->name }}</h2>
                    <p class="text-slate-400 font-medium">{{ $user->email }}</p>
                    <div class="mt-4 flex justify-center gap-2">
                         @if($user->isBlocked)
                            <span class="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-red-50 text-red-600 border border-red-100 animate-pulse">Blocked Account</span>
                        @else
                            <span class="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100">Live Customer</span>
                        @endif
                    </div>
                </div>

                <div class="pt-8 border-t border-slate-50 flex flex-col gap-3">
                    <form action="{{ route('admin.users.block', $user) }}" method="POST" class="w-full">
                        @csrf
                        <button type="submit" class="w-full py-4 rounded-2xl font-bold text-sm transition shadow-lg {{ $user->isBlocked ? 'bg-emerald-500 text-white shadow-emerald-100 hover:bg-emerald-600' : 'bg-amber-100 text-amber-700 hover:bg-amber-200' }}">
                            {{ $user->isBlocked ? 'Restore Access' : 'Restrict Account' }}
                        </button>
                    </form>
                    <form action="{{ route('admin.users.destroy', $user) }}" method="POST" class="w-full" onsubmit="return confirm('Archive user permanently?')">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="w-full py-4 rounded-2xl font-bold text-sm text-slate-400 hover:text-red-500 transition border border-transparent hover:border-red-100">
                            Archive Profile
                        </button>
                    </form>
                </div>
            </div>

            <!-- Addresses Section -->
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div class="px-8 py-6 border-b border-slate-50 bg-slate-50/30 flex items-center gap-3">
                    <div class="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                        <svg class="h-5 w-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    </div>
                    <h3 class="font-bold text-slate-800">Saved Addresses</h3>
                </div>
                <div class="divide-y divide-slate-50">
                    @forelse($user->addresses as $address)
                        <div class="p-8 group hover:bg-slate-50/50 transition">
                            <address class="not-italic">
                                <span class="font-bold text-slate-900 block mb-2">{{ $address->name ?? $user->name }}</span>
                                <div class="text-sm text-slate-500 space-y-1">
                                    <p>{{ $address->street ?? $address->addressLine1 }}</p>
                                    @if($address->addressLine2)<p>{{ $address->addressLine2 }}</p>@endif
                                    <p class="font-medium text-slate-900">{{ $address->city }}, {{ $address->state }} {{ $address->zip ?? $address->zipCode }}</p>
                                    <p>{{ $address->country }}</p>
                                    <p class="pt-2 flex items-center gap-1">
                                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                                        {{ $address->phone }}
                                    </p>
                                </div>
                            </address>
                        </div>
                    @empty
                        <div class="p-12 text-center text-slate-400">
                             <p class="text-sm italic">No addresses saved yet.</p>
                        </div>
                    @endforelse
                </div>
            </div>
        </div>

        <!-- Order History -->
        <div class="lg:col-span-2 space-y-8">
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div class="px-8 py-6 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                         <div class="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                            <svg class="h-5 w-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                        </div>
                        <h3 class="font-bold text-slate-800">Order History</h3>
                    </div>
                    <span class="px-4 py-1.5 bg-slate-900 text-white rounded-full text-[10px] font-bold uppercase tracking-widest">{{ $user->orders->count() }} Total</span>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="text-slate-400 text-[10px] uppercase tracking-widest">
                                <th class="px-8 py-4">Ref. ID</th>
                                <th class="px-8 py-4">Purchase Date</th>
                                <th class="px-8 py-4">Value</th>
                                <th class="px-8 py-4 text-center">Status</th>
                                <th class="px-8 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-50">
                            @forelse($user->orders as $order)
                                <tr class="hover:bg-slate-50/50 transition truncate">
                                    <td class="px-8 py-5">
                                        <span class="font-mono text-sm font-bold text-slate-400">#{{ substr($order->id, 0, 8) }}</span>
                                    </td>
                                    <td class="px-8 py-5">
                                        <div class="text-sm text-slate-700 font-medium">{{ $order->created_at->format('M d, Y') }}</div>
                                        <div class="text-[10px] text-slate-400 uppercase font-black tracking-tight">{{ $order->created_at->format('H:i') }}</div>
                                    </td>
                                    <td class="px-8 py-5">
                                        <span class="font-bold text-slate-900">PKR {{ number_format($order->total) }}</span>
                                    </td>
                                    <td class="px-8 py-5 text-center">
                                        @php
                                            $statusColors = [
                                                'PENDING'    => 'bg-amber-50 text-amber-600 border-amber-100',
                                                'COMPLETED'  => 'bg-emerald-50 text-emerald-600 border-emerald-100',
                                                'DELIVERED'  => 'bg-emerald-50 text-emerald-600 border-emerald-100',
                                                'CANCELLED'  => 'bg-red-50 text-red-600 border-red-100',
                                            ];
                                            $color = $statusColors[strtoupper($order->status)] ?? 'bg-slate-100 text-slate-500 border-slate-200';
                                        @endphp
                                        <span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase border {{ $color }}">
                                            {{ $order->status }}
                                        </span>
                                    </td>
                                    <td class="px-8 py-5 text-right">
                                        <a href="{{ route('admin.orders.show', $order) }}" class="text-indigo-600 hover:underline font-bold text-xs uppercase tracking-widest">Details</a>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="5" class="p-24 text-center">
                                         <div class="flex flex-col items-center opacity-20">
                                            <svg class="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                                            <p class="font-bold text-slate-800 uppercase tracking-widest">No Shopping Activity</p>
                                        </div>
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
