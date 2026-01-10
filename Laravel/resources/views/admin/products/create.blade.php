@extends('layouts.admin')

@section('content')
<div class="space-y-6">
    <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-slate-800">Add New Product</h1>
        <a href="{{ route('admin.products.index') }}" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium transition flex items-center gap-2">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            Back to Products
        </a>
    </div>

    <form action="{{ route('admin.products.store') }}" method="POST" enctype="multipart/form-data" class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        @csrf
        
        <div class="p-8 space-y-8">
            <!-- Basic Info -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="space-y-4">
                    <h3 class="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Basic Information</h3>
                    
                    <div>
                        <label for="name" class="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                        <input type="text" name="name" id="name" value="{{ old('name') }}" required 
                            class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                            placeholder="e.g. Luxury Sofa Set">
                        @error('name')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                    </div>

                    <div>
                        <label for="description" class="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea name="description" id="description" rows="4" required 
                            class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                            placeholder="Enter detailed product description...">{{ old('description') }}</textarea>
                        @error('description')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                    </div>
                </div>

                <div class="space-y-4">
                    <h3 class="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Category & Organization</h3>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="category_id" class="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select name="category_id" id="category_id" required 
                                class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition bg-white">
                                <option value="">Select Category</option>
                                @foreach($categories as $category)
                                    <option value="{{ $category->id }}" {{ old('category_id') == $category->id ? 'selected' : '' }}>
                                        {{ $category->name }}
                                    </option>
                                @endforeach
                            </select>
                            @error('category_id')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                        </div>

                        <!-- Subcategory could be loaded via AJAX ideally, for now just a simple input or placeholder if logic requires -->
                        <div>
                            <label for="subcategory_id" class="block text-sm font-medium text-slate-700 mb-1">Subcategory (Optional)</label>
                             <select name="subcategory_id" id="subcategory_id" class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition bg-white">
                                <option value="">Select Subcategory</option>
                                <!-- Populate this dynamically if possible, or leave empty until AJAX is added -->
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pricing & Inventory -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="space-y-4">
                    <h3 class="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Pricing</h3>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label for="mrp" class="block text-sm font-medium text-slate-700 mb-1">MRP ($)</label>
                            <input type="number" step="0.01" name="mrp" id="mrp" value="{{ old('mrp') }}" required 
                                class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                                placeholder="0.00">
                            @error('mrp')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                        </div>

                        <div>
                            <label for="price" class="block text-sm font-medium text-slate-700 mb-1">Selling Price ($)</label>
                            <input type="number" step="0.01" name="price" id="price" value="{{ old('price') }}" required 
                                class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                                placeholder="0.00">
                            @error('price')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                        </div>
                    </div>
                </div>

                <div class="space-y-4">
                    <h3 class="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Inventory</h3>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label for="stockQuantity" class="block text-sm font-medium text-slate-700 mb-1">Initial Stock</label>
                            <input type="number" name="stockQuantity" id="stockQuantity" value="{{ old('stockQuantity') }}" required 
                                class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                                placeholder="0">
                            @error('stockQuantity')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                        </div>

                        <div>
                            <label for="lowStockThreshold" class="block text-sm font-medium text-slate-700 mb-1">Low Stock Alert</label>
                            <input type="number" name="lowStockThreshold" id="lowStockThreshold" value="{{ old('lowStockThreshold', 5) }}" 
                                class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                                placeholder="5">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Media -->
            <div class="space-y-4">
                <h3 class="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Media</h3>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label for="images" class="block text-sm font-medium text-slate-700 mb-1">Product Images</label>
                        <div class="relative border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition cursor-pointer" onclick="document.getElementById('images').click()">
                            <input type="file" name="images[]" id="images" multiple class="hidden" accept="image/*" onchange="previewImages(this)">
                            <div class="space-y-2">
                                <svg class="mx-auto h-12 w-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                                <div class="text-sm text-slate-600">
                                    <span class="font-semibold text-indigo-600">Click to upload</span> or drag and drop
                                </div>
                                <p class="text-xs text-slate-400">PNG, JPG, WEBP up to 2MB each</p>
                            </div>
                        </div>
                        <div id="image-preview-container" class="mt-4 grid grid-cols-4 gap-4"></div>
                        @error('images.*')<p class="mt-1 text-sm text-red-500">{{ $message }}</p>@enderror
                    </div>

                    <div>
                        <label for="video" class="block text-sm font-medium text-slate-700 mb-1">Video URL (Optional)</label>
                        <input type="url" name="video" id="video" value="{{ old('video') }}" 
                            class="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                            placeholder="https://example.com/video">
                        <p class="mt-1 text-xs text-slate-400">Link to a product video demo</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="px-8 py-5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-4">
            <a href="{{ route('admin.products.index') }}" class="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-white hover:border-slate-400 transition bg-white shadow-sm">Cancel</a>
            <button type="submit" class="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30 flex items-center gap-2">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Create Product
            </button>
        </div>
    </form>
</div>

<script>
    function previewImages(input) {
        const container = document.getElementById('image-preview-container');
        container.innerHTML = '';
        
        if (input.files) {
            Array.from(input.files).forEach(file => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const div = document.createElement('div');
                    div.className = 'relative aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-100';
                    div.innerHTML = `<img src="${e.target.result}" class="w-full h-full object-cover">`;
                    container.appendChild(div);
                }
                reader.readAsDataURL(file);
            });
        }
    }
</script>
@endsection
