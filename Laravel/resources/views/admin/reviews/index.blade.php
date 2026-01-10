@extends('layouts.admin')

@section('content')
<div class="space-y-8" x-data="{ selectedReviews: [] }">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Customer Reviews</h1>
            <p class="text-slate-500 text-sm">Manage product ratings and feedback</p>
        </div>
        <div class="flex gap-3">
             <form action="{{ route('admin.reviews.index') }}" method="GET" class="relative">
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Search reviews..." class="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-64 text-sm transition shadow-sm">
                <svg class="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </form>
        </div>
    </div>

    <!-- Filters & Bulk Actions -->
    <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex gap-2 overflow-x-auto pb-2">
            <a href="{{ route('admin.reviews.index') }}"
               class="px-4 py-2 rounded-xl text-sm font-bold transition {{ !request('status') ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
               All Reviews
            </a>
            <a href="{{ route('admin.reviews.index', ['status' => 'pending']) }}"
               class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'pending' ? 'bg-amber-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
               Pending Approval
            </a>
            <a href="{{ route('admin.reviews.index', ['status' => 'approved']) }}"
               class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'approved' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
               Approved
            </a>
        </div>

        <div x-show="selectedReviews.length > 0" x-cloak class="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100 animate-in fade-in slide-in-from-top-2">
            <span class="text-indigo-700 text-sm font-bold"><span x-text="selectedReviews.length"></span> selected</span>
            <div class="h-4 w-px bg-indigo-200 mx-2"></div>
            <form action="{{ route('admin.reviews.bulk-approve') }}" method="POST" class="inline">
                @csrf
                <template x-for="id in selectedReviews" :key="id">
                    <input type="hidden" name="review_ids[]" :value="id">
                </template>
                <button type="submit" class="text-emerald-600 text-sm font-bold hover:underline">Approve All</button>
            </form>
            <form action="{{ route('admin.reviews.bulk-delete') }}" method="POST" class="inline" onsubmit="return confirm('Delete selected reviews?')">
                @csrf
                <template x-for="id in selectedReviews" :key="id">
                    <input type="hidden" name="review_ids[]" :value="id">
                </template>
                <button type="submit" class="text-red-600 text-sm font-bold hover:underline">Delete All</button>
            </form>
        </div>
    </div>

    <!-- Reviews Table -->
    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-slate-400 text-xs uppercase tracking-widest bg-slate-50/50">
                        <th class="px-8 py-5">
                            <input type="checkbox" @change="if($el.checked) { selectedReviews = @json($reviews->pluck('id')) } else { selectedReviews = [] }" class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500">
                        </th>
                        <th class="px-8 py-5 font-bold">Product</th>
                        <th class="px-8 py-5 font-bold">User</th>
                        <th class="px-8 py-5 font-bold">Rating</th>
                        <th class="px-8 py-5 font-bold">Comment</th>
                        <th class="px-8 py-5 font-bold">Status</th>
                        <th class="px-8 py-5 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($reviews as $review)
                        <tr class="hover:bg-slate-50 transition group">
                            <td class="px-8 py-5">
                                <input type="checkbox" :value="{{ $review->id }}" x-model="selectedReviews" class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500">
                            </td>
                            <td class="px-8 py-5">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                                         @php
                                            $images = is_string($review->product->images) ? json_decode($review->product->images) : $review->product->images;
                                            $firstImage = $images[0] ?? 'logo.png';
                                         @endphp
                                        <img src="{{ Str::startsWith($firstImage, '/') ? $firstImage : asset('uploads/' . $firstImage) }}" class="w-full h-full object-cover">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="font-bold text-slate-800 text-sm truncate max-w-[150px]">{{ $review->product->name }}</p>
                                    </div>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                <div class="flex flex-col">
                                    <span class="font-bold text-slate-800 text-sm">{{ $review->user->name ?? 'Guest' }}</span>
                                    <span class="text-slate-400 text-xs truncate max-w-[120px]">{{ $review->user->email ?? '' }}</span>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                <div class="flex items-center gap-1">
                                    @for($i = 1; $i <= 5; $i++)
                                        <svg class="w-4 h-4 {{ $i <= $review->rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200' }}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>
                                    @endfor
                                </div>
                            </td>
                            <td class="px-8 py-5 text-sm text-slate-600 italic">
                                "{{ Str::limit($review->comment, 40) }}"
                            </td>
                            <td class="px-8 py-5">
                                <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider {{ $review->is_approved ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100' }}">
                                    {{ $review->is_approved ? 'Approved' : 'Pending' }}
                                </span>
                            </td>
                            <td class="px-8 py-5 text-right">
                                <div class="flex items-center justify-end gap-2">
                                    @if(!$review->is_approved)
                                        <form action="{{ route('admin.reviews.approve', $review->id) }}" method="POST">
                                            @csrf
                                            <button type="submit" class="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition" title="Approve">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                                            </button>
                                        </form>
                                    @endif
                                    <a href="{{ route('admin.reviews.show', $review->id) }}" class="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                                    </a>
                                    <form action="{{ route('admin.reviews.destroy', $review->id) }}" method="POST" onsubmit="return confirm('Delete review?')">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition">
                                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="p-20 text-center text-slate-400">
                                <div class="flex flex-col items-center">
                                    <svg class="w-12 h-12 text-slate-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>
                                    <p class="font-bold text-slate-800">No reviews found</p>
                                    <p class="text-sm">When customers leave reviews, they will appear here</p>
                                </div>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <!-- Pagination -->
        @if($reviews->hasPages())
            <div class="p-6 border-t border-slate-50">
                {{ $reviews->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
