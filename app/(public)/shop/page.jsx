'use client'
import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import ProductCard from "@/components/ProductCard"
import Loading from "@/components/Loading"
import { useSearchParams } from "next/navigation"
import { Check, ChevronDown, SlidersHorizontal, X, Grid3x3, LayoutGrid } from "lucide-react"

function ShopContent() {
    const searchParams = useSearchParams()
    const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR '
    
    // URL Params
    const urlCategory = searchParams.get('category')
    const urlSearch = searchParams.get('search')

    // State
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showFiltersDrawer, setShowFiltersDrawer] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [showSortDropdown, setShowSortDropdown] = useState(false)
    const [showCategorySection, setShowCategorySection] = useState(false)
    const [showPriceSection, setShowPriceSection] = useState(false)
    const ITEMS_PER_PAGE = 24

    // Filter State
    const [selectedCategory, setSelectedCategory] = useState(urlCategory || 'All')
    const [sortOption, setSortOption] = useState('relevant') 
    const [searchQuery, setSearchQuery] = useState(urlSearch || '')
    const [priceRange, setPriceRange] = useState([0, 10000])
    const [viewMode, setViewMode] = useState('grid') // grid | relaxed

    // Fetch Initial Data
    useEffect(() => {
        const initData = async () => {
            setLoading(true)
            try {
                const [catRes, prodRes] = await Promise.all([
                    fetch('/api/categories', { cache: 'no-store' }),
                    fetch('/api/products', { cache: 'no-store' })
                ])
                
                const catData = await catRes.json()
                const prodData = await prodRes.json()

                if (catRes.ok) setCategories(catData.categories || [])
                if (prodRes.ok) setProducts(prodData.products || [])

            } catch (error) {
                console.error("Failed to load shop data", error)
            } finally {
                setLoading(false)
            }
        }
        initData()
    }, []) 

    // Sync URL Params
    useEffect(() => {
        if(urlCategory) setSelectedCategory(urlCategory)
        if(urlSearch) setSearchQuery(urlSearch)
    }, [urlCategory, urlSearch])

    const priceCeiling = useMemo(() => {
        if (!products.length) return 10000
        const numericPrices = products.map(p => Number(p.price) || 0)
        return Math.max(1000, Math.ceil(Math.max(...numericPrices) / 500) * 500)
    }, [products])

    useEffect(() => {
        if (products.length && priceRange[1] === 10000 && priceCeiling !== priceRange[1]) {
            setPriceRange([0, priceCeiling])
        }
    }, [products, priceCeiling, priceRange])

    // Derived State: Filtered & Sorted Products
    const filteredProducts = useMemo(() => {
        let result = [...products]
        const minPrice = Number(priceRange?.[0] ?? 0)
        const maxPrice = Number(priceRange?.[1] ?? Number.MAX_SAFE_INTEGER)

        // Search Filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase()
            result = result.filter(p => p.name.toLowerCase().includes(query))
        }

        // Category Filter
        if (selectedCategory !== 'All') {
            result = result.filter(p => 
                p.category?.id === selectedCategory || 
                p.category?.name === selectedCategory ||
                p.categoryId === selectedCategory
            )
        }

        // Price Filter
        result = result.filter(p => {
            const price = Number(p.price ?? 0)
            return price >= minPrice && price <= maxPrice
        })

        // Sorting
        if (sortOption === 'low-high') {
            result.sort((a, b) => a.price - b.price)
        } else if (sortOption === 'high-low') {
            result.sort((a, b) => b.price - a.price)
        } else if (sortOption === 'newest') {
            result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        }

        return result
    }, [products, selectedCategory, sortOption, searchQuery, priceRange])

    // Pagination
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
    const paginatedProducts = filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

    // Reset Page
    useEffect(() => {
        setCurrentPage(1)
    }, [selectedCategory, sortOption, searchQuery])

    const handleCategoryClick = (catId) => {
        setSelectedCategory(catId === selectedCategory ? 'All' : catId)
    }

    const productGridClass = useMemo(() => {
        return viewMode === 'grid'
            ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    }, [viewMode])

    // Sort Options
    const sortOptions = [
        { label: 'Most relevant', value: 'relevant' },
        { label: 'Price: low to high', value: 'low-high' },
        { label: 'Price: high to low', value: 'high-low' },
        { label: 'Newest', value: 'newest' },
    ]

    const getSortLabel = () => {
        return sortOptions.find(opt => opt.value === sortOption)?.label || 'Most relevant'
    }

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-white"><Loading /></div>

    return (
        <div className="bg-white min-h-screen flex flex-col">
            {/* Main Content Area */}
            <div className="flex-1 max-w-[1800px] mx-auto w-full px-4 lg:px-6 py-6">
                {/* Toolbar */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                    {/* Left Side */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowFiltersDrawer(!showFiltersDrawer)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 bg-white text-sm font-medium text-slate-900 hover:border-slate-900 transition"
                        >
                            <SlidersHorizontal size={16} />
                            <span className="hidden sm:inline">Show filters</span>
                        </button>
                        
                        <span className="text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">{filteredProducts.length}</span> {filteredProducts.length === 1 ? 'Item' : 'Items'}
                        </span>
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-2">
                        {/* View Toggle */}
                        <div className="hidden lg:flex items-center gap-0.5 bg-white rounded-full p-0.5 border border-slate-300">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-full transition ${viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                                title="Grid view"
                            >
                                <Grid3x3 size={16} />
                            </button>
                            <button
                                onClick={() => setViewMode('relaxed')}
                                className={`p-2 rounded-full transition ${viewMode === 'relaxed' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                                title="Relaxed view"
                            >
                                <LayoutGrid size={16} />
                            </button>
                        </div>

                        {/* Sort Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowSortDropdown(!showSortDropdown)}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-full text-sm font-medium text-slate-900 hover:border-slate-900 transition"
                            >
                                <span className="hidden sm:inline">{getSortLabel()}</span>
                                <span className="sm:hidden">Sort</span>
                                <ChevronDown size={16} className={`transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {showSortDropdown && (
                                <>
                                    <div 
                                        className="fixed inset-0 z-40" 
                                        onClick={() => setShowSortDropdown(false)}
                                    />
                                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2">
                                        {sortOptions.map(opt => (
                                            <button
                                                key={opt.value}
                                                onClick={() => {
                                                    setSortOption(opt.value)
                                                    setShowSortDropdown(false)
                                                }}
                                                className={`w-full text-left px-4 py-2.5 text-sm transition flex items-center justify-between ${
                                                    sortOption === opt.value
                                                        ? 'bg-slate-50 text-slate-900 font-medium'
                                                        : 'text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                <span>{opt.label}</span>
                                                {sortOption === opt.value && <Check size={16} />}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Main Grid */}
                <div className="flex gap-6">
                    {/* Sidebar Filters - Desktop */}
                    {showFiltersDrawer && (
                        <aside className="hidden lg:block w-64 flex-shrink-0">
                            <div className="sticky top-32">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
                                    <button
                                        onClick={() => {
                                            setSelectedCategory('All')
                                            setPriceRange([0, priceCeiling])
                                            setSearchQuery('')
                                            setTimeout(() => setShowFiltersDrawer(false), 100)
                                        }}
                                        className="text-sm text-slate-600 hover:text-slate-900 underline transition"
                                    >
                                        Reset
                                    </button>
                                </div>

                                {/* Category Filter */}
                                <div className="mb-6">
                                    <button 
                                        onClick={() => setShowCategorySection(!showCategorySection)}
                                        className="flex items-center justify-between w-full py-3 border-b border-slate-200"
                                    >
                                        <span className="font-medium text-slate-900">Category</span>
                                        <ChevronDown size={18} className={`transition-transform ${showCategorySection ? '' : '-rotate-90'}`} />
                                    </button>
                                    {showCategorySection && (
                                        <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                                            <button
                                                onClick={() => setSelectedCategory('All')}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                                                    selectedCategory === 'All' ? 'bg-slate-100 font-medium' : 'hover:bg-slate-50'
                                                }`}
                                            >
                                                All Products
                                            </button>
                                            {categories.map(cat => (
                                                <button
                                                    key={cat.id}
                                                    onClick={() => setSelectedCategory(cat.id)}
                                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                                                        selectedCategory === cat.id ? 'bg-slate-100 font-medium' : 'hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {cat.name}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Price Filter */}
                                <div className="mb-6">
                                    <button 
                                        onClick={() => setShowPriceSection(!showPriceSection)}
                                        className="flex items-center justify-between w-full py-3 border-b border-slate-200"
                                    >
                                        <span className="font-medium text-slate-900">Price</span>
                                        <ChevronDown size={18} className={`transition-transform ${showPriceSection ? '' : '-rotate-90'}`} />
                                    </button>
                                    {showPriceSection && (
                                        <div className="mt-4 space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1">
                                                    <label className="text-xs text-slate-600 mb-1 block">Min</label>
                                                    <input 
                                                        type="number" 
                                                        min="0" 
                                                        max={priceCeiling}
                                                        value={priceRange[0]} 
                                                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-slate-900"
                                                        placeholder="0"
                                                    />
                                                </div>
                                                <div className="pt-5 text-slate-400">-</div>
                                                <div className="flex-1">
                                                    <label className="text-xs text-slate-600 mb-1 block">Max</label>
                                                    <input 
                                                        type="number" 
                                                        min="0" 
                                                        max={priceCeiling}
                                                        value={priceRange[1]} 
                                                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-slate-900"
                                                        placeholder={priceCeiling.toString()}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </aside>
                    )}

                    {/* Products Grid */}
                    <div className="flex-1">
                        {paginatedProducts.length > 0 ? (
                            <>
                                <div className={`${productGridClass} gap-4 lg:gap-5`}>
                                    {paginatedProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="mt-12 flex items-center justify-center gap-2">
                                        <button 
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="px-4 py-2 rounded-full border border-slate-300 text-sm font-medium disabled:opacity-30 hover:border-slate-900 transition"
                                        >
                                            Previous
                                        </button>
                                        <span className="px-4 text-sm text-slate-600">
                                            Page {currentPage} of {totalPages}
                                        </span>
                                        <button 
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-4 py-2 rounded-full border border-slate-300 text-sm font-medium disabled:opacity-30 hover:border-slate-900 transition"
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-96 text-center">
                                <h3 className="text-xl font-semibold mb-2">No products found</h3>
                                <p className="text-slate-600 mb-6">Try adjusting your filters</p>
                                <button 
                                    onClick={() => {
                                        setSelectedCategory('All')
                                        setPriceRange([0, priceCeiling])
                                        setSearchQuery('')
                                    }} 
                                    className="px-6 py-2 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition"
                                >
                                    Clear filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Filters Drawer */}
            {showFiltersDrawer && (
                <div className="lg:hidden fixed inset-0 z-50 flex items-end">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setShowFiltersDrawer(false)} />
                    <div className="bg-white w-full h-[85vh] rounded-t-2xl relative z-50 flex flex-col">
                        <div className="p-4 border-b flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Filters</h2>
                            <button onClick={() => setShowFiltersDrawer(false)} className="p-2 hover:bg-slate-100 rounded-full">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {/* Categories */}
                            <div>
                                <button 
                                    onClick={() => setShowCategorySection(!showCategorySection)}
                                    className="flex items-center justify-between w-full mb-3"
                                >
                                    <h3 className="font-semibold text-slate-900">Category</h3>
                                    <ChevronDown size={18} className={`transition-transform ${showCategorySection ? '' : '-rotate-90'}`} />
                                </button>
                                {showCategorySection && (
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => setSelectedCategory('All')}
                                            className={`w-full text-left px-4 py-3 rounded-lg border-2 transition ${
                                                selectedCategory === 'All' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'
                                            }`}
                                        >
                                            All Products
                                        </button>
                                        {categories.map(cat => (
                                            <button
                                                key={cat.id}
                                                onClick={() => setSelectedCategory(cat.id)}
                                                className={`w-full text-left px-4 py-3 rounded-lg border-2 transition ${
                                                    selectedCategory === cat.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200'
                                                }`}
                                            >
                                                {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Price */}
                            <div>
                                <button 
                                    onClick={() => setShowPriceSection(!showPriceSection)}
                                    className="flex items-center justify-between w-full mb-3"
                                >
                                    <h3 className="font-semibold text-slate-900">Price</h3>
                                    <ChevronDown size={18} className={`transition-transform ${showPriceSection ? '' : '-rotate-90'}`} />
                                </button>
                                {showPriceSection && (
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1">
                                            <label className="text-xs text-slate-600 mb-1 block">Min</label>
                                            <input 
                                                type="number" 
                                                min="0" 
                                                max={priceCeiling}
                                                value={priceRange[0]} 
                                                onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-slate-900"
                                                placeholder="0"
                                            />
                                        </div>
                                        <div className="pt-5 text-slate-400">-</div>
                                        <div className="flex-1">
                                            <label className="text-xs text-slate-600 mb-1 block">Max</label>
                                            <input 
                                                type="number" 
                                                min="0" 
                                                max={priceCeiling}
                                                value={priceRange[1]} 
                                                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-slate-900"
                                                placeholder={priceCeiling.toString()}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t">
                            <button 
                                onClick={() => setShowFiltersDrawer(false)}
                                className="w-full py-3 bg-slate-900 text-white rounded-full font-medium"
                            >
                                Show {filteredProducts.length} results
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function Shop() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-white"><Loading /></div>}>
            <ShopContent />
        </Suspense>
    )
}
