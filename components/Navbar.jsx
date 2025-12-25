'use client'
import { 
    Search, ShoppingCart, User, LogOut, Settings, Package,
    Heart, Home as HomeIcon, ShoppingBag, Info, Phone, Star,
    X, Loader2, Clock, Image as ImageIcon, ArrowRight
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useSelector } from "react-redux";
import Image from "next/image";
import toast from "react-hot-toast";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Navbar = () => {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    
    // Search States
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const searchRef = useRef(null);
    const searchInputRef = useRef(null);

    // Keyboard shortcut to focus search
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Handle Search Logic
    useEffect(() => {
        const fetchResults = async () => {
            if (searchQuery.length < 2) {
                setSearchResults([]);
                setShowSearchDropdown(false);
                return;
            }
            setIsSearching(true);
            try {
                const res = await fetch(`/api/products/search?q=${encodeURIComponent(searchQuery)}`);
                const data = await res.json();
                setSearchResults(data);
                setShowSearchDropdown(true);
            } catch (error) {
                console.error('Search error:', error);
            } finally {
                setIsSearching(false);
            }
        };

        const debounce = setTimeout(fetchResults, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery]);

    // Handle clicks outside search
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowSearchDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const cartCount = useSelector(state => state.cart.total);
    const wishlistCount = useSelector(state => state.wishlist.total);

    /* ---------- AUTH CHECK ---------- */
    useLayoutEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            try {
                setUser(JSON.parse(userData));
            } catch {
                setUser(null);
            }
        }
        setAuthChecked(true);
    }, []);

    useEffect(() => {
        const checkUser = () => {
            const userData = localStorage.getItem("user");
            setUser(userData ? JSON.parse(userData) : null);
        };

        window.addEventListener("storage", checkUser);
        window.addEventListener("userLogin", checkUser);
        window.addEventListener("userLogout", checkUser);

        return () => {
            window.removeEventListener("storage", checkUser);
            window.removeEventListener("userLogin", checkUser);
            window.removeEventListener("userLogout", checkUser);
        };
    }, []);

    const { settings: siteSettings } = useSiteSettings();


    /* ---------- HANDLERS ---------- */
    const handleLogout = () => {
        // Get user ID before removing user data
        const userStr = localStorage.getItem("user");
        let userId = null;
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                userId = user.id;
            } catch (e) {}
        }
        
        // Remove user data
        localStorage.removeItem("user");
        
        // Clear user-specific addresses
        if (userId) {
            localStorage.removeItem(`addresses_${userId}`);
        }
        
        // Also clear old global address key if it exists
        localStorage.removeItem("gocart_addresses");
        
        setUser(null);
        window.dispatchEvent(new Event("userLogout"));
        toast.success("Logged out successfully");
        router.push("/");
        router.refresh();
        setShowProfileMenu(false);
    };


    return (
        <nav className="relative w-full bg-white shadow-sm border-b border-slate-200">
            <div className="mx-4 sm:mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4 gap-4">

                    {/* LOGO */}
                    <Link href="/" className="flex items-center gap-2 shrink-0">
                        <Image
                            src={siteSettings.siteLogo}
                            alt="Logo"
                            width={120}
                            height={50}
                            className="h-8 sm:h-10 md:h-12 w-auto"
                            priority
                        />
                        <span className="font-semibold uppercase text-xs sm:text-sm md:text-base lg:text-lg whitespace-nowrap">
                            {siteSettings.siteTitlePart1}
                            <span style={{ color: siteSettings.siteTitleColor2 }}>
                                {siteSettings.siteTitlePart2}
                            </span>
                        </span>
                    </Link>

                    {/* DESKTOP NAV LINKS */}
                    <div className="hidden lg:flex items-center gap-6 text-slate-600 text-sm">
                        <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                        <Link href="/shop" className="hover:text-slate-900 transition-colors">Shop</Link>
                        <Link href="/about" className="hover:text-slate-900 transition-colors">About</Link>
                        <Link href="/contact" className="hover:text-slate-900 transition-colors">Contact</Link>
                    </div>

                    {/* DESKTOP SEARCH */}
                    <div className="hidden md:block flex-1 max-w-md relative" ref={searchRef}>
                        <form 
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (searchQuery.trim()) {
                                    router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                                    setShowSearchDropdown(false);
                                }
                            }}
                            className="relative flex items-center bg-white border-2 border-slate-200 focus-within:border-blue-500 rounded-full overflow-hidden transition-all h-11"
                        >
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => searchQuery.length >= 2 && setShowSearchDropdown(true)}
                                placeholder="Search products..."
                                className="flex-1 bg-transparent border-none outline-none px-4 text-sm text-slate-800 placeholder:text-slate-400"
                                suppressHydrationWarning
                            />
                            
                            <div className="flex items-center gap-1 pr-1">
                                {searchQuery && (
                                    <button 
                                        type="button" 
                                        onClick={() => setSearchQuery('')}
                                        className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                                    >
                                        <X className="size-4" />
                                    </button>
                                )}
                                
                                <button 
                                    type="submit"
                                    className="bg-[#f97316] hover:bg-[#ea580c] text-white p-2 rounded-full transition-all active:scale-95 shadow-md shadow-orange-500/10"
                                >
                                    {isSearching ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <Search className="size-4" />
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Search Results Dropdown */}
                        {showSearchDropdown && (
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-[140%] mt-4 bg-white rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.15)] border border-slate-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 slide-in-from-top-4 duration-300">
                                <div className="max-h-[75vh] overflow-y-auto custom-scrollbar p-3">
                                    {searchResults.length > 0 ? (
                                        <>
                                            <div className="px-4 py-3 flex items-center justify-between border-b border-slate-50">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Search Results</span>
                                                <span className="text-[10px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{searchResults.length} items found</span>
                                            </div>
                                            <div className="grid grid-cols-1 gap-1 mt-2">
                                                {searchResults.map((product) => (
                                                    <button
                                                        key={product.id}
                                                        onClick={() => {
                                                            router.push(`/product/${product.id}`);
                                                            setShowSearchDropdown(false);
                                                        }}
                                                        className="w-full group flex items-center gap-4 p-3 hover:bg-slate-50 rounded-2xl transition-all text-left border border-transparent hover:border-slate-100"
                                                    >
                                                        <div className="relative size-16 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 shadow-sm transition-transform group-hover:scale-105">
                                                            {product.images?.[0] ? (
                                                                <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                                                            ) : (
                                                                <ImageIcon className="size-full p-4 text-slate-300" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wide mb-0.5">{product.category?.name || 'Item'}</p>
                                                            <h4 className="text-[15px] font-bold text-slate-800 truncate mb-1 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{product.name}</h4>
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-base font-bold text-slate-900">${product.price.toLocaleString()}</span>
                                                                {product.mrp > product.price && (
                                                                    <span className="text-xs text-slate-400 line-through decoration-slate-300">${product.mrp.toLocaleString()}</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                                            <ArrowRight className="size-5 text-blue-600" />
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                            <div className="px-2 pt-4 pb-2">
                                                <button 
                                                    onClick={() => {
                                                        router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                                                        setShowSearchDropdown(false);
                                                    }}
                                                    className="w-full p-4 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-slate-200 uppercase tracking-wide"
                                                >
                                                    View all products
                                                    <ArrowRight className="size-4" />
                                                </button>
                                            </div>
                                        </>
                                    ) : isSearching ? (
                                        <div className="py-16 text-center">
                                            <Loader2 className="size-10 animate-spin text-slate-200 mx-auto mb-4" />
                                            <p className="text-sm font-medium text-slate-400 uppercase tracking-wide">Searching our collection...</p>
                                        </div>
                                    ) : (
                                        <div className="py-16 text-center">
                                            <Search className="size-10 text-slate-200 mx-auto mb-4" />
                                            <h3 className="text-lg font-bold text-slate-800">No matching items</h3>
                                            <p className="text-sm text-slate-400 mt-2">Try a different keyword or browse categories</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ICONS */}
                    <div className="flex items-center gap-4">
                        <Link href="/wishlist" className="relative">
                            <Heart size={20} />
                            {wishlistCount > 0 && (
                                <span className="absolute -top-1 -right-1 text-[9px] bg-rose-500 text-white rounded-full size-4 flex items-center justify-center">
                                    {wishlistCount}
                                </span>
                            )}
                        </Link>

                        <Link href="/cart" className="relative">
                            <ShoppingCart size={20} />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 text-[9px] bg-slate-600 text-white rounded-full size-4 flex items-center justify-center">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Wait for mount to avoid hydration mismatch */}
                        {authChecked ? (
                            user ? (
                                <div className="relative">
                                    <button 
                                        onClick={() => setShowProfileMenu(!showProfileMenu)} 
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-full hover:bg-slate-200 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                                    >
                                        <User size={16} />
                                        <span className="max-sm:hidden">{user.name?.split(' ')[0] || 'Profile'}</span>
                                    </button>

                                    {/* Profile Dropdown Menu */}
                                    {showProfileMenu && (
                                        <>
                                            {/* Backdrop to close menu */}
                                            <div 
                                                className="fixed inset-0 z-40" 
                                                onClick={() => setShowProfileMenu(false)}
                                            />
                                            
                                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                                                {/* User Info Header */}
                                                <div className="px-4 py-3 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                                                    <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                                                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                                </div>

                                                {/* Menu Items */}
                                                <div className="py-2">
                                                    <Link 
                                                        href="/profile" 
                                                        onClick={() => setShowProfileMenu(false)}
                                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                                    >
                                                        <User size={16} className="text-slate-500" />
                                                        <span>My Profile</span>
                                                    </Link>

                                                    <Link 
                                                        href="/orders" 
                                                        onClick={() => setShowProfileMenu(false)}
                                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                                    >
                                                        <Package size={16} className="text-slate-500" />
                                                        <span>My Orders</span>
                                                    </Link>

                                                    <Link 
                                                        href="/reviews" 
                                                        onClick={() => setShowProfileMenu(false)}
                                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                                    >
                                                        <Star size={16} className="text-slate-500" />
                                                        <span>My Reviews</span>
                                                    </Link>

                                                    <Link 
                                                        href="/wishlist" 
                                                        onClick={() => setShowProfileMenu(false)}
                                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                                    >
                                                        <Heart size={16} className="text-slate-500" />
                                                        <span>My Wishlist</span>
                                                    </Link>

                                                    <Link 
                                                        href="/settings" 
                                                        onClick={() => setShowProfileMenu(false)}
                                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                                    >
                                                        <Settings size={16} className="text-slate-500" />
                                                        <span>Settings</span>
                                                    </Link>
                                                </div>

                                                {/* Logout Button */}
                                                <div className="border-t border-slate-200 p-2">
                                                    <button 
                                                        onClick={handleLogout}
                                                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-sm hover:shadow-md"
                                                    >
                                                        <LogOut size={16} />
                                                        <span>Logout</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <Link 
                                    href="/login" 
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-full hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                                >
                                    <User size={16} />
                                    <span className="max-sm:hidden">Login</span>
                                </Link>
                            )
                        ) : (
                            // Render a placeholder or login button to match server HTML as much as possible, 
                            // or ideally render nothing if we want to hide until auth check.
                             <div className="w-20 h-9 bg-slate-100 rounded-full animate-pulse" />
                        )}
                    </div>
                </div>
            </div>

            {/* MOBILE SEARCH */}
            <div className="md:hidden px-4 pb-3 bg-white relative">
                <form 
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (searchQuery.trim()) {
                            router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                            setShowSearchDropdown(false);
                        }
                    }}
                    className="relative flex items-center bg-slate-50 border border-slate-200 rounded-full overflow-hidden h-12"
                >
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => searchQuery.length >= 2 && setShowSearchDropdown(true)}
                        placeholder="Search products..."
                        className="flex-1 bg-transparent border-none outline-none px-4 text-sm text-slate-800"
                        suppressHydrationWarning
                    />
                    <button type="submit" className="p-3 text-slate-400">
                        <Search size={18} />
                    </button>
                </form>

                {/* Mobile Search Results Dropdown */}
                {showSearchDropdown && searchResults.length > 0 && (
                    <div className="absolute top-full left-4 right-4 mt-1 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-[60] p-2">
                        <div className="max-h-[60vh] overflow-y-auto space-y-2">
                            {searchResults.map((product) => (
                                <button
                                    key={product.id}
                                    onClick={() => {
                                        router.push(`/product/${product.id}`);
                                        setShowSearchDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition-all text-left border-b border-slate-50 last:border-0"
                                >
                                    <div className="relative size-12 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                                        {product.images?.[0] ? (
                                            <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                                        ) : (
                                            <ImageIcon className="size-full p-3 text-slate-300" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[10px] text-blue-500 font-bold uppercase truncate">{product.category?.name || 'Item'}</p>
                                        <h4 className="text-sm font-bold text-slate-800 truncate">{product.name}</h4>
                                        <span className="text-sm font-extrabold text-slate-900">${product.price}</span>
                                    </div>
                                </button>
                            ))}
                            <button 
                                onClick={() => {
                                    router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                                    setShowSearchDropdown(false);
                                }}
                                className="w-full p-3 text-sm font-bold text-white bg-slate-900 rounded-xl"
                            >
                                View all results
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
