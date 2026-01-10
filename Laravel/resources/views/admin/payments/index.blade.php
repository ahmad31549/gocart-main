@extends('layouts.admin')

@section('content')
<div class="space-y-8" x-data="{ activeTab: 'general' }">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Payment Configuration</h1>
            <p class="text-slate-500 text-sm">Manage gateways, currencies, and checkout settings</p>
        </div>
        <div class="flex items-center gap-3">
            <span class="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Currency:</span>
            <span class="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full font-bold text-sm">{{ $settings->currency ?? 'PKR' }} ({{ $settings->currency_symbol ?? 'Rs.' }})</span>
        </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-4 border-b border-slate-100 pb-px">
        <button @click="activeTab = 'general'" :class="activeTab === 'general' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'" class="px-6 py-4 font-bold transition text-sm">General & Currency</button>
        <button @click="activeTab = 'stripe'" :class="activeTab === 'stripe' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'" class="px-6 py-4 font-bold transition text-sm">Stripe</button>
        <button @click="activeTab = 'cod'" :class="activeTab === 'cod' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'" class="px-6 py-4 font-bold transition text-sm">Cash on Delivery</button>
        <button @click="activeTab = 'bank'" :class="activeTab === 'bank' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'" class="px-6 py-4 font-bold transition text-sm">Bank Transfer</button>
    </div>

    <form action="{{ route('admin.payments.update') }}" method="POST" class="space-y-8">
        @csrf

        <!-- General Settings -->
        <div x-show="activeTab === 'general'" class="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div class="lg:col-span-2 space-y-6">
                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800">Currency Settings</h3>
                    <div class="grid grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Currency Name (3-letter)</label>
                            <input type="text" name="currency" value="{{ old('currency', $settings->currency ?? 'PKR') }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Currency Symbol</label>
                            <input type="text" name="currency_symbol" value="{{ old('currency_symbol', $settings->currency_symbol ?? 'Rs.') }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition">
                        </div>
                    </div>
                </div>

                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800">Number Formatting</h3>
                    <div class="grid grid-cols-3 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Decimals</label>
                            <input type="number" name="number_of_decimals" value="{{ old('number_of_decimals', $settings->number_of_decimals ?? 2) }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition text-center">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Decimal Point</label>
                            <input type="text" name="decimal_separator" value="{{ old('decimal_separator', $settings->decimal_separator ?? '.') }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition text-center">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Thousands Sep.</label>
                            <input type="text" name="thousand_separator" value="{{ old('thousand_separator', $settings->thousand_separator ?? ',') }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition text-center">
                        </div>
                    </div>
                </div>
            </div>

            <div class="space-y-6">
                <div class="bg-indigo-600 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 text-white space-y-4">
                    <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <div>
                        <h4 class="font-bold text-lg">Save Changes</h4>
                        <p class="text-indigo-100 text-xs">Remember to update all tabs before saving.</p>
                    </div>
                    <button type="submit" class="w-full bg-white text-indigo-600 py-3 rounded-2xl font-bold hover:bg-slate-50 transition">Publish Settings</button>
                    <input type="hidden" name="currency_position" value="before">
                </div>
            </div>
        </div>

        <!-- Stripe Settings -->
        <div x-show="activeTab === 'stripe'" class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-[#635BFF] rounded-2xl flex items-center justify-center text-white">
                        <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M13.962 10.935c0-1.103.623-2.482 2.507-2.482 1.883 0 2.507 1.379 2.507 2.482v4.603h1.96V10.935c0-3.049-1.887-4.328-4.467-4.328-2.58 0-4.467 1.279-4.467 4.328v4.603h1.96v-4.603zM7.051 4.328C4.471 4.328 2.584 5.607 2.584 8.656v6.882h1.961V8.656c0-1.103.623-2.482 2.506-2.482 1.884 0 2.507 1.379 2.507 2.482v6.882h1.961V8.656c0-3.049-1.887-4.328-4.468-4.328z"/></svg>
                    </div>
                    <div>
                        <h3 class="font-bold text-xl text-slate-800">Stripe Integration</h3>
                        <p class="text-slate-500 text-sm">Accept credit cards and local payment methods via Stripe</p>
                    </div>
                </div>
                <div class="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                    <span class="text-xs font-bold text-slate-500">Enable Stripe</span>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="hidden" name="stripe_enabled" value="0">
                        <input type="checkbox" name="stripe_enabled" value="1" {{ old('stripe_enabled', $settings->stripe_enabled) ? 'checked' : '' }} class="sr-only peer">
                        <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#635BFF]"></div>
                    </label>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Publishable Key</label>
                    <input type="password" name="stripe_public_key" value="{{ old('stripe_public_key', $settings->stripe_public_key) }}" placeholder="pk_test_..." class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#635BFF] transition font-mono text-xs">
                </div>
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Secret Key</label>
                    <input type="password" name="stripe_secret_key" value="{{ old('stripe_secret_key', $settings->stripe_secret_key) }}" placeholder="sk_test_..." class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#635BFF] transition font-mono text-xs">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-sm font-bold text-slate-700 mb-2">Webhook Secret</label>
                    <input type="password" name="stripe_webhook_secret" value="{{ old('stripe_webhook_secret', $settings->stripe_webhook_secret) }}" placeholder="whsec_..." class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#635BFF] transition font-mono text-xs">
                </div>
            </div>

            <div class="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span class="text-xs text-slate-600 font-medium font-inter">Validate your keys by performing a test connection.</span>
                </div>
                <button type="button" @click="alert('Testing connection...')" class="px-6 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs hover:bg-slate-50 transition shadow-sm">Test Connection</button>
            </div>
        </div>

        <!-- COD Settings -->
        <div x-show="activeTab === 'cod'" class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
                        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                    </div>
                    <div>
                        <h3 class="font-bold text-xl text-slate-800">Cash on Delivery</h3>
                        <p class="text-slate-500 text-sm">Allow customers to pay when they receive the order</p>
                    </div>
                </div>
                <div class="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                    <span class="text-xs font-bold text-slate-500">Enable COD</span>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="hidden" name="cod_enabled" value="0">
                        <input type="checkbox" name="cod_enabled" value="1" {{ old('cod_enabled', $settings->cod_enabled) ? 'checked' : '' }} class="sr-only peer">
                        <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                </div>
            </div>

            <div class="max-w-xs">
                <label class="block text-sm font-bold text-slate-700 mb-2">COD Surcharge Fee (PKR)</label>
                <input type="number" name="cod_fee" value="{{ old('cod_fee', $settings->cod_fee) }}" step="0.01" class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 transition font-bold">
                <p class="mt-2 text-[10px] text-slate-400">Additional fee charged for choosing COD. Set 0 for free.</p>
            </div>
        </div>

        <!-- Bank Transfer Settings -->
        <div x-show="activeTab === 'bank'" class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center text-white">
                        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"/></svg>
                    </div>
                    <div>
                        <h3 class="font-bold text-xl text-slate-800">Direct Bank Transfer</h3>
                        <p class="text-slate-500 text-sm">Customers transfer funds directly to your bank account</p>
                    </div>
                </div>
                <div class="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                    <span class="text-xs font-bold text-slate-500">Enable Bank Transfer</span>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="hidden" name="bank_transfer_enabled" value="0">
                        <input type="checkbox" name="bank_transfer_enabled" value="1" {{ old('bank_transfer_enabled', $settings->bank_transfer_enabled) ? 'checked' : '' }} class="sr-only peer">
                        <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Bank Name</label>
                    <input type="text" name="bank_name" value="{{ old('bank_name', $settings->bank_name) }}" placeholder="e.g. Meezan Bank, HBL" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 transition">
                </div>
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Account Title</label>
                    <input type="text" name="bank_account_name" value="{{ old('bank_account_name', $settings->bank_account_name) }}" placeholder="e.g. Royal Luxury Decor" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 transition">
                </div>
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Account Number / IBAN</label>
                    <input type="text" name="bank_account_number" value="{{ old('bank_account_number', $settings->bank_account_number) }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 transition font-mono">
                </div>
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Routing Number / Swift Code</label>
                    <input type="text" name="bank_routing_number" value="{{ old('bank_routing_number', $settings->bank_routing_number) }}" class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 transition font-mono">
                </div>
                <div class="md:col-span-2">
                    <label class="block text-sm font-bold text-slate-700 mb-2">Instructions for Customer</label>
                    <textarea name="bank_instructions" rows="4" placeholder="Instruction shown on checkout success page..." class="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 transition">{{ old('bank_instructions', $settings->bank_instructions) }}</textarea>
                </div>
            </div>
        </div>

    </form>
</div>
@endsection
