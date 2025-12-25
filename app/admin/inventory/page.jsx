'use client'
import { useEffect, useState } from "react"
import Loading from "@/components/Loading"
import { 
    PackageIcon, AlertTriangleIcon, SearchIcon, 
    SaveIcon, XIcon, WarehouseIcon, CheckCircleIcon,
    AlertCircleIcon, TrendingDownIcon, DollarSignIcon,
    ChevronLeftIcon, ChevronRightIcon
} from "lucide-react"
import Image from "next/image"
import { toast } from "react-hot-toast"

const ITEMS_PER_PAGE = 20

export default function InventoryPage() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR '
    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [summary, setSummary] = useState(null)
    const [filter, setFilter] = useState('all') // all, low, out
    const [search, setSearch] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    
    // Quick Edit State
    const [editingId, setEditingId] = useState(null)
    const [editValue, setEditValue] = useState(0)

    useEffect(() => {
        fetchInventory()
    }, [])

    const fetchInventory = async () => {
        try {
            const res = await fetch('/api/admin/inventory')
            const json = await res.json()
            if (res.ok) {
                setProducts(json.products)
                setSummary(json.summary)
            }
        } catch (error) {
            toast.error("Failed to load inventory")
        } finally {
            setLoading(false)
        }
    }

    const handleSaveStock = async (id) => {
        try {
            const res = await fetch('/api/admin/inventory', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    productId: id, 
                    newStock: editValue 
                })
            })
            
            if (res.ok) {
                toast.success("Stock updated")
                setEditingId(null)
                fetchInventory() // Refresh to update summary/sort
            } else {
                toast.error("Failed update")
            }
        } catch (error) {
            toast.error("Error updating stock")
        }
    }

    const startEditing = (product) => {
        setEditingId(product.id)
        setEditValue(product.stockQuantity)
    }

    // Filter Logic
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                              p.category?.name.toLowerCase().includes(search.toLowerCase());
        
        let matchesFilter = true;
        if (filter === 'low') matchesFilter = p.stockQuantity <= p.lowStockThreshold && p.stockQuantity > 0;
        if (filter === 'out') matchesFilter = p.stockQuantity === 0;

        return matchesSearch && matchesFilter;
    });

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
    const paginatedProducts = filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

    useEffect(() => {
        setCurrentPage(1)
    }, [filter, search])

    if (loading) return <Loading />

    return (
        <div className="flex flex-col gap-8 pb-10">
            
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                        <WarehouseIcon className="text-indigo-600" /> Inventory
                    </h1>
                    <p className="text-slate-500 mt-1">Real-time stock management and tracking.</p>
                </div>
                <button 
                    onClick={fetchInventory} 
                    className="text-sm bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50"
                >
                    Refresh Data
                </button>
            </div>

            {/* Summary Cards */}
            {summary && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <SummaryCard 
                        title="Total Items" 
                        value={summary.totalItems} 
                        icon={PackageIcon} 
                        color="blue" 
                    />
                     <SummaryCard 
                        title="Total Stock Value" 
                        value={`${currency}${summary.inventoryValue.toLocaleString()}`} 
                        icon={DollarSignIcon} 
                        color="purple" 
                    />
                    <SummaryCard 
                        title="Low Stock Warning" 
                        value={summary.lowStockCount} 
                        subtext="Items below threshold"
                        icon={AlertTriangleIcon} 
                        color="orange"
                        onClick={() => setFilter('low')}
                        active={filter === 'low'}
                    />
                    <SummaryCard 
                        title="Out of Stock" 
                        value={summary.outOfStockCount} 
                        subtext="Restock immediately"
                        icon={AlertCircleIcon} 
                        color="red"
                        onClick={() => setFilter('out')}
                        active={filter === 'out'}
                    />
                </div>
            )}

            {/* Main Inventory Table Card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                
                {/* Toolbar */}
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50">
                    <div className="flex gap-2">
                         <FilterButton label="All Items" active={filter === 'all'} onClick={() => setFilter('all')} />
                         <FilterButton label="Low Stock" active={filter === 'low'} onClick={() => setFilter('low')} count={summary?.lowStockCount} color="orange" />
                         <FilterButton label="Out of Stock" active={filter === 'out'} onClick={() => setFilter('out')} count={summary?.outOfStockCount} color="red" />
                    </div>

                    <div className="relative w-full sm:w-64">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search product, category..." 
                            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-medium">Product</th>
                                <th className="px-6 py-4 font-medium">Category</th>
                                <th className="px-6 py-4 font-medium text-center">Unit Price</th>
                                <th className="px-6 py-4 font-medium text-center">Current Stock</th>
                                <th className="px-6 py-4 font-medium text-center">Status</th>
                                <th className="px-6 py-4 font-medium text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {paginatedProducts.map((p) => {
                                const isEditing = editingId === p.id;
                                const isLow = p.stockQuantity <= p.lowStockThreshold && p.stockQuantity > 0;
                                const isOut = p.stockQuantity === 0;

                                let imageUrl = null;
                                if (p.images) {
                                  try {
                                    const imgs = typeof p.images === 'string' ? JSON.parse(p.images) : p.images;
                                    imageUrl = Array.isArray(imgs) ? imgs[0] : imgs;
                                  } catch (e) {}
                                }

                                return (
                                    <tr key={p.id} className={`hover:bg-slate-50 transition-colors ${isOut ? 'bg-red-50/30' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                 <div className="w-12 h-12 bg-white border border-slate-200 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                                                    {imageUrl ? (
                                                        <img src={imageUrl} alt={p.name} className="w-full h-full object-contain" />
                                                    ) : (
                                                        <PackageIcon className="text-slate-300" />
                                                    )}
                                                 </div>
                                                 <div>
                                                     <p className="font-semibold text-slate-800 line-clamp-1 max-w-[200px]">{p.name}</p>
                                                     <p className="text-xs text-slate-500">ID: {p.id.slice(-6)}</p>
                                                 </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">
                                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium border border-slate-200">
                                                {p.category?.name || 'Uncategorized'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center text-slate-700 font-medium">
                                            {currency}{p.price.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {isEditing ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <input 
                                                        type="number" 
                                                        min="0"
                                                        className="w-20 px-2 py-1 text-center border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800"
                                                        value={editValue}
                                                        onChange={(e) => setEditValue(e.target.value)}
                                                        autoFocus
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center">
                                                    <span className={`text-lg font-bold ${isOut ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-700'}`}>
                                                        {p.stockQuantity}
                                                    </span>
                                                    {(isLow || isOut) && (
                                                         <span className="text-[10px] text-slate-400">Threshold: {p.lowStockThreshold}</span>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {isOut ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                                                    <AlertCircleIcon size={12} /> Out of Stock
                                                </span>
                                            ) : isLow ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                                                    <AlertTriangleIcon size={12} /> Low Stock
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                    <CheckCircleIcon size={12} /> In Stock
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {isEditing ? (
                                                <div className="flex items-center justify-center gap-2">
                                                    <button 
                                                        onClick={() => handleSaveStock(p.id)}
                                                        className="p-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
                                                        title="Save"
                                                    >
                                                        <SaveIcon size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => setEditingId(null)}
                                                        className="p-1.5 bg-slate-200 text-slate-600 rounded hover:bg-slate-300 transition"
                                                        title="Cancel"
                                                    >
                                                        <XIcon size={16} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <button 
                                                    onClick={() => startEditing(p)}
                                                    className="px-3 py-1.5 text-sm font-medium text-slate-600 border border-slate-200 rounded hover:bg-white hover:text-indigo-600 hover:border-indigo-200 transition bg-slate-50"
                                                >
                                                    Adjust
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400 bg-slate-50/30">
                                        <WarehouseIcon size={40} className="mx-auto mb-3 opacity-20" />
                                        <p>No inventory items found matching your filter.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {filteredProducts.length > ITEMS_PER_PAGE && (
                    <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Showing <span className="font-medium text-slate-900">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}</span> of <span className="font-medium text-slate-900">{filteredProducts.length}</span> results
                        </p>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
                            >
                                <ChevronLeftIcon size={16} />
                            </button>
                            <button 
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-colors"
                            >
                                <ChevronRightIcon size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

        </div>
    )
}

function SummaryCard({ title, value, subtext, icon: Icon, color, onClick, active }) {
    const colorStyles = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        purple: "bg-purple-50 text-purple-600 border-purple-100",
        orange: "bg-orange-50 text-orange-600 border-orange-100 ring-orange-200",
        red: "bg-red-50 text-red-600 border-red-100 ring-red-200",
    }
    
    return (
        <div 
            onClick={onClick}
            className={`bg-white rounded-2xl p-5 border border-slate-100 shadow-sm transition-all duration-200 
            ${onClick ? 'cursor-pointer hover:shadow-md' : ''}
            ${active ? `ring-2 ${colorStyles[color].split(' ').find(c => c.startsWith('ring')) || 'ring-indigo-200'} border-transparent` : ''}
            `}
        >
            <div className="flex justify-between items-start">
                <div>
                     <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">{title}</p>
                     <h2 className="text-2xl font-bold text-slate-800">{value}</h2>
                     {subtext && <p className={`text-xs mt-1 font-medium ${color === 'red' ? 'text-red-500' : 'text-amber-500'}`}>{subtext}</p>}
                </div>
                <div className={`p-3 rounded-xl ${colorStyles[color]} border`}>
                    <Icon size={24} />
                </div>
            </div>
        </div>
    )
}

function FilterButton({ label, active, onClick, count, color }) {
    return (
        <button 
            onClick={onClick}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2
            ${active 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
        >
            {label}
            {count > 0 && (
                 <span className={`px-1.5 py-0.5 rounded text-[10px] bg-white/20 text-current`}>
                    {count}
                 </span>
            )}
        </button>
    )
}
















