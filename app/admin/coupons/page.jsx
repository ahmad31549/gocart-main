'use client'
import { useEffect, useState } from "react"
import { format } from "date-fns"
import toast from "react-hot-toast"
import { DeleteIcon, TicketIcon, TagIcon, CalendarIcon, CheckCircleIcon, XCircleIcon, PlusIcon, PercentIcon, DollarSignIcon, UsersIcon } from "lucide-react"

export default function AdminCoupons() {

    const [coupons, setCoupons] = useState([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [newCoupon, setNewCoupon] = useState({
        code: '',
        description: '',
        discount: '',
        discountType: 'percentage', // percentage or fixed
        forNewUser: false,
        forMember: false,
        isPublic: true, // Default to true so coupons can be used
        expiresAt: new Date()
    })

    const fetchCoupons = async () => {
        try {
            const response = await fetch('/api/coupons')
            const data = await response.json()
            if (data.success) {
                setCoupons(data.coupons)
            } else {
                toast.error(data.error)
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to fetch coupons")
        }
    }

    const handleAddCoupon = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const response = await fetch('/api/coupons', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newCoupon)
            })
            const data = await response.json()
            
            if (data.success) {
                toast.success("Coupon created successfully")
                setNewCoupon({
                    code: '',
                    description: '',
                    discount: '',
                    discountType: 'percentage',
                    forNewUser: false,
                    forMember: false,
                    isPublic: true,
                    expiresAt: new Date()
                })
                fetchCoupons()
            } else {
                toast.error(data.error)
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to create coupon")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setNewCoupon(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const deleteCoupon = async (code) => {
        if(!confirm("Are you sure you want to delete this coupon?")) return;
        
        try {
            const response = await fetch(`/api/coupons?code=${code}`, {
                method: 'DELETE'
            })
            const data = await response.json()
            
            if (data.success) {
                toast.success("Coupon deleted successfully")
                fetchCoupons()
            } else {
                toast.error(data.error)
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to delete coupon")
        }
    }

    useEffect(() => {
        fetchCoupons();
    }, [])

    return (
        <div className="pb-20 max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-2">
                <TicketIcon className="text-blue-600" />
                Coupon Management
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Add Coupon Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <PlusIcon size={20} className="text-blue-500" />
                            Create New Coupon
                        </h2>
                        
                        <form onSubmit={handleAddCoupon} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Coupon Code</label>
                                <div className="relative">
                                    <TagIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input 
                                        type="text" 
                                        placeholder="e.g. SUMMER2025" 
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase font-medium placeholder:normal-case"
                                        name="code" 
                                        value={newCoupon.code} 
                                        onChange={(e) => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} 
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                                    <select
                                        name="discountType"
                                        value={newCoupon.discountType}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    >
                                        <option value="percentage">Percent (%)</option>
                                        <option value="fixed">Fixed ($)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Value</label>
                                    <div className="relative">
                                        {newCoupon.discountType === 'percentage' ? (
                                            <PercentIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        ) : (
                                            <DollarSignIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        )}
                                        <input 
                                            type="number" 
                                            placeholder="0" 
                                            min={1} 
                                            max={newCoupon.discountType === 'percentage' ? 100 : undefined}
                                            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                            name="discount" 
                                            value={newCoupon.discount} 
                                            onChange={handleChange} 
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea 
                                    rows={3}
                                    placeholder="Brief description of the coupon..." 
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                                    name="description" 
                                    value={newCoupon.description} 
                                    onChange={handleChange} 
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date</label>
                                <div className="relative">
                                    <CalendarIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input 
                                        type="date" 
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        name="expiresAt" 
                                        value={newCoupon.expiresAt ? format(new Date(newCoupon.expiresAt), 'yyyy-MM-dd') : ''} 
                                        onChange={(e) => setNewCoupon({...newCoupon, expiresAt: new Date(e.target.value)})}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-3 pt-2">
                                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${newCoupon.forNewUser ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}`}>
                                        {newCoupon.forNewUser && <CheckCircleIcon size={14} className="text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="hidden"
                                        name="forNewUser" 
                                        checked={newCoupon.forNewUser}
                                        onChange={handleChange}
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-slate-700">New Users Only</span>
                                        <span className="text-xs text-slate-500">Valid for first-time customers</span>
                                    </div>
                                </label>

                                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${newCoupon.forMember ? 'bg-purple-600 border-purple-600' : 'border-slate-300 bg-white'}`}>
                                        {newCoupon.forMember && <CheckCircleIcon size={14} className="text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="hidden"
                                        name="forMember" 
                                        checked={newCoupon.forMember}
                                        onChange={handleChange}
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-slate-700">Members Only</span>
                                        <span className="text-xs text-slate-500">Exclusive for registered members</span>
                                    </div>
                                </label>

                                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${newCoupon.isPublic ? 'bg-green-600 border-green-600' : 'border-slate-300 bg-white'}`}>
                                        {newCoupon.isPublic && <CheckCircleIcon size={14} className="text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="hidden"
                                        name="isPublic" 
                                        checked={newCoupon.isPublic}
                                        onChange={handleChange}
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-slate-700">Public Coupon</span>
                                        <span className="text-xs text-slate-500">Available for all users to use</span>
                                    </div>
                                </label>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-medium shadow-lg shadow-slate-900/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <PlusIcon size={18} /> Create Coupon
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Coupon List */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-800">Active Coupons</h2>
                            <span className="text-sm px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-medium">
                                {coupons.length} Total
                            </span>
                        </div>
                        
                        <div className="overflow-x-auto">
                            {coupons.length === 0 ? (
                                <div className="p-12 text-center text-slate-500">
                                    <TicketIcon size={48} className="mx-auto mb-4 text-slate-300" />
                                    <p className="text-lg font-medium text-slate-600">No coupons found</p>
                                    <p className="text-sm">Create your first coupon to get started.</p>
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                                            <th className="p-4 border-b border-slate-100">Coupon Code</th>
                                            <th className="p-4 border-b border-slate-100">Discount</th>
                                            <th className="p-4 border-b border-slate-100">Expiry</th>
                                            <th className="p-4 border-b border-slate-100">Target</th>
                                            <th className="p-4 border-b border-slate-100 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {coupons.map((coupon) => (
                                            <tr key={coupon.code} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                                            <TicketIcon size={20} />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-800">{coupon.code}</p>
                                                            <p className="text-xs text-slate-500 line-clamp-1">{coupon.description}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${coupon.discountType === 'percentage' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                                        {coupon.discountType === 'percentage' ? `${coupon.discount}% OFF` : `$${coupon.discount} OFF`}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-sm text-slate-600">
                                                    {format(new Date(coupon.expiresAt), 'MMM dd, yyyy')}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-col gap-1">
                                                        {coupon.forNewUser && (
                                                            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 w-fit">
                                                                New Users
                                                            </span>
                                                        )}
                                                        {coupon.forMember && (
                                                            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100 w-fit">
                                                                Members
                                                            </span>
                                                        )}
                                                        {!coupon.forNewUser && !coupon.forMember && (
                                                            <span className="text-xs text-slate-400">Everyone</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <button 
                                                        onClick={() => deleteCoupon(coupon.code)}
                                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                        title="Delete Coupon"
                                                    >
                                                        <DeleteIcon size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}