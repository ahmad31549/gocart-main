'use client'
import { useEffect, useState } from "react"
import { BanIcon, CheckCircleIcon, EyeIcon, XIcon, RefreshCwIcon, PackageIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminCustomers() {
    const [customers, setCustomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedCustomer, setSelectedCustomer] = useState(null)
    const [loadingDetails, setLoadingDetails] = useState(false)

    const fetchCustomers = async () => {
        try {
            const response = await fetch('/api/admin/customers')
            const data = await response.json()
            
            if (!response.ok) {
                console.error('API Error:', data)
                toast.error(data.error || data.message || 'Failed to fetch customers')
                setLoading(false)
                return
            }
            
            setCustomers(data.customers || [])
        } catch (error) {
            console.error('Fetch customers error:', error)
            toast.error(error.message || 'Failed to fetch customers')
        } finally {
            setLoading(false)
        }
    }

    const fetchCustomerDetails = async (customerId) => {
        try {
            setLoadingDetails(true)
            setSelectedCustomer(null) // Clear previous data
            const response = await fetch(`/api/admin/customers/${customerId}`)
            const data = await response.json()
            
            if (!response.ok) {
                toast.error(data.error || 'Failed to fetch customer details')
                return
            }
            
            setSelectedCustomer(data.customer)
        } catch (error) {
            console.error('Fetch customer details error:', error)
            toast.error('Failed to fetch customer details')
        } finally {
            setLoadingDetails(false)
        }
    }

    const toggleBlock = async (userId, isBlocked) => {
        try {
            const response = await fetch(`/api/admin/customers/${userId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isBlocked: !isBlocked })
            })
            
            const data = await response.json()
            
            if (!response.ok) {
                toast.error(data.error || 'Failed to update customer status')
                return
            }
            
            toast.success(data.message || (isBlocked ? 'Customer unblocked' : 'Customer blocked'))
            fetchCustomers()
        } catch (error) {
            console.error('Toggle block error:', error)
            toast.error('Failed to update customer status')
        }
    }

    useEffect(() => {
        fetchCustomers()
        
        // Refresh customers list every 30 seconds to show updated order counts
        const interval = setInterval(() => {
            fetchCustomers()
        }, 30000) // 30 seconds

        return () => clearInterval(interval)
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-40">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl">Customer <span className="text-slate-800 font-medium">Management</span></h1>
                <button
                    onClick={fetchCustomers}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition"
                    title="Refresh"
                >
                    <RefreshCwIcon size={18} />
                    <span className="hidden sm:inline">Refresh</span>
                </button>
            </div>

            {/* Customers Table */}
            <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="py-3 px-4 text-left font-semibold text-slate-600">Name</th>
                            <th className="py-3 px-4 text-left font-semibold text-slate-600">Email</th>
                            <th className="py-3 px-4 text-left font-semibold text-slate-600">Total Orders</th>
                            <th className="py-3 px-4 text-left font-semibold text-slate-600">Status</th>
                            <th className="py-3 px-4 text-left font-semibold text-slate-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {customers.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="py-8 text-center text-slate-400">
                                    No customers found
                                </td>
                            </tr>
                        ) : (
                            customers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-slate-50">
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-3">
                                            {customer.image && (
                                                <img src={customer.image} alt={customer.name} className="w-10 h-10 rounded-full" />
                                            )}
                                            <span className="font-medium text-slate-800">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-slate-800">{customer.email}</td>
                                    <td className="py-3 px-4 text-slate-800 font-semibold">
                                        {customer.totalOrders || 0}
                                    </td>
                                    <td className="py-3 px-4">
                                        {customer.isBlocked ? (
                                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">Blocked</span>
                                        ) : (
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">Active</span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => fetchCustomerDetails(customer.id)}
                                                className="text-blue-500 hover:text-blue-700"
                                                title="View Details"
                                            >
                                                <EyeIcon size={18} />
                                            </button>
                                            <button
                                                onClick={() => toggleBlock(customer.id, customer.isBlocked)}
                                                className={customer.isBlocked ? "text-green-500 hover:text-green-700" : "text-red-500 hover:text-red-700"}
                                                title={customer.isBlocked ? "Unblock" : "Block"}
                                            >
                                                {customer.isBlocked ? <CheckCircleIcon size={18} /> : <BanIcon size={18} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Customer Details Modal - Professional Design */}
            {(selectedCustomer || loadingDetails) && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
                    style={{ 
                        background: 'rgba(0, 0, 0, 0.4)',
                        backdropFilter: 'blur(4px)',
                        WebkitBackdropFilter: 'blur(4px)'
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setSelectedCustomer(null)
                            setLoadingDetails(false)
                        }
                    }}
                >
                    <div 
                        className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transform transition-all animate-in zoom-in-95 duration-300"
                        style={{
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                        }}
                    >
                        {/* Modal Header - Fixed */}
                        <div className="flex-none bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-20">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Customer Details</h2>
                                <p className="text-sm text-slate-500">View complete customer information</p>
                            </div>
                            <button 
                                onClick={() => {
                                    setSelectedCustomer(null)
                                    setLoadingDetails(false)
                                }} 
                                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-lg transition-all duration-200"
                                aria-label="Close modal"
                            >
                                <XIcon size={20} />
                            </button>
                        </div>
                        
                        {loadingDetails ? (
                            <div className="flex-1 flex items-center justify-center p-12">
                                <Loading />
                            </div>
                        ) : selectedCustomer ? (
                            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                                {/* Fixed Customer Profile Section */}
                                <div className="flex-none p-6 bg-slate-50/50 border-b border-slate-200 z-10">
                                    <div className="flex items-center gap-6">
                                        <div className="relative flex-shrink-0">
                                            {selectedCustomer.image ? (
                                                <img 
                                                    src={selectedCustomer.image} 
                                                    alt={selectedCustomer.name} 
                                                    className="w-20 h-20 rounded-full object-cover ring-2 ring-white shadow-md" 
                                                />
                                            ) : (
                                                <div className="w-20 h-20 rounded-full bg-slate-900 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                                    {selectedCustomer.name?.charAt(0)?.toUpperCase() || 'U'}
                                                </div>
                                            )}
                                            <div className={`absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 border-white ${selectedCustomer.isBlocked ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                        </div>
                                        
                                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div>
                                                <h3 className="text-2xl font-bold text-slate-900 mb-1">{selectedCustomer.name}</h3>
                                                <p className="text-slate-500 flex items-center gap-2 text-sm">
                                                    {selectedCustomer.email}
                                                </p>
                                            </div>
                                            
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                                    <PackageIcon size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Orders</p>
                                                    <p className="text-lg font-bold text-slate-900">{selectedCustomer.buyerOrders?.length || 0}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                 <div className={`p-2 rounded-lg ${selectedCustomer.isBlocked ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                                    {selectedCustomer.isBlocked ? <BanIcon size={20} /> : <CheckCircleIcon size={20} />}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Account Status</p>
                                                    <p className={`text-base font-bold ${selectedCustomer.isBlocked ? 'text-red-700' : 'text-green-700'}`}>
                                                        {selectedCustomer.isBlocked ? 'Blocked' : 'Active'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Scrollable Order History */}
                                <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                                    <div className="flex items-center justify-between mb-5">
                                        <h4 className="font-bold text-lg text-slate-900">Order History</h4>
                                        <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full shadow-sm">
                                            {selectedCustomer.buyerOrders?.length || 0} Records
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        {selectedCustomer.buyerOrders && selectedCustomer.buyerOrders.length > 0 ? (
                                            selectedCustomer.buyerOrders.map((order) => (
                                                <div 
                                                    key={order.id} 
                                                    className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all duration-200"
                                                >
                                                    {/* Order Header */}
                                                    <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/30 flex flex-wrap items-center justify-between gap-4">
                                                        <div>
                                                            <div className="flex items-center gap-3 mb-1">
                                                                <span className="font-bold text-slate-900 text-base">#{order.id.slice(0, 8)}...</span>
                                                                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                                                                    order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                                                                    order.status === 'CANCELED' ? 'bg-red-100 text-red-700' :
                                                                    order.status === 'REFUNDED' ? 'bg-gray-100 text-gray-700' :
                                                                    order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                                                                    'bg-amber-100 text-amber-700'
                                                                }`}>
                                                                    {order.status?.replace('_', ' ') || 'PENDING'}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-slate-500">
                                                                {new Date(order.createdAt).toLocaleString('en-US', {
                                                                    year: 'numeric', month: 'short', day: 'numeric',
                                                                    hour: '2-digit', minute: '2-digit'
                                                                })}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-lg font-bold text-slate-900">${order.total?.toFixed(2)}</p>
                                                            {order.store && (
                                                                <p className="text-xs text-slate-500 flex items-center justify-end gap-1">
                                                                    Store: <span className="font-medium text-slate-700">{order.store.name}</span>
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Order Items */}
                                                    <div className="p-4">
                                                        {order.orderItems && order.orderItems.length > 0 ? (
                                                            <div className="space-y-3">
                                                                {order.orderItems.map((item, idx) => {
                                                                    let productImage = '/default-product.png'
                                                                    if (item.product?.images) {
                                                                        try {
                                                                            const images = typeof item.product.images === 'string' 
                                                                                ? JSON.parse(item.product.images) 
                                                                                : item.product.images
                                                                            if (Array.isArray(images) && images.length > 0) productImage = images[0]
                                                                        } catch (e) {}
                                                                    }
                                                                    
                                                                    return (
                                                                        <div key={idx} className="flex items-center gap-4 py-2 first:pt-0 last:pb-0">
                                                                            <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                                                                                <img src={productImage} alt="Product" className="w-full h-full object-cover" />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <p className="text-sm font-medium text-slate-900 truncate">{item.product?.name || 'Unknown Product'}</p>
                                                                                <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                                                                            </div>
                                                                            <div className="font-semibold text-slate-700 text-sm">
                                                                                ${((item.quantity || 0) * (item.price || 0)).toFixed(2)}
                                                                            </div>
                                                                        </div>
                                                                    )
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-slate-400 italic">No items details available.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
                                                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                                                    <PackageIcon className="text-slate-300" size={24} />
                                                </div>
                                                <h3 className="text-slate-900 font-medium">No Orders Yet</h3>
                                                <p className="text-slate-500 text-sm max-w-xs mt-1">This customer hasn't placed any orders in your store.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    )
}


