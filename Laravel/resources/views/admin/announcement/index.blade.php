@extends('layouts.admin')

@section('content')
<div class="space-y-6 max-w-6xl mx-auto" x-data="{
    editOpen: false,
    editAnn: {},
    openEdit(ann) {
        this.editAnn = Object.assign({}, ann);
        this.editAnn.start_date_formatted = ann.start_date ? ann.start_date.substring(0, 10) : '';
        this.editAnn.end_date_formatted = ann.end_date ? ann.end_date.substring(0, 10) : '';
        this.editOpen = true;
    }
}">

    @if(session('success'))
        <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg flex items-center gap-3">
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            <span>{{ session('success') }}</span>
        </div>
    @endif

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h1 class="text-xl sm:text-2xl font-black text-slate-800 uppercase tracking-tight">Announcements</h1>
            <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Status Notifications</p>
        </div>
        <button x-data @click="$dispatch('open-modal', 'create-announcement')" class="w-full sm:w-auto px-6 py-3.5 bg-slate-900 text-white rounded-2xl hover:bg-indigo-600 transition shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group font-bold text-xs uppercase tracking-widest">
            <svg class="h-4 w-4 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"/></svg>
            Create New
        </button>
    </div>

    <div class="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto scrollbar-hide">
            <table class="w-full text-left">
                <thead class="bg-slate-50/50 border-b border-slate-100">
                    <tr class="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                        <th class="px-6 py-5">Status</th>
                        <th class="px-6 py-5">Content</th>
                        <th class="px-6 py-5 hidden md:table-cell">Appearance</th>
                        <th class="px-6 py-5 hidden lg:table-cell">Duration</th>
                        <th class="px-6 py-5 text-right">Settings</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($announcements as $announcement)
                        <tr class="hover:bg-slate-50/50 transition duration-300 group">
                            <td class="px-6 py-5">
                                <span class="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest {{ $announcement->is_active ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200' }}">
                                    {{ $announcement->is_active ? 'Live' : 'Draft' }}
                                </span>
                            </td>
                            <td class="px-6 py-5">
                                <div class="max-w-xs md:max-w-md">
                                    <div class="font-bold text-slate-800 text-sm leading-tight">{{ $announcement->title }}</div>
                                    <div class="text-[11px] text-slate-400 font-medium mt-1 truncate">{{ $announcement->message }}</div>
                                </div>
                            </td>
                            <td class="px-6 py-5 hidden md:table-cell">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-xl border-2 border-white shadow-sm ring-1 ring-slate-100" style="background-color: {{ $announcement->bg_color ?? '#dc2626' }}"></div>
                                    <span class="text-[10px] font-bold font-mono uppercase text-slate-400">{{ $announcement->bg_color ?? '#DC2626' }}</span>
                                </div>
                            </td>
                            <td class="px-6 py-5 whitespace-nowrap hidden lg:table-cell">
                                @if($announcement->start_date || $announcement->end_date)
                                    <div class="space-y-1">
                                        @if($announcement->start_date)
                                            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-1.5">
                                                <span class="w-1 h-1 rounded-full bg-indigo-400"></span> Start: {{ $announcement->start_date->format('M d, Y') }}
                                            </div>
                                        @endif
                                        @if($announcement->end_date)
                                            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-1.5">
                                                <span class="w-1 h-1 rounded-full bg-red-400"></span> Exp: {{ $announcement->end_date->format('M d, Y') }}
                                            </div>
                                        @endif
                                    </div>
                                @else
                                    <span class="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Permanent</span>
                                @endif
                            </td>
                            <td class="px-6 py-5 text-right">
                                <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button @click='openEdit(@js($announcement))' class="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-500/10 rounded-xl transition duration-300">
                                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                                    </button>
                                    <form action="{{ route('admin.announcements.destroy', $announcement) }}" method="POST" class="inline-block" onsubmit="return confirm('Archive this announcement?');">
                                        @csrf
                                        @method('DELETE')
                                        <button class="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-red-600 hover:border-red-100 hover:shadow-lg hover:shadow-red-500/10 rounded-xl transition duration-300">
                                            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="px-6 py-20 text-center">
                                <div class="flex flex-col items-center justify-center space-y-4">
                                    <div class="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200 border border-slate-100">
                                        <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg>
                                    </div>
                                    <div>
                                        <p class="font-black text-slate-400 uppercase tracking-widest text-xs">No active broadcasts</p>
                                        <p class="text-[10px] font-bold text-slate-300 uppercase tracking-tight mt-1">Start reaching your customers today.</p>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>



<!-- Create Modal -->
<div x-data="{ open: false, bgColor: '#DC2626', textColor: '#FFFFFF' }"

     @open-modal.window="if ($event.detail === 'create-announcement') open = true"
     @keydown.escape.window="open = false"
     x-show="open"
     class="relative z-50"
     style="display: none;"
     x-transition:enter="transition ease-out duration-300"
     x-transition:enter-start="opacity-0"
     x-transition:enter-end="opacity-100"
>
    <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" @click="open = false"></div>
    <div class="fixed inset-0 flex items-center justify-center p-4">
        <div x-show="open" class="bg-white rounded-[2rem] shadow-2xl max-w-2xl w-full overflow-hidden" @click.stop>
            <form action="{{ route('admin.announcements.store') }}" method="POST">
                @csrf
                <div class="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 class="text-lg font-bold text-slate-800 uppercase tracking-tight">New Live Announcement</h3>
                    <button type="button" @click="open = false" class="text-slate-400 hover:text-slate-600 transition"><svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
                </div>

                <div class="p-8 space-y-6">
                    <div class="grid grid-cols-2 gap-6">
                        <div class="col-span-2">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Internal Reference Title</label>
                            <input type="text" name="title" required placeholder="e.g. Winter Sale Promo" class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition font-medium">
                        </div>
                        <div class="col-span-2">
                             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Announcement Message</label>
                             <textarea name="message" rows="2" placeholder="The text customers will see..." class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition"></textarea>
                        </div>

                        <div>
                             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Button Text</label>
                             <input type="text" name="button_text" placeholder="e.g. Shop Now" class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 outline-none focus:border-indigo-500 transition">
                        </div>
                        <div>
                             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Link URL</label>
                             <input type="text" name="button_url" placeholder="/shop" class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 outline-none focus:border-indigo-500 transition">
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Background Color</label>
                            <div class="flex items-center gap-3">
                                <input type="color" name="bg_color" x-model="bgColor" class="w-12 h-12 rounded-xl border-none p-1 cursor-pointer">
                                <input type="text" x-model="bgColor" placeholder="#DC2626" class="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono">
                            </div>
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Text Color</label>
                            <div class="flex items-center gap-3">
                                <input type="color" name="text_color" x-model="textColor" class="w-12 h-12 rounded-xl border-none p-1 cursor-pointer">
                                <input type="text" x-model="textColor" placeholder="#FFFFFF" class="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono">
                            </div>
                        </div>


                        <div class="col-span-2 grid grid-cols-3 gap-6 pt-4 border-t border-slate-50">
                            <div>
                                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 text-center">Auto Start</label>
                                <input type="date" name="start_date" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20">
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 text-center">Expires On</label>
                                <input type="date" name="end_date" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20">
                            </div>
                            <div class="flex items-center justify-center pt-4">
                                <label class="flex items-center cursor-pointer group">
                                    <input type="checkbox" name="is_active" value="1" checked class="w-5 h-5 text-indigo-600 rounded-lg border-slate-300 focus:ring-indigo-500">
                                    <span class="ml-2 text-xs font-bold text-slate-600 uppercase tracking-tighter group-hover:text-indigo-600 transition">Publish Live</span>
                                </label>
                            </div>
                             <input type="hidden" name="type" value="info">
                        </div>
                    </div>
                </div>

                <div class="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                    <button type="button" @click="open = false" class="px-6 py-3 text-slate-500 font-bold text-sm hover:text-slate-800 transition">Discard</button>
                    <button type="submit" class="px-10 py-3.5 bg-slate-900 text-white font-bold rounded-[1.25rem] hover:bg-indigo-600 transition shadow-xl shadow-slate-200 transform active:scale-95">Deploy Announcement</button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Edit Modal -->
<div
     x-show="editOpen"
     class="relative z-50"
     style="display: none;"
     x-transition:enter="transition ease-out duration-300"
     x-transition:enter-start="opacity-0"
     x-transition:enter-end="opacity-100"
>
    <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" @click="editOpen = false"></div>
    <div class="fixed inset-0 flex items-center justify-center p-4">
        <div x-show="editOpen" class="bg-white rounded-[2rem] shadow-2xl max-w-2xl w-full overflow-hidden" @click.stop>
            <form :action="'{{ route('admin.announcements.update', ':id') }}'.replace(':id', editAnn.id)" method="POST">
                @csrf
                @method('PUT')
                <div class="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 class="text-lg font-bold text-slate-800 uppercase tracking-tight">Edit Announcement</h3>
                    <button type="button" @click="editOpen = false" class="text-slate-400 hover:text-slate-600 transition"><svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
                </div>

                <div class="p-8 space-y-6">
                    <div class="grid grid-cols-2 gap-6">
                        <div class="col-span-2">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Internal Reference Title</label>
                            <input type="text" name="title" x-model="editAnn.title" required class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition font-medium">
                        </div>
                        <div class="col-span-2">
                             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Announcement Message</label>
                             <textarea name="message" x-model="editAnn.message" rows="2" class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition"></textarea>
                        </div>

                        <div>
                             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Button Text</label>
                             <input type="text" name="button_text" x-model="editAnn.button_text" class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 outline-none focus:border-indigo-500 transition">
                        </div>
                        <div>
                             <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Link URL</label>
                             <input type="text" name="button_url" x-model="editAnn.button_url" class="w-full px-5 py-3.5 rounded-2xl border border-slate-200 outline-none focus:border-indigo-500 transition">
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Background Color</label>
                            <div class="flex items-center gap-3">
                                <input type="color" name="bg_color" x-model="editAnn.bg_color" class="w-12 h-12 rounded-xl border-none p-1 cursor-pointer">
                                <input type="text" x-model="editAnn.bg_color" class="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono">
                            </div>
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Text Color</label>
                            <div class="flex items-center gap-3">
                                <input type="color" name="text_color" x-model="editAnn.text_color" class="w-12 h-12 rounded-xl border-none p-1 cursor-pointer">
                                <input type="text" x-model="editAnn.text_color" class="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono">
                            </div>
                        </div>

                        <div class="col-span-2 grid grid-cols-3 gap-6 pt-4 border-t border-slate-50">
                            <div>
                                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 text-center">Auto Start</label>
                                <input type="date" name="start_date" x-model="editAnn.start_date_formatted" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20">
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 text-center">Expires On</label>
                                <input type="date" name="end_date" x-model="editAnn.end_date_formatted" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20">
                            </div>
                            <div class="flex items-center justify-center pt-4">
                                <label class="flex items-center cursor-pointer group">
                                    <input type="checkbox" name="is_active" value="1" x-model="editAnn.is_active" :checked="editAnn.is_active" class="w-5 h-5 text-indigo-600 rounded-lg border-slate-300 focus:ring-indigo-500">
                                    <span class="ml-2 text-xs font-bold text-slate-600 uppercase tracking-tighter group-hover:text-indigo-600 transition">Publish Live</span>
                                </label>
                            </div>

                             <input type="hidden" name="type" value="info">
                        </div>
                    </div>
                </div>

                <div class="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                    <button type="button" @click="editOpen = false" class="px-6 py-3 text-slate-500 font-bold text-sm hover:text-slate-800 transition">Cancel</button>
                    <button type="submit" class="px-10 py-3.5 bg-slate-900 text-white font-bold rounded-[1.25rem] hover:bg-indigo-600 transition shadow-xl shadow-slate-200 transform active:scale-95">Update Announcement</button>
                </div>
            </form>
        </div>
    </div>
    </div>
</div>
@endsection
