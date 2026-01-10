@extends('layouts.admin')

@section('content')
<div class="max-w-5xl mx-auto space-y-8">
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Global Website Settings</h1>
            <p class="text-slate-500 text-sm">Configure your brand identity and search engine presence</p>
        </div>
    </div>

    <form action="{{ route('admin.settings.update') }}" method="POST" enctype="multipart/form-data" class="space-y-8 pb-12">
        @csrf

        <!-- Branding Section -->
        <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span class="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                    <svg class="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>
                </span>
                Brand Identity
            </h3>

            <div class="space-y-6">
                <!-- Title Parts -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Site Title - Part 1</label>
                        <input type="text" name="siteTitlePart1" id="part1_input" value="{{ old('siteTitlePart1', $settings->siteTitlePart1) }}"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition uppercase font-bold text-slate-800 tracking-tight">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Site Title - Part 2</label>
                        <input type="text" name="siteTitlePart2" id="part2_input" value="{{ old('siteTitlePart2', $settings->siteTitlePart2) }}"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition uppercase font-bold text-slate-800 tracking-tight">
                    </div>
                </div>

                <!-- Preview Card -->
                <div class="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col items-center">
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Header Preview</span>
                    <h1 class="text-3xl md:text-4xl font-black tracking-tighter uppercase flex gap-2">
                        <span id="preview_part1">{{ $settings->siteTitlePart1 }}</span>
                        <span id="preview_part2" style="color: {{ $settings->siteTitleColor2 }}">{{ $settings->siteTitlePart2 }}</span>
                    </h1>
                </div>

                <!-- Colors -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Part 1 Text Color</label>
                        <div class="flex items-center gap-4">
                            <input type="color" name="siteTitleColor1" id="part1_color" value="{{ $settings->siteTitleColor1 ?? '#1e293b' }}" class="w-16 h-12 rounded-xl border border-slate-100 p-1 cursor-pointer bg-white">
                            <input type="text" id="part1_hex" value="{{ $settings->siteTitleColor1 ?? '#1e293b' }}" class="flex-1 px-4 py-3 text-sm font-mono border-slate-100 border bg-slate-50 rounded-xl" readonly>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Part 2 Text Color</label>
                        <div class="flex items-center gap-4">
                            <input type="color" name="siteTitleColor2" id="part2_color" value="{{ $settings->siteTitleColor2 ?? '#dc2626' }}" class="w-16 h-12 rounded-xl border border-slate-100 p-1 cursor-pointer bg-white">
                            <input type="text" id="part2_hex" value="{{ $settings->siteTitleColor2 ?? '#dc2626' }}" class="flex-1 px-4 py-3 text-sm font-mono border-slate-100 border bg-slate-50 rounded-xl" readonly>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- SEO Section -->
        <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
             <h3 class="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span class="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                </span>
                Search Engine Optimization
            </h3>

            <div class="space-y-6">
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Meta Title</label>
                    <input type="text" name="metaTitle" value="{{ old('metaTitle', $settings->metaTitle) }}" placeholder="Google Search Title..."
                        class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition">
                </div>
                <div>
                     <label class="block text-sm font-bold text-slate-700 mb-2">Meta Description</label>
                    <textarea name="metaDescription" rows="3" placeholder="Explain what your store offers..."
                        class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition">{{ old('metaDescription', $settings->metaDescription) }}</textarea>
                </div>
            </div>
        </div>

        <!-- Support Section -->
        <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
             <h3 class="text-lg font-bold text-slate-800">Support Channels</h3>
             <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">Global WhatsApp Support</label>
                <div class="relative group">
                    <input type="text" name="whatsappNumber" value="{{ old('whatsappNumber', $settings->whatsappNumber) }}" placeholder="+92 ..."
                        class="w-full pl-14 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition font-bold font-mono">
                    <div class="absolute left-4 top-4 text-[#25D366]">
                        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.341-4.321 9.689-9.656 9.689M21 3.003A11.91 11.91 0 0012.072 0C5.412 0 .004 5.405.002 12.064a11.905 11.905 0 001.547 5.918L0 24l6.117-1.605A11.905 11.905 0 0012.067 24C18.724 24 24 18.595 24 11.936a11.91 11.91 0 00-3-8.933"/></svg>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex justify-end pt-4">
             <button type="submit" class="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition shadow-xl shadow-slate-200">
                Update Website Settings
            </button>
        </div>
    </form>
</div>

<script>
    document.addEventListener('DOMContentLoaded', function() {
        const part1Input = document.getElementById('part1_input');
        const part2Input = document.getElementById('part2_input');
        const preview1 = document.getElementById('preview_part1');
        const preview2 = document.getElementById('preview_part2');

        const color1Input = document.getElementById('part1_color');
        const color2Input = document.getElementById('part1_color'); // Fixed duplicated ID reference
        const color2InputActual = document.getElementById('part2_color');

        function updatePreview() {
            preview1.textContent = part1Input.value || '';
            preview2.textContent = part2Input.value || '';

            preview1.style.color = color1Input.value;
            preview2.style.color = color2InputActual.value;

            document.getElementById('part1_hex').value = color1Input.value.toUpperCase();
            document.getElementById('part2_hex').value = color2InputActual.value.toUpperCase();
        }

        part1Input.addEventListener('input', updatePreview);
        part2Input.addEventListener('input', updatePreview);
        color1Input.addEventListener('input', updatePreview);
        color2InputActual.addEventListener('input', updatePreview);

        updatePreview();
    });
</script>
@endsection
