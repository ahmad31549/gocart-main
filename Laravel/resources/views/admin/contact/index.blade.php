@extends('layouts.admin')

@section('content')
<div class="max-w-5xl mx-auto space-y-8">
    <div>
        <h1 class="text-2xl font-bold text-slate-800">Contact Page Setup</h1>
        <p class="text-slate-500 text-sm">Configure how customers can reach out to Royal Luxury Decore</p>
    </div>

    <form action="{{ route('admin.contact.update') }}" method="POST" class="space-y-8 pb-12" x-data="{ mapEnabled: {{ $contact->show_map ? 'true' : 'false' }} }">
        @csrf

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Basic Info -->
            <div class="lg:col-span-2 space-y-8">
                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800 flex items-center gap-3">
                        <span class="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                            <svg class="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                        </span>
                        Contact Display Content
                    </h3>

                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Display Title</label>
                            <input type="text" name="page_title" value="{{ old('page_title', $contact->page_title) }}" required class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition font-bold">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Display Subtitle</label>
                            <textarea name="page_subtitle" rows="2" class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition">{{ old('page_subtitle', $contact->page_subtitle) }}</textarea>
                        </div>
                    </div>
                </div>

                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800 flex items-center gap-3">
                        <span class="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                            <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
                        </span>
                        Channels & Details
                    </h3>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Primary Email</label>
                            <input type="email" name="email" value="{{ old('email', $contact->email) }}" required class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Support Phone</label>
                            <input type="text" name="phone" value="{{ old('phone', $contact->phone) }}" class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition font-mono">
                        </div>
                         <div class="md:col-span-2">
                            <label class="block text-sm font-bold text-slate-700 mb-2">WhatsApp Number</label>
                            <input type="text" name="whatsapp_number" value="{{ old('whatsapp_number', $contact->whatsapp_number) }}" placeholder="+92 ..." class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition font-mono">
                        </div>
                    </div>
                </div>

                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800">Physical Address</h3>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-bold text-slate-700 mb-2">Street Address</label>
                            <input type="text" name="address" value="{{ old('address', $contact->address) }}" class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                        </div>
                        <div class="grid grid-cols-3 gap-4">
                            <div>
                                <label class="block text-sm font-bold text-slate-700 mb-2">City</label>
                                <input type="text" name="city" value="{{ old('city', $contact->city) }}" class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl outline-none">
                            </div>
                            <div>
                                <label class="block text-sm font-bold text-slate-700 mb-2">State</label>
                                <input type="text" name="state" value="{{ old('state', $contact->state) }}" class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl outline-none">
                            </div>
                            <div>
                                <label class="block text-sm font-bold text-slate-700 mb-2">Zip</label>
                                <input type="text" name="postal_code" value="{{ old('postal_code', $contact->postal_code) }}" class="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl outline-none">
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Socials & Map -->
            <div class="space-y-8">
                <div class="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white space-y-6">
                    <h3 class="font-bold text-lg border-b border-white/10 pb-4">Social Presence</h3>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Instagram URL</label>
                            <input type="url" name="instagram_url" value="{{ old('instagram_url', $contact->instagram_url) }}" class="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-sm focus:bg-white/20 outline-none transition placeholder-white/20" placeholder="https://instagram.com/...">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Facebook URL</label>
                            <input type="url" name="facebook_url" value="{{ old('facebook_url', $contact->facebook_url) }}" class="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-sm focus:bg-white/20 outline-none transition placeholder-white/20">
                        </div>
                    </div>
                </div>

                <div class="bg-indigo-600 p-8 rounded-[2.5rem] shadow-xl text-white text-center flex flex-col items-center">
                    <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                        <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg>
                    </div>
                    <h4 class="font-bold text-lg mb-2 uppercase tracking-tight">Save Configuration</h4>
                    <p class="text-indigo-100 text-xs mb-6 px-4">All changes reflect live on the contact page immediately.</p>
                    <button type="submit" class="w-full bg-white text-indigo-600 py-4 rounded-2xl font-bold hover:bg-slate-50 transition transform active:scale-95">Save Contact Info</button>
                    <input type="hidden" name="show_map" value="1">
                </div>
            </div>
        </div>
    </form>
</div>
@endsection
