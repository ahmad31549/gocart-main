<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>Admin Dashboard - ROYAL&LUXURY DECORE</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Scripts and Styles -->
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <script defer src="https://unpkg.com/alpinejs@3.x.x/dist/cdn.min.js"></script>

    <style>
        body {
            font-family: 'Outfit', sans-serif;
        }
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
    </style>
</head>
<body class="antialiased bg-slate-50">
    <div class="flex h-screen overflow-hidden bg-slate-50" x-data="{ sidebarOpen: false, isMobile: window.innerWidth < 1024 }" x-init="window.addEventListener('resize', () => { isMobile = window.innerWidth < 1024 }); $watch('isMobile', value => { if(!value) sidebarOpen = true })" x-cloak>

        <!-- Mobile Sidebar Overlay -->
        <div
            x-show="isMobile && sidebarOpen"
            class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm transition-opacity lg:hidden"
            @click="sidebarOpen = false"
            x-transition:enter="transition ease-out duration-300"
            x-transition:enter-start="opacity-0"
            x-transition:enter-end="opacity-100"
            x-transition:leave="transition ease-in duration-200"
            x-transition:leave-start="opacity-100"
            x-transition:leave-end="opacity-0"
        ></div>

        <!-- Sidebar -->
        <aside
            :class="{
                'translate-x-0 !w-72': sidebarOpen && isMobile,
                '-translate-x-full': !sidebarOpen && isMobile,
                'w-72': sidebarOpen && !isMobile,
                'w-20': !sidebarOpen && !isMobile
            }"
            class="fixed inset-y-0 left-0 z-50 bg-white text-slate-500 flex flex-col transition-all duration-300 ease-in-out border-r border-slate-200 lg:static lg:translate-x-0 shadow-[20px_0_40px_rgba(0,0,0,0.02)]"
        >
            <!-- Sidebar Header -->
            <div class="h-20 flex items-center px-6 border-b border-slate-100 shrink-0 justify-between">
                <div class="flex items-center gap-4 min-w-0">
                    <div class="h-10 w-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white shrink-0 shadow-xl shadow-slate-200">
                        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
                    </div>
                    <div x-show="sidebarOpen || isMobile" class="flex flex-col truncate transition-opacity duration-300">
                        <span class="text-slate-800 font-black text-xs uppercase tracking-tight">Admin Console</span>
                        <span class="text-slate-400 text-[9px] font-bold uppercase tracking-widest mt-0.5">Control Panel</span>
                    </div>
                </div>

                <!-- Mobile Close Button -->
                <button @click="sidebarOpen = false" class="lg:hidden p-2 text-slate-400 hover:text-slate-600">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>

            <!-- Navigation -->
            <nav class="flex-1 overflow-y-auto py-8 space-y-1.5 px-4 scrollbar-hide">
                @php
                    $menuItems = [
                        ['url' => '/admin', 'label' => 'Overview', 'icon' => 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'],
                        ['url' => '/admin/announcements', 'label' => 'Broadcasting', 'icon' => 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z'],
                        ['url' => '/admin/banners', 'label' => 'Advertising', 'icon' => 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'],
                        ['url' => '/admin/products', 'label' => 'Inventory', 'icon' => 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'],
                        ['url' => '/admin/categories', 'label' => 'Collections', 'icon' => 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z'],
                        ['url' => '/admin/orders', 'label' => 'Transactions', 'icon' => 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z'],
                        ['url' => route('admin.reviews.index'), 'label' => 'Feedback', 'icon' => 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'],
                    ];
                @endphp

                @foreach($menuItems as $item)
                    <a href="{{ $item['url'] }}"
                       class="flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group {{ request()->is(ltrim($item['url'], '/').'*') ? 'text-indigo-600 bg-indigo-50/50' : 'hover:bg-slate-50 text-slate-500 hover:text-slate-900 border border-transparent hover:border-slate-100' }}">
                        <svg class="h-5 w-5 shrink-0 transition {{ request()->is(ltrim($item['url'], '/').'*') ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-900' }}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="{{ $item['icon'] }}"/></svg>
                        <span x-show="sidebarOpen || isMobile" class="font-black text-[10px] uppercase tracking-widest whitespace-nowrap">{{ $item['label'] }}</span>
                    </a>
                @endforeach

                <div class="pt-6 pb-2 px-4">
                    <div class="h-px bg-slate-100 w-full" x-show="sidebarOpen || isMobile"></div>
                    <p x-show="sidebarOpen || isMobile" class="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] mt-6 ml-1 mb-2">Systems</p>
                </div>

                @php
                    $systemItems = [
                        ['url' => route('admin.users.index'), 'label' => 'User Mgmt', 'icon' => 'M12 4.354a4 4 0 110 15.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z'],
                        ['url' => '/admin/settings', 'label' => 'Configuration', 'icon' => 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'],
                    ];
                @endphp

                @foreach($systemItems as $item)
                    <a href="{{ $item['url'] }}"
                       class="flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group {{ request()->is(ltrim($item['url'], '/').'*') ? 'text-indigo-600 bg-indigo-50/50' : 'hover:bg-slate-50 text-slate-500 hover:text-slate-900 border border-transparent hover:border-slate-100' }}">
                        <svg class="h-5 w-5 shrink-0 transition {{ request()->is(ltrim($item['url'], '/').'*') ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-900' }}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="{{ $item['icon'] }}"/></svg>
                        <span x-show="sidebarOpen || isMobile" class="font-black text-[10px] uppercase tracking-widest whitespace-nowrap">{{ $item['label'] }}</span>
                    </a>
                @endforeach
            </nav>

            <!-- Sidebar Footer -->
            <div class="p-6 border-t border-slate-100" x-show="sidebarOpen || isMobile">
                <form action="{{ route('admin.logout') }}" method="POST">
                    @csrf
                    <button class="w-full flex items-center justify-center gap-3 px-4 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                        Logout
                    </button>
                </form>
            </div>
        </aside>

        <!-- Main Content -->
        <div class="flex-1 flex flex-col min-w-0 overflow-hidden relative">
            <!-- Navbar -->
            <header class="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 sm:px-10 shrink-0 z-30">
                <div class="flex items-center gap-6">
                    <button @click="sidebarOpen = !sidebarOpen" class="p-2.5 rounded-2xl hover:bg-slate-50 transition-all text-slate-800 border border-slate-200 shadow-sm active:scale-90 bg-white">
                        <svg class="h-6 w-6" :class="{'rotate-90': sidebarOpen \u0026\u0026 isMobile}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16"/></svg>
                    </button>
                    <div class="hidden sm:block">
                        <h2 class="text-slate-800 font-black text-lg uppercase tracking-tight leading-none">Console Overview</h2>
                        <p class="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-1.5">System Status: <span class="text-emerald-500">Operational</span></p>
                    </div>
                </div>

                <div class="flex items-center gap-2 sm:gap-6">
                    <a href="/" target="_blank" class="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-100 transition shadow-sm border border-indigo-100">
                        Live Store
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                    </a>
                    <div class="flex items-center gap-3 pl-3 sm:pl-6 border-l border-slate-100">
                        <div class="h-10 w-10 sm:h-12 sm:w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-200">
                            A
                        </div>
                        <div class="hidden lg:block text-left">
                            <p class="text-xs font-black text-slate-800 leading-none">System Admin</p>
                            <p class="text-[10px] font-bold text-emerald-500 uppercase mt-1">Status: Online</p>
                        </div>
                    </div>
                </div>
            </header>

            <main class="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50/50 scrollbar-hide relative">
                <!-- Content background decoration -->
                <div class="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <div class="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

                @if(session('success'))
                    <div class="mb-8 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top duration-500 shadow-sm">
                        <div class="h-8 w-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-200 shrink-0">
                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
                        </div>
                        <span class="font-bold text-sm">{{ session('success') }}</span>
                    </div>
                @endif

                @yield('content')
            </main>
        </div>
    </div>

</body>
</html>
