@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
            <a href="{{ route('admin.orders.index') }}" class="p-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 transition text-slate-500 shadow-sm">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            </a>
            <div>
                <h1 class="text-2xl font-bold text-slate-800">Order #{{ substr($order->id, 0, 8) }}</h1>
                <p class="text-slate-500 text-sm">Placed on {{ $order->created_at->format('M d, Y \a\t H:i') }}</p>
            </div>
        </div>

        <div class="flex items-center gap-3">
             <form action="{{ route('admin.orders.update', $order) }}" method="POST" class="flex items-center gap-3">
                @csrf
                @method('PUT')
                <div class="relative">
                    <select name="status" class="appearance-none pl-5 pr-12 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition font-bold text-sm text-slate-700">
                        @foreach(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as $status)
                            <option value="{{ $status }}" {{ $order->status == $status ? 'selected' : '' }}>{{ $status }}</option>
                        @endforeach
                    </select>
                    <div class="absolute right-4 top-4 text-slate-400 pointer-events-none">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                    </div>
                </div>
                <button type="submit" class="px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 transition shadow-lg shadow-slate-200">Update Status</button>
            </form>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-8">
            <!-- Items Table -->
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div class="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                    <h3 class="font-bold text-slate-800">Purchased Items</h3>
                    <span class="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold">{{ $order->items->count() }} Line Items</span>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-50">
                                <th class="px-8 py-4">Product</th>
                                <th class="px-8 py-4 text-center">Qty</th>
                                <th class="px-8 py-4">Unit Price</th>
                                <th class="px-8 py-4 text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-50">
                            @foreach($order->items as $item)
                                <tr class="hover:bg-slate-50/30 transition">
                                    <td class="px-8 py-5">
                                        <div class="flex items-center gap-4">
                                            <div class="h-16 w-16 rounded-2xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100 p-2">
                                                <img src="{{ $item->product->images[0] ?? 'https://ui-avatars.com/api/?name='.urlencode($item->product->name ?? 'P') }}" class="h-full w-full object-contain">
                                            </div>
                                            <div class="flex flex-col">
                                                <span class="text-sm font-bold text-slate-800">{{ $item->product->name ?? 'Deleted Product' }}</span>
                                                <span class="text-[10px] text-slate-400 uppercase tracking-tighter">SKU: PROD-{{ substr($item->product_id, 0, 5) }}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-8 py-5 text-center font-bold text-slate-600">{{ $item->quantity }}</td>
                                    <td class="px-8 py-5 text-sm text-slate-500 font-medium">PKR {{ number_format($item->price) }}</td>
                                    <td class="px-8 py-5 text-right font-black text-slate-900">PKR {{ number_format($item->price * $item->quantity) }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>

                <!-- Financials -->
                <div class="p-8 bg-slate-900 text-white rounded-b-[2.5rem] mt-8">
                    <div class="space-y-3">
                        <div class="flex justify-between text-sm text-slate-400">
                            <span>Subtotal Items</span>
                            <span class="font-bold">PKR {{ number_format($order->total - $order->shippingCost) }}</span>
                        </div>
                        <div class="flex justify-between text-sm text-slate-400">
                            <span>Logistics / Shipping</span>
                            <span class="font-bold">PKR {{ number_format($order->shippingCost) }}</span>
                        </div>
                        @if($order->isCouponUsed)
                            <div class="flex justify-between text-sm text-emerald-400">
                                <span>Discount Redeemed</span>
                                <span class="font-bold">- PKR Calculated</span>
                            </div>
                        @endif
                        <div class="h-px bg-white/10 my-4"></div>
                        <div class="flex justify-between items-center pt-2">
                            <span class="text-lg font-bold">Grand Total</span>
                            <span class="text-3xl font-black text-indigo-400">PKR {{ number_format($order->total) }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Sidebar Info -->
        <div class="space-y-8">
            <!-- Customer Summary -->
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 space-y-6">
                <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-4">Customer Summary</h4>
                <div class="flex items-center gap-4">
                    <div class="h-14 w-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xl">
                        {{ strtoupper(substr($order->user->name ?? 'G', 0, 1)) }}
                    </div>
                    <div class="flex flex-col">
                        <span class="font-bold text-slate-900 text-lg">{{ $order->user->name ?? 'Guest Buyer' }}</span>
                        <span class="text-xs text-slate-400">{{ $order->user->email ?? 'No contact record' }}</span>
                    </div>
                </div>
                <a href="{{ route('admin.users.show', $order->user_id) }}" class="block w-full text-center py-3 bg-slate-50 hover:bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold transition">View Full Profile</a>
            </div>

            <!-- Shipping Destination -->
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 space-y-6">
                 <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-4">Shipping Destination</h4>
                 @if($order->address)
                    <div class="space-y-4">
                        <div class="flex items-start gap-3">
                            <svg class="h-5 w-5 text-slate-300 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                            <div class="text-sm text-slate-600 space-y-1">
                                <p class="font-bold text-slate-900">{{ $order->address->fullName }}</p>
                                <p>{{ $order->address->addressLine1 }}</p>
                                @if($order->address->addressLine2)<p>{{ $order->address->addressLine2 }}</p>@endif
                                <p class="font-medium text-slate-800">{{ $order->address->city }}, {{ $order->address->state }} {{ $order->address->zipCode }}</p>
                                <p>{{ $order->address->country }}</p>
                                <p class="pt-2 font-mono text-xs text-indigo-500 font-bold">{{ $order->address->phone }}</p>
                            </div>
                        </div>
                    </div>
                 @else
                    <p class="text-slate-400 text-sm italic">Billing/Shipping info not recorded</p>
                 @endif
            </div>

            <!-- Settlemt Details -->
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 space-y-6">
                <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-4">Financial Status</h4>
                <div class="space-y-4">
                    <div class="flex justify-between items-center text-sm">
                        <span class="text-slate-400 font-medium">Payment Gateway</span>
                        <span class="font-black text-slate-800 uppercase tracking-tighter">{{ $order->paymentMethod }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-slate-400 font-medium">Current Status</span>
                         @if($order->isPaid)
                            <span class="px-4 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100">SETTLED (PAID)</span>
                        @else
                            <span class="px-4 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-bold border border-amber-100 animate-pulse">PENDING SETTLEMENT</span>
                        @endif
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
