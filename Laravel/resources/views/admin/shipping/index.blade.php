@extends('layouts.admin')

@section('content')
<div class="space-y-8" x-data="{ showZoneModal: false, showRateModal: false, activeZoneId: null }">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Shipping & Delivery</h1>
            <p class="text-slate-500 text-sm">Configure shipping zones and rates for your regions</p>
        </div>
        <button @click="showZoneModal = true" class="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add New Zone
        </button>
    </div>

    <!-- Zones List -->
    <div class="space-y-6">
        @forelse($zones as $zone)
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <!-- Zone Header -->
                <div class="px-8 py-6 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-slate-200 shadow-sm">
                            <svg class="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2 2 2 0 012 2v.627M16.5 3.123v1.877m1.5 1.5H19a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945"/></svg>
                        </div>
                        <div>
                            <h3 class="font-bold text-slate-800 text-lg">{{ $zone->name }}</h3>
                            <div class="flex items-center gap-2 text-slate-400 text-xs">
                                <span>{{ $zone->description ?? 'No description' }}</span>
                                <span>•</span>
                                <span>{{ count($zone->countries ?? []) }} countries</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-3">
                        <form action="{{ route('admin.shipping.zones.toggle-status', $zone->id) }}" method="POST">
                            @csrf
                            <button type="submit" class="px-4 py-1.5 rounded-full text-xs font-bold transition {{ $zone->is_active ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500' }}">
                                {{ $zone->is_active ? 'Active' : 'Paused' }}
                            </button>
                        </form>
                        <button @click="activeZoneId = '{{ $zone->id }}'; showRateModal = true" class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition" title="Add Rate">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        </button>
                        <form action="{{ route('admin.shipping.zones.destroy', $zone->id) }}" method="POST" onsubmit="return confirm('Delete this zone?')">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="p-2 text-red-400 hover:bg-red-50 rounded-lg transition">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Rates Table -->
                <div class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="text-slate-400 text-[10px] uppercase tracking-widest bg-slate-50/30">
                                <th class="px-8 py-4">Shipping Method</th>
                                <th class="px-8 py-4">Base Rate</th>
                                <th class="px-8 py-4">Delivery Time</th>
                                <th class="px-8 py-4">Free Over</th>
                                <th class="px-8 py-4">Status</th>
                                <th class="px-8 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-50">
                            @forelse($zone->shippingRates as $rate)
                                <tr class="hover:bg-slate-50/50 transition truncate">
                                    <td class="px-8 py-4">
                                        <div class="font-bold text-slate-700 text-sm">{{ $rate->name }}</div>
                                        <div class="text-[10px] text-slate-400">{{ $rate->description }}</div>
                                    </td>
                                    <td class="px-8 py-4">
                                        <span class="font-bold text-slate-800">PKR {{ number_format($rate->base_rate ?? $rate->rate) }}</span>
                                    </td>
                                    <td class="px-8 py-4 text-sm text-slate-600">
                                        {{ $rate->estimated_days_min ?? $rate->estimatedDays }}-{{ $rate->estimated_days_max ?? $rate->estimatedDays }} days
                                    </td>
                                    <td class="px-8 py-4 text-sm text-slate-600">
                                        {{ $rate->free_shipping_threshold ? 'PKR ' . number_format($rate->free_shipping_threshold) : 'N/A' }}
                                    </td>
                                    <td class="px-8 py-4">
                                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase {{ $rate->is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400' }}">
                                            {{ $rate->is_active ? 'Enabled' : 'Disabled' }}
                                        </span>
                                    </td>
                                    <td class="px-8 py-4 text-right">
                                        <div class="flex justify-end gap-1">
                                            <form action="{{ route('admin.shipping.rates.destroy', $rate->id) }}" method="POST">
                                                @csrf
                                                @method('DELETE')
                                                <button type="submit" class="p-1.5 text-slate-300 hover:text-red-500 rounded transition">
                                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                                </button>
                                            </form>
                                        </div>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="6" class="px-8 py-6 text-center text-slate-400 text-sm italic">
                                        No rates defined for this zone. Add one to start shipping.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        @empty
            <div class="bg-white rounded-[2.5rem] p-20 text-center border border-slate-100 shadow-sm">
                <svg class="w-20 h-20 text-slate-100 mb-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <h3 class="text-xl font-bold text-slate-800">No Shipping Zones Defined</h3>
                <p class="text-slate-500 max-w-sm mx-auto mt-2">Create zones to group countries and define specific delivery costs and timelines.</p>
                <button @click="showZoneModal = true" class="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold transition hover:bg-slate-900 shadow-xl shadow-indigo-100">Add First Zone</button>
            </div>
        @endforelse
    </div>

    <!-- Modals (Simplified as placeholders for now, but UI ready) -->
    <div x-show="showZoneModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" x-cloak>
        <div class="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 class="text-xl font-bold text-slate-800 mb-6">Create Shipping Zone</h3>
            <form action="{{ route('admin.shipping.zones.store') }}" method="POST" class="space-y-4">
                @csrf
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1">Zone Name</label>
                    <input type="text" name="name" required placeholder="e.g. Domestic, International" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                </div>
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1">Description</label>
                    <textarea name="description" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                </div>
                <div class="flex gap-3 pt-4">
                    <button type="button" @click="showZoneModal = false" class="flex-1 px-6 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                    <button type="submit" class="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700">Create Zone</button>
                </div>
            </form>
        </div>
    </div>

    <div x-show="showRateModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" x-cloak>
        <div class="bg-white rounded-[2.5rem] w-full max-w-lg p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 class="text-xl font-bold text-slate-800 mb-6">Add Shipping Rate</h3>
            <form action="{{ route('admin.shipping.rates.store') }}" method="POST" class="space-y-4">
                @csrf
                <input type="hidden" name="shipping_zone_id" :value="activeZoneId">
                <div class="grid grid-cols-2 gap-4">
                     <div class="col-span-2">
                        <label class="block text-sm font-bold text-slate-700 mb-1">Method Name</label>
                        <input type="text" name="name" required placeholder="e.g. Standard, Express" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-1">Base Rate (PKR)</label>
                        <input type="number" name="base_rate" required class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                    </div>
                     <div>
                        <label class="block text-sm font-bold text-slate-700 mb-1">Free Over (PKR)</label>
                        <input type="number" name="free_shipping_threshold" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-1">Min Days</label>
                        <input type="number" name="estimated_days_min" value="1" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-1">Max Days</label>
                        <input type="number" name="estimated_days_max" value="7" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                    </div>
                </div>
                <div class="flex gap-3 pt-4">
                    <button type="button" @click="showRateModal = false" class="flex-1 px-6 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                    <button type="submit" class="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700">Add Rate</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
