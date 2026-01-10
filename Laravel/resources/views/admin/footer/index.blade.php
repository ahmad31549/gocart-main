@extends('layouts.admin')

@section('content')
<div class="max-w-6xl mx-auto space-y-8 pb-20">
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Footer Management</h1>
            <p class="text-slate-500 text-sm">Control the branding, social links, and navigation at the bottom of your site</p>
        </div>
    </div>

    <form action="{{ route('admin.footer.update') }}" method="POST" class="space-y-8"
          x-data="{
            col1Links: {{ json_encode($footer->col1Links ?? []) }},
            col2Links: {{ json_encode($footer->col2Links ?? []) }},
            addLink(col) {
                if(col === 1) this.col1Links.push({ label: '', url: '' });
                else this.col2Links.push({ label: '', url: '' });
            },
            removeLink(col, index) {
                if(col === 1) this.col1Links.splice(index, 1);
                else this.col2Links.splice(index, 1);
            }
          }">
        @csrf

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Brand & Socials -->
            <div class="lg:col-span-1 space-y-8">
                <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="font-bold text-slate-800 border-b border-slate-50 pb-4">Brand Presence</h3>
                    <div>
                        <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Short Description</label>
                        <textarea name="description" rows="4" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm text-slate-600">{{ old('description', $footer->description) }}</textarea>
                    </div>
                </div>

                <div class="bg-slate-900 p-6 rounded-[2rem] shadow-xl text-white space-y-6">
                    <h3 class="font-bold text-slate-100 border-b border-white/10 pb-4">Social Accounts</h3>
                    <div class="space-y-4">
                        <div class="flex items-center gap-3">
                            <span class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                            </span>
                            <input type="text" name="socialFacebook" value="{{ $footer->socialFacebook }}" placeholder="Facebook URL" class="flex-1 bg-white/5 border-white/5 rounded-lg px-3 py-2 text-xs outline-none">
                        </div>
                        <div class="flex items-center gap-3">
                             <span class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12s.014 3.667.072 4.947c.2 4.353 2.612 6.777 6.972 6.977 1.28.057 1.689.072 4.948.072s3.668-.015 4.948-.072c4.351-.2 6.777-2.612 6.977-6.977.058-1.28.072-1.689.072-4.948s-.015-3.668-.072-4.947c-.2-4.353-2.612-6.777-6.977-6.977C15.667.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                            </span>
                            <input type="text" name="socialInstagram" value="{{ $footer->socialInstagram }}" placeholder="Instagram URL" class="flex-1 bg-white/5 border-white/5 rounded-lg px-3 py-2 text-xs outline-none">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Navigation Columns -->
            <div class="lg:col-span-2 space-y-8">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <!-- Column 1 -->
                    <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                        <div>
                            <label class="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Col 1 Title</label>
                            <input type="text" name="col1Title" value="{{ old('col1Title', $footer->col1Title) }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none font-bold">
                        </div>
                        <div class="space-y-3">
                             <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest">Links</label>
                             <template x-for="(link, index) in col1Links" :key="index">
                                <div class="flex gap-2">
                                    <input type="text" :name="'col1Links['+index+'][label]'" x-model="link.label" placeholder="Label" class="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-100 rounded-lg outline-none">
                                    <input type="text" :name="'col1Links['+index+'][url]'" x-model="link.url" placeholder="URL" class="flex-[2] px-3 py-2 text-xs bg-slate-50 border border-slate-100 rounded-lg outline-none">
                                    <button type="button" @click="removeLink(1, index)" class="p-2 text-slate-300 hover:text-red-500 transition">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                    </button>
                                </div>
                             </template>
                             <button type="button" @click="addLink(1)" class="w-full py-2 border-2 border-dashed border-slate-100 rounded-xl text-slate-400 text-xs font-bold hover:border-indigo-200 hover:text-indigo-400 transition">+ Add Link</button>
                        </div>
                    </div>

                    <!-- Column 2 -->
                    <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                         <div>
                            <label class="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Col 2 Title</label>
                            <input type="text" name="col2Title" value="{{ old('col2Title', $footer->col2Title) }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none font-bold">
                        </div>
                        <div class="space-y-3">
                             <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest">Links</label>
                             <template x-for="(link, index) in col2Links" :key="index">
                                <div class="flex gap-2">
                                    <input type="text" :name="'col2Links['+index+'][label]'" x-model="link.label" placeholder="Label" class="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-100 rounded-lg outline-none">
                                    <input type="text" :name="'col2Links['+index+'][url]'" x-model="link.url" placeholder="URL" class="flex-[2] px-3 py-2 text-xs bg-slate-50 border border-slate-100 rounded-lg outline-none">
                                    <button type="button" @click="removeLink(2, index)" class="p-2 text-slate-300 hover:text-red-500 transition">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                    </button>
                                </div>
                             </template>
                             <button type="button" @click="addLink(2)" class="w-full py-2 border-2 border-dashed border-slate-100 rounded-xl text-slate-400 text-xs font-bold hover:border-indigo-200 hover:text-indigo-400 transition">+ Add Link</button>
                        </div>
                    </div>
                </div>

                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <h3 class="font-bold text-slate-800">Direct Contact (Column 3)</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                             <label class="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Col 3 Title</label>
                             <input type="text" name="col3Title" value="{{ old('col3Title', $footer->col3Title) }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none">
                        </div>
                        <div>
                             <label class="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Email</label>
                             <input type="email" name="contactEmail" value="{{ old('contactEmail', $footer->contactEmail) }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none">
                        </div>
                         <div>
                             <label class="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Phone</label>
                             <input type="text" name="contactPhone" value="{{ old('contactPhone', $footer->contactPhone) }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none">
                        </div>
                         <div class="md:col-span-2">
                             <label class="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Copyright Text</label>
                             <input type="text" name="copyright" value="{{ old('copyright', $footer->copyright) }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-slate-500 italic">
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex justify-end pt-4">
             <button type="submit" class="px-12 py-5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition shadow-2xl shadow-slate-300 transform active:scale-95">Update Global Footer</button>
        </div>
    </form>
</div>
@endsection
