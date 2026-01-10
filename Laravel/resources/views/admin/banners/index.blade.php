@extends('layouts.admin')

@section('content')
<div class="max-w-5xl mx-auto pb-20" x-data="{ activeTab: '{{ $banners->first()->location ?? '' }}' }">
    <div class="flex items-center justify-between mb-8">
        <div>
            <h1 class="text-2xl font-bold text-slate-900">Banner Management</h1>
            <p class="text-slate-600">Customize your homepage banners</p>
        </div>
        <a href="{{ route('admin.banners.create') }}" class="px-6 py-2.5 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition shadow-lg flex items-center gap-2">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add Banner
        </a>
    </div>

    @if($banners->isEmpty())
        <div class="bg-white rounded-[2.5rem] p-20 text-center border border-slate-100">
             <div class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 mx-auto">
                <svg class="h-8 w-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <h3 class="text-slate-800 font-bold text-lg">No Banners Found</h3>
            <p class="text-slate-500 text-sm mt-1 mb-6">Start by creating your first promotional banner</p>
            <a href="{{ route('admin.banners.create') }}" class="text-indigo-600 font-bold hover:underline">Create First Banner</a>
        </div>
    @else

    <!-- Tabs -->
    <div class="flex gap-4 mb-8 overflow-x-auto pb-2">
        @foreach($banners as $banner)
            <button
                @click="activeTab = '{{ $banner->location }}'"
                :class="{
                    'bg-slate-900 text-white shadow-md ring-2 ring-slate-900 ring-offset-2': activeTab === '{{ $banner->location }}',
                    'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200': activeTab !== '{{ $banner->location }}'
                }"
                class="px-5 py-3 rounded-xl font-medium whitespace-nowrap transition flex items-center gap-2"
            >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"/></svg>
                {{ ucfirst(str_replace('_', ' ', $banner->location)) }}
            </button>
        @endforeach
    </div>

    <!-- Forms -->
    <div class="relative">
        @foreach($banners as $banner)
            <div x-show="activeTab === '{{ $banner->location }}'"
                 x-transition:enter="transition ease-out duration-300"
                 x-transition:enter-start="opacity-0 translate-y-2"
                 x-transition:enter-end="opacity-100 translate-y-0"
                 class="space-y-8"
            >
                <form action="{{ route('admin.banners.update', $banner->id) }}" method="POST" enctype="multipart/form-data">
                    @csrf
                    @method('PUT')

                    <!-- Hidden Location requirement -->
                    <input type="hidden" name="location" value="{{ $banner->location }}">
                    <input type="hidden" name="text_position" value="{{ $banner->text_position ?? 'center' }}">

                    <div class="flex justify-end mb-4">
                        <button type="submit" class="px-6 py-2.5 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition shadow-lg flex items-center gap-2">
                             <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg>
                             Save Changes
                        </button>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div class="lg:col-span-2 space-y-6">
                            <!-- Content Section -->
                            <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                                <h2 class="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                                    <svg class="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                                    Content
                                </h2>

                                <div class="space-y-4">
                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                        <input type="text" name="title" value="{{ old('title', $banner->title) }}" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition">
                                    </div>

                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label class="block text-sm font-medium text-slate-700 mb-1">Subtitle / Tag</label>
                                            <input type="text" name="subtitle" value="{{ old('subtitle', $banner->subtitle) }}" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition">
                                        </div>
                                        <div>
                                            <label class="block text-sm font-medium text-slate-700 mb-1">Price / Highlight</label>
                                            <input type="text" name="price" value="{{ old('price', $banner->price) }}" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition">
                                        </div>
                                    </div>

                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-1">Description / Badge Text</label>
                                        <textarea name="description" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition min-h-[80px]">{{ old('description', $banner->description) }}</textarea>
                                    </div>
                                </div>
                            </div>

                            <!-- Action Section -->
                            <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                                <h2 class="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                                    <svg class="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
                                    Call to Action
                                </h2>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-1">Button Text</label>
                                        <input type="text" name="buttonText" value="{{ old('buttonText', $banner->buttonText ?? $banner->link_text) }}" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition">
                                    </div>
                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-1">Button Link</label>
                                        <input type="text" name="buttonLink" value="{{ old('buttonLink', $banner->buttonLink ?? $banner->link_url) }}" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition">
                                    </div>
                                </div>
                            </div>

                            <!-- Actions -->
                            <div class="text-right">
                                <a href="{{ route('admin.banners.destroy', $banner->id) }}"
                                   onclick="event.preventDefault(); if(confirm('Are you sure?')) document.getElementById('delete-form-{{ $banner->id }}').submit();"
                                   class="text-red-500 text-sm hover:underline">
                                    Delete Banner
                                </a>
                            </div>
                        </div>

                        <div class="space-y-6">
                            <!-- Visuals Section -->
                            <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                                <h2 class="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                                    <svg class="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>
                                    Visuals
                                </h2>

                                <div class="space-y-6">
                                    <div class="flex items-center justify-between">
                                         <label class="block text-sm font-medium text-slate-700">Active Status</label>
                                         <label class="relative inline-flex items-center cursor-pointer">
                                            <input type="hidden" name="is_active" value="0">
                                            <input type="checkbox" name="is_active" value="1" {{ $banner->is_active ? 'checked' : '' }} class="sr-only peer">
                                            <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                                        </label>
                                     </div>

                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-2">Background Color</label>
                                        <div class="flex items-center gap-3">
                                            <input type="color" name="bgColor" value="{{ old('bgColor', $banner->bgColor ?? $banner->bg_color ?? '#ffffff') }}" class="h-10 w-20 p-1 rounded border border-slate-300 cursor-pointer">
                                            <input type="text" name="bgColor" value="{{ old('bgColor', $banner->bgColor ?? $banner->bg_color ?? '#ffffff') }}" class="flex-1 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono uppercase">
                                        </div>
                                    </div>

                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-2">Text Color</label>
                                        <div class="flex items-center gap-3">
                                            <input type="color" name="textColor" value="{{ old('textColor', $banner->textColor ?? $banner->text_color ?? '#000000') }}" class="h-10 w-20 p-1 rounded border border-slate-300 cursor-pointer">
                                            <input type="text" name="textColor" value="{{ old('textColor', $banner->textColor ?? $banner->text_color ?? '#000000') }}" class="flex-1 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono uppercase">
                                        </div>
                                    </div>

                                    <div>
                                        <label class="block text-sm font-medium text-slate-700 mb-2">Banner Image</label>
                                        <div class="relative aspect-video rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden group">
                                            <img src="{{ Str::startsWith($banner->image, 'http') ? $banner->image : asset('storage/' . $banner->image) }}" class="w-full h-full object-cover">
                                            <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                                 <input type="file" name="image" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10">
                                                <div class="bg-white/90 px-4 py-2 rounded-lg shadow-lg font-bold text-sm">
                                                    Change Image
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                         <label class="block text-sm font-medium text-slate-700 mb-2">Mobile Image (Optional)</label>
                                         <input type="file" name="mobile_image" class="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>

                <form id="delete-form-{{ $banner->id }}" action="{{ route('admin.banners.destroy', $banner->id) }}" method="POST" style="display: none;">
                    @csrf
                    @method('DELETE')
                </form>
            </div>
        @endforeach
    </div>
    @endif
</div>
@endsection
