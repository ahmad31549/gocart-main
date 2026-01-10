<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ $siteSettings->metaTitle ?? 'ROYAL&LUXURY DECORE' }}</title>
    <meta name="description" content="{{ $siteSettings->metaDescription ?? '' }}">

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
    </style>
</head>
<body class="antialiased bg-slate-50">
    <!-- Announcement Bar -->
    @if($announcement)
    <div style="background-color: {{ $announcement->bg_color ?? '#dc2626' }}; color: {{ $announcement->text_color ?? '#ffffff' }};" class="py-2.5 text-center text-sm font-bold tracking-tight shadow-sm z-50 relative">
        <div class="container mx-auto px-4 flex items-center justify-center gap-2">
            <span>{{ $announcement->message }}</span>
            @if($announcement->button_text)
                <a href="{{ $announcement->button_url }}" class="ml-2 px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg transition-colors underline decoration-white/30 underline-offset-4">{{ $announcement->button_text }}</a>
            @endif
        </div>
    </div>
    @endif

    <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <nav class="container mx-auto px-4 h-16 flex items-center justify-between" x-data="{ mobileMenuOpen: false }">
            <!-- Logo -->
            <div class="flex items-center">
                <a href="/" class="flex items-center space-x-2">
                    @if($siteSettings && $siteSettings->siteLogo)
                        <img src="{{ asset('uploads/' . $siteSettings->siteLogo) }}" alt="Logo" class="h-10 w-auto">
                    @else
                        <span class="text-xl font-bold tracking-tight">
                            <span style="color: {{ $siteSettings->siteTitleColor1 ?? '#1e293b' }}">{{ $siteSettings->siteTitlePart1 ?? 'ROYAL&LUXURY' }}</span>
                            <span style="color: {{ $siteSettings->siteTitleColor2 ?? '#dc2626' }}">{{ $siteSettings->siteTitlePart2 ?? 'DECORE' }}</span>
                        </span>
                    @endif
                </a>
            </div>

            <!-- Desktop Menu -->
            <div class="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
                <a href="/" class="hover:text-red-600 transition-colors">Home</a>
                <a href="/shop" class="hover:text-red-600 transition-colors">Shop</a>
                <a href="/about" class="hover:text-red-600 transition-colors">About</a>
                <a href="/contact" class="hover:text-red-600 transition-colors">Contact</a>
            </div>

            <!-- Icons -->
            <div class="flex items-center space-x-5">
                <button class="text-slate-600 hover:text-red-600 transition-colors">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                </button>
                <a href="/cart" class="text-slate-600 hover:text-red-600 transition-colors relative">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                    <span class="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">0</span>
                </a>
                <a href="/login" class="text-slate-600 hover:text-red-600 transition-colors">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                </a>

                <!-- Mobile Menu Toggle -->
                <button @click="mobileMenuOpen = !mobileMenuOpen" class="md:hidden text-slate-600">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/></svg>
                </button>
            </div>

            <!-- Mobile Menu -->
            <div x-show="mobileMenuOpen"
                 x-transition:enter="transition ease-out duration-200"
                 x-transition:enter-start="opacity-0 -translate-y-4"
                 x-transition:enter-end="opacity-100 translate-y-0"
                 class="absolute top-16 left-0 w-full bg-white border-b border-slate-200 shadow-lg p-4 md:hidden">
                <div class="flex flex-col space-y-4 font-medium">
                    <a href="/" class="text-slate-600">Home</a>
                    <a href="/shop" class="text-slate-600">Shop</a>
                    <a href="/about" class="text-slate-600">About</a>
                    <a href="/contact" class="text-slate-600">Contact</a>
                </div>
            </div>
        </nav>
    </header>

    <main>
        @yield('content')
    </main>

    <!-- Footer -->
    <footer class="bg-slate-900 text-slate-400 py-16 mt-20">
        <div class="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
            <!-- Brand -->
            <div class="space-y-6">
                <h2 class="text-xl font-bold text-white">
                    <span style="color: {{ $siteSettings->siteTitleColor1 ?? '#ffffff' }}">{{ $siteSettings->siteTitlePart1 ?? 'ROYAL&LUXURY' }}</span>
                    <span style="color: {{ $siteSettings->siteTitleColor2 ?? '#dc2626' }}">{{ $siteSettings->siteTitlePart2 ?? 'DECORE' }}</span>
                </h2>
                <p class="text-sm leading-relaxed">
                    {{ $footerData->description ?? 'Premium luxury home decor for your elegant living space.' }}
                </p>
                <div class="flex space-x-4">
                    <!-- Social icons -->
                </div>
            </div>

            <!-- Links 1 -->
            <div>
                <h3 class="text-white font-semibold mb-6 uppercase text-sm tracking-wider">{{ $footerData->col1Title ?? 'Products' }}</h3>
                <ul class="space-y-4 text-sm">
                    <!-- Dynamic links -->
                </ul>
            </div>

            <!-- Links 2 -->
            <div>
                <h3 class="text-white font-semibold mb-6 uppercase text-sm tracking-wider">{{ $footerData->col2Title ?? 'Information' }}</h3>
                <ul class="space-y-4 text-sm">
                    <li><a href="/about" class="hover:text-white transition-colors">About Us</a></li>
                    <li><a href="/contact" class="hover:text-white transition-colors">Contact</a></li>
                    <li><a href="/privacy" class="hover:text-white transition-colors">Privacy Policy</a></li>
                </ul>
            </div>

            <!-- Contact -->
            <div>
                <h3 class="text-white font-semibold mb-6 uppercase text-sm tracking-wider">{{ $footerData->col3Title ?? 'Contact' }}</h3>
                <ul class="space-y-4 text-sm">
                    @if($footerData && $footerData->contactPhone)
                    <li class="flex items-center space-x-3">
                        <svg class="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                        <span>{{ $footerData->contactPhone }}</span>
                    </li>
                    @endif
                    @if($footerData && $footerData->contactEmail)
                    <li class="flex items-center space-x-3">
                        <svg class="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                        <span>{{ $footerData->contactEmail }}</span>
                    </li>
                    @endif
                </ul>
            </div>
        </div>

        <div class="container mx-auto px-4 mt-16 pt-8 border-t border-slate-800 text-center text-xs">
            {{ $footerData->copyright ?? '© 2025 ROYAL&LUXURY DECORE' }}
        </div>
    </footer>

    <!-- WhatsApp Button -->
    <a href="https://wa.me/{{ $siteSettings->whatsappNumber ?? '' }}" class="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-50">
        <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.246 2.248 3.484 5.232 3.484 8.412-.003 6.557-5.338 11.892-11.893 11.892-1.995-.001-3.956-.5-5.706-1.447L0 24zm6.577-3.951c1.554.921 3.328 1.408 5.132 1.409 5.564 0 10.09-4.526 10.092-10.093 0-2.697-1.05-5.231-2.956-7.139-1.905-1.906-4.437-2.956-7.136-2.956-5.566 0-10.092 4.526-10.094 10.092-.001 1.815.485 3.593 1.408 5.155l-1.01 3.689 3.764-1.057zm12.115-7.443c-.33-.165-1.951-.963-2.253-1.074-.303-.11-.523-.165-.742.165-.219.33-.848 1.074-1.04 1.294-.191.22-.383.247-.713.082-.33-.164-1.393-.513-2.653-1.637-.98-.874-1.641-1.953-1.833-2.282-.192-.33-.021-.508.143-.671.147-.147.33-.384.495-.577.165-.192.219-.329.33-.548.11-.219.055-.411-.028-.576-.082-.164-.742-1.785-1.016-2.443-.268-.642-.516-.554-.742-.554h-.63c-.22 0-.576.082-.879.411-.303.33-1.154 1.126-1.154 2.744 0 1.619 1.182 3.184 1.346 3.404.164.22 2.325 3.551 5.631 4.979.786.34 1.401.543 1.88.697.79.251 1.509.215 2.078.13.634-.094 1.951-.797 2.225-1.566.275-.769.275-1.428.192-1.566-.083-.137-.303-.219-.632-.384z"/></svg>
    </a>
</body>
</html>
