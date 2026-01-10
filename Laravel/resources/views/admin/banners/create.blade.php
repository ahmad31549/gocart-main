@extends('layouts.admin')

@section('content')
<div class="max-w-5xl mx-auto space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
        <a href="{{ route('admin.banners.index') }}" class="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-slate-500">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
        </a>
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Create New Banner</h1>
            <p class="text-slate-500 text-sm">Design a new promotional banner</p>
        </div>
    </div>

    <form action="{{ route('admin.banners.store') }}" method="POST" enctype="multipart/form-data" class="space-y-8">
        @csrf

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Main Details -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Content Section -->
                <div class="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <span class="w-2 h-6 bg-indigo-500 rounded-full"></span>
                        Banner Content
                    </h3>

                    <div class="grid grid-cols-2 gap-6">
                        <div class="col-span-2 space-y-2">
                            <label class="text-sm font-bold text-slate-700">Location ID <span class="text-red-500">*</span></label>
                            <input type="text" name="location" value="{{ old('location') }}" required
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition font-mono text-sm"
                                placeholder="e.g. home_hero_1">
                            <p class="text-xs text-slate-400">Unique identifier for developer use (e.g. home_slider_1)</p>
                            @error('location') <p class="text-red-500 text-xs font-bold">{{ $message }}</p> @enderror
                        </div>

                        <div class="col-span-2 space-y-2">
                            <label class="text-sm font-bold text-slate-700">Title <span class="text-red-500">*</span></label>
                            <input type="text" name="title" value="{{ old('title') }}" required
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                placeholder="e.g. Summer Collection">
                            @error('title') <p class="text-red-500 text-xs font-bold">{{ $message }}</p> @enderror
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-bold text-slate-700">Subtitle</label>
                            <input type="text" name="subtitle" value="{{ old('subtitle') }}"
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                placeholder="e.g. Up to 50% Off">
                        </div>

                        <div class="space-y-2">
                            <label class="text-sm font-bold text-slate-700">Button Text</label>
                            <input type="text" name="link_text" value="{{ old('link_text') }}"
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                placeholder="e.g. Shop Now">
                        </div>

                        <div class="col-span-2 space-y-2">
                            <label class="text-sm font-bold text-slate-700">Link URL</label>
                            <input type="url" name="link_url" value="{{ old('link_url') }}"
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                placeholder="https://...">
                        </div>

                        <div class="col-span-2 space-y-2">
                            <label class="text-sm font-bold text-slate-700">Description</label>
                            <textarea name="description" rows="3"
                                class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition resize-none"
                                placeholder="Optional details...">{{ old('description') }}</textarea>
                        </div>
                    </div>
                </div>

                <!-- Media Section -->
                <div class="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                         <span class="w-2 h-6 bg-pink-500 rounded-full"></span>
                         Media Assets
                    </h3>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <!-- Desktop Image -->
                        <div class="space-y-4">
                            <label class="text-sm font-bold text-slate-700">Desktop Image <span class="text-red-500">*</span></label>
                            <div class="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:bg-slate-50 transition relative group cursor-pointer">
                                <input type="file" name="image" required class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    onchange="document.getElementById('desktop-preview').src = window.URL.createObjectURL(this.files[0]); document.getElementById('desktop-placeholder').classList.add('hidden'); document.getElementById('desktop-preview').classList.remove('hidden');">

                                <div id="desktop-placeholder" class="space-y-2">
                                    <div class="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto">
                                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                                    </div>
                                    <p class="text-sm text-slate-500 font-medium">Click to upload</p>
                                    <p class="text-xs text-slate-400">1920x600 recommended</p>
                                </div>
                                <img id="desktop-preview" class="hidden w-full h-32 object-cover rounded-lg">
                            </div>
                            @error('image') <p class="text-red-500 text-xs font-bold">{{ $message }}</p> @enderror
                        </div>

                        <!-- Mobile Image -->
                        <div class="space-y-4">
                            <label class="text-sm font-bold text-slate-700">Mobile Image <span class="text-xs font-normal text-slate-400">(Optional)</span></label>
                            <div class="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:bg-slate-50 transition relative group cursor-pointer">
                                <input type="file" name="mobile_image" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                     onchange="document.getElementById('mobile-preview').src = window.URL.createObjectURL(this.files[0]); document.getElementById('mobile-placeholder').classList.add('hidden'); document.getElementById('mobile-preview').classList.remove('hidden');">

                                <div id="mobile-placeholder" class="space-y-2">
                                    <div class="w-12 h-12 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center mx-auto">
                                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
                                    </div>
                                    <p class="text-sm text-slate-500 font-medium">Click to upload</p>
                                    <p class="text-xs text-slate-400">800x800 recommended</p>
                                </div>
                                <img id="mobile-preview" class="hidden w-full h-32 object-contain rounded-lg">
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-8">
                <!-- Publishing -->
                <div class="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm space-y-6">
                     <h3 class="text-lg font-bold text-slate-800">Publishing</h3>

                     <div class="flex items-center justify-between">
                         <label class="text-sm font-bold text-slate-700">Status</label>
                         <label class="relative inline-flex items-center cursor-pointer">
                            <input type="hidden" name="is_active" value="0">
                            <input type="checkbox" name="is_active" value="1" {{ old('is_active', 1) ? 'checked' : '' }} class="sr-only peer">
                            <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                        </label>
                     </div>

                     <div class="space-y-2">
                        <label class="text-sm font-bold text-slate-700">Sort Order</label>
                        <input type="number" name="sort_order" value="{{ old('sort_order', 0) }}"
                            class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition">
                     </div>

                     <button type="submit" class="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-black transition shadow-lg hover:shadow-xl active:scale-95 duration-200">
                         Create Banner
                     </button>
                </div>

                <!-- Styling -->
                <div class="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm space-y-6">
                    <h3 class="text-lg font-bold text-slate-800">Styling</h3>

                    <div class="space-y-2">
                        <label class="text-sm font-bold text-slate-700">Text Position</label>
                        <select name="text_position" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition cursor-pointer">
                            <option value="left" {{ old('text_position') == 'left' ? 'selected' : '' }}>Left</option>
                            <option value="center" {{ old('text_position') == 'center' ? 'selected' : '' }}>Center</option>
                            <option value="right" {{ old('text_position') == 'right' ? 'selected' : '' }}>Right</option>
                        </select>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-bold text-slate-700">Text Color</label>
                        <div class="flex items-center gap-3">
                            <input type="color" name="text_color" value="{{ old('text_color', '#000000') }}" class="h-10 w-10 p-0 border-0 rounded-lg cursor-pointer">
                            <input type="text" name="text_color_hex" value="{{ old('text_color', '#000000') }}"
                                onchange="document.querySelector('[name=text_color]').value = this.value"
                                class="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm font-mono">
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-bold text-slate-700">Overlay Opacity (%)</label>
                        <input type="range" name="overlay_opacity" value="{{ old('overlay_opacity', 0) }}" min="0" max="100" class="w-full accent-indigo-600" oninput="document.getElementById('opacity-val').innerText = this.value + '%'">
                        <div class="text-right text-xs font-bold text-slate-500" id="opacity-val">{{ old('overlay_opacity', 0) }}%</div>
                    </div>
                </div>
            </div>
        </div>
    </form>
</div>
@endsection
