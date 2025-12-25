'use client'
import { useEffect, useState, useRef } from "react"
import { EyeIcon, XIcon, RefreshCwIcon, SearchIcon, PrinterIcon, ChevronLeftIcon, ChevronRightIcon, CalendarIcon, DownloadIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import { useReactToPrint } from 'react-to-print';

export default function AdminOrders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState(null)
    
    // Filters & Search
    const [statusFilter, setStatusFilter] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')

    // Pagination
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR '

    // Refs for printing
    const printOrderRef = useRef();
    const printTableRef = useRef();
    const pdfListRef = useRef();

    const fetchOrders = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/orders')
            const data = await response.json()
            if (response.ok) {
                setOrders(data.orders || [])
            } else {
                toast.error(data.error || 'Failed to load orders')
            }
        } catch (error) {
            console.error('Fetch orders error:', error)
            toast.error('Failed to load orders')
        } finally {
            setLoading(false)
        }
    }

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const response = await fetch(`/api/admin/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            })
            
            if (response.ok) {
                toast.success('Order status updated')
                fetchOrders()
            } else {
                toast.error('Failed to update status')
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to update order status')
        }
    }

    const cancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this order?')) return
        try {
            const response = await fetch(`/api/admin/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'CANCELED' })
            })

            if (response.ok) {
                toast.success('Order cancelled')
                fetchOrders()
            } else {
                toast.error('Failed to cancel order')
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to cancel order')
        }
    }

    const processRefund = async (orderId) => {
        if (!confirm('Process refund for this order?')) return
        try {
            toast.success('Refund processed')
            fetchOrders()
        } catch (error) {
            toast.error('Failed to process refund')
        }
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    // --- Filtering Logic ---
    const filteredOrders = orders.filter(order => {
        // Status Filter
        if (statusFilter !== 'all' && order.status !== statusFilter) return false
        
        // Search Filter (ID, User Name, Store Name)
        const search = searchTerm.toLowerCase()
        const matchesSearch = 
            order.id.toLowerCase().includes(search) ||
            order.user?.name?.toLowerCase().includes(search) ||
            order.store?.name?.toLowerCase().includes(search) ||
            order.user?.email?.toLowerCase().includes(search)

        if (!matchesSearch) return false

        // Date Range Filter
        if (startDate) {
            const orderDate = new Date(order.createdAt)
            const start = new Date(startDate)
            if (orderDate < start) return false
        }
        if (endDate) {
            const orderDate = new Date(order.createdAt)
            const end = new Date(endDate)
            end.setHours(23, 59, 59) // End of day
            if (orderDate > end) return false
        }

        return true
    })

    // --- Pagination Logic ---
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)
    const paginatedOrders = filteredOrders.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    // Reset page on filter change
    useEffect(() => {
        setCurrentPage(1)
    }, [statusFilter, searchTerm, startDate, endDate])


    // --- Printing Logic ---
    const handlePrintSingle = useReactToPrint({
        contentRef: printOrderRef,
        documentTitle: selectedOrder ? `Invoice-${selectedOrder.id}` : 'Invoice',
    });

    const handlePrintTable = useReactToPrint({
        contentRef: pdfListRef,
        documentTitle: 'Orders-List',
    });


    // --- PDF Logic ---
    const handleDownloadPDF = async () => {
        const html2pdf = (await import('html2pdf.js')).default;
        const element = printOrderRef.current;
        const opt = {
            margin: 10,
            filename: selectedOrder ? `Invoice-${selectedOrder.id}.pdf` : 'invoice.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };


    const handleDownloadListPDF = async () => {
        const html2pdf = (await import('html2pdf.js')).default;
        const element = pdfListRef.current;
        const opt = {
            margin: 5,
            filename: 'Orders-Report.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
        };
        html2pdf().set(opt).from(element).save();
    };


    const statusColors = {
        ORDER_PLACED: 'bg-blue-100 text-blue-700',
        PROCESSING: 'bg-yellow-100 text-yellow-700',
        SHIPPED: 'bg-purple-100 text-purple-700',
        DELIVERED: 'bg-green-100 text-green-700',
        CANCELED: 'bg-red-100 text-red-700',
        REFUNDED: 'bg-gray-100 text-gray-700'
    }

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-40">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h1 className="text-2xl">Order <span className="text-slate-800 font-medium">Management</span></h1>
                
                <div className="flex gap-2">
                    <button 
                        onClick={handlePrintTable}
                        className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition shadow-sm font-medium"
                    >
                        <PrinterIcon size={18} /> Print List
                    </button>
                    <button 
                        onClick={handleDownloadListPDF}
                        className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-900 transition shadow-sm font-medium"
                    >
                        <DownloadIcon size={18} /> Download List PDF
                    </button>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 space-y-4">
                
                {/* Top Row: Search & Date */}
                <div className="flex flex-wrap gap-4 items-center justify-between">
                    <div className="relative flex-1 min-w-[300px]">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by Order ID, Customer, Store..." 
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-slate-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 border border-slate-300 rounded-lg px-3 py-2 bg-slate-50">
                            <CalendarIcon size={16} className="text-slate-500" />
                            <input 
                                type="date" 
                                className="bg-transparent focus:outline-none text-sm"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                            <span className="text-slate-400">-</span>
                            <input 
                                type="date" 
                                className="bg-transparent focus:outline-none text-sm"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                        {(startDate || endDate) && (
                            <button onClick={() => {setStartDate(''); setEndDate('')}} className="text-xs text-red-500 hover:underline">Clear</button>
                        )}
                    </div>
                </div>

                {/* Bottom Row: Status Filters */}
                <div className="flex gap-2 flex-wrap pb-2 overflow-x-auto">
                    <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap ${statusFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                        All Orders
                    </button>
                    {Object.keys(statusColors).map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap ${statusFilter === status ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            {status.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders Table Container */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="py-4 px-6 text-left font-semibold text-slate-700">Order ID</th>
                                <th className="py-4 px-6 text-left font-semibold text-slate-700">Customer</th>
                                <th className="py-4 px-6 text-left font-semibold text-slate-700">Store</th>
                                <th className="py-4 px-6 text-left font-semibold text-slate-700">Total</th>
                                <th className="py-4 px-6 text-left font-semibold text-slate-700">Status</th>
                                <th className="py-4 px-6 text-left font-semibold text-slate-700">Date</th>
                                <th className="py-4 px-6 text-center font-semibold text-slate-700 no-print">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedOrders.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-slate-400">
                                        No orders found matching your criteria
                                    </td>
                                </tr>
                            ) : (
                                paginatedOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="py-4 px-6 font-medium text-slate-900">#{order.id.slice(0, 8)}</td>
                                        <td className="py-4 px-6">
                                            <p className="text-slate-900 font-medium">{order.user?.name || 'Guest'}</p>
                                            <p className="text-xs text-slate-400">{order.user?.email}</p>
                                        </td>
                                        <td className="py-4 px-6 text-slate-700">{order.store?.name || '-'}</td>
                                        <td className="py-4 px-6 font-semibold text-slate-900">{currency}{order.total.toFixed(2)}</td>
                                        <td className="py-4 px-6">
                                            <select
                                                value={order.status}
                                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                                className={`px-3 py-1 rounded-full text-xs font-semibold border-none ring-1 ring-inset focus:ring-2 cursor-pointer outline-none ${
                                                    statusColors[order.status] || 'bg-slate-100 text-slate-700 ring-slate-200'
                                                } ring-opacity-20`}
                                            >
                                                <option value="ORDER_PLACED">Order Placed</option>
                                                <option value="PROCESSING">Processing</option>
                                                <option value="SHIPPED">Shipped</option>
                                                <option value="DELIVERED">Delivered</option>
                                                <option value="CANCELED">Canceled</option>
                                                <option value="REFUNDED">Refunded</option>
                                            </select>
                                        </td>
                                        <td className="py-4 px-6 text-slate-500 text-xs">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                            <br />
                                            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="py-4 px-6 no-print">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition"
                                                    title="View Invoice"
                                                >
                                                    <EyeIcon size={18} />
                                                </button>
                                                {order.status !== 'CANCELED' && (
                                                    <button
                                                        onClick={() => cancelOrder(order.id)}
                                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                                                        title="Cancel Order"
                                                    >
                                                        <XIcon size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination Controls */}
                <div className="border-t border-slate-200 p-4 flex items-center justify-between bg-slate-50">
                    <p className="text-sm text-slate-500">
                        Showing <span className="font-medium">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredOrders.length)}</span> to <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredOrders.length)}</span> of <span className="font-medium">{filteredOrders.length}</span> results
                    </p>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 border border-slate-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:hover:bg-transparent transition"
                        >
                            <ChevronLeftIcon size={18} />
                        </button>
                        <button 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-slate-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:hover:bg-transparent transition"
                        >
                            <ChevronRightIcon size={18} />
                        </button>
                    </div>
                </div>
            </div>
            
            {/* --- Hidden Printable Section --- */}
            <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
                <div ref={pdfListRef} className="p-8 bg-white text-slate-800">
                   <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">Order Report</h1>
                            <p className="text-sm text-slate-500">Generated on {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                        </div>
                        <div className="text-right">
                             <p className="font-bold">ROYAL & LUXURY DECOR</p>
                             <p className="text-xs text-slate-500">MOI mall F11 Markz</p>
                        </div>
                   </div>

                   <table className="w-full text-left text-xs border border-slate-200">
                        <thead className="bg-slate-100 uppercase tracking-wider">
                            <tr>
                                <th className="p-2 border-b border-r border-slate-200">ID</th>
                                <th className="p-2 border-b border-r border-slate-200">Customer</th>
                                <th className="p-2 border-b border-r border-slate-200">Store</th>
                                <th className="p-2 border-b border-r border-slate-200">Total</th>
                                <th className="p-2 border-b border-r border-slate-200">Date</th>
                                <th className="p-2 border-b border-slate-200">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 border-l border-r border-slate-200">
                            {filteredOrders.map((order, i) => (
                                <tr key={order.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                                    <td className="p-2 border-r border-slate-200 font-mono">#{order.id.slice(0, 8)}</td>
                                    <td className="p-2 border-r border-slate-200">
                                        <p className="font-semibold">{order.user?.name || 'Guest'}</p>
                                        <p className="text-[10px] text-slate-500">{order.user?.email}</p>
                                    </td>
                                    <td className="p-2 border-r border-slate-200">{order.store?.name || '-'}</td>
                                    <td className="p-2 border-r border-slate-200 font-bold">{currency}{order.total.toFixed(2)}</td>
                                    <td className="p-2 border-r border-slate-200">{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold border ${statusColors[order.status] ? statusColors[order.status].replace('bg-', 'border-').replace('text-', 'text-') : 'border-slate-300 text-slate-600'}`}>
                                            {order.status.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                   </table>
                   <div className="mt-4 text-xs text-slate-400 text-center border-t py-2">
                        Total {filteredOrders.length} records found.
                   </div>
                </div>
            </div>

            {/* Professional Order Details Modal (Invoice Style) */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden">
                    <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-xl">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Invoice #{selectedOrder.id.slice(0,8)}</h2>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={handlePrintSingle}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition text-sm font-medium shadow-sm"
                                >
                                    <PrinterIcon size={16} /> Print
                                </button>
                                <button 
                                    onClick={handleDownloadPDF}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition text-sm font-medium shadow-sm"
                                >
                                    <DownloadIcon size={16} /> Download PDF
                                </button>
                                <button 
                                    onClick={() => setSelectedOrder(null)} 
                                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition ml-2"
                                >
                                    <XIcon size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Printable Content Area */}
                        <div className="flex-1 overflow-y-auto p-8" ref={printOrderRef}>
                            {/* Invoice Header */}
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900 mb-1">INVOICE</h1>
                                    <p className="text-slate-500 text-sm font-medium">Status: <span className="uppercase text-slate-800">{selectedOrder.status.replace('_', ' ')}</span></p>
                                </div>
                                <div className="text-right">
                                    <p className="text-base font-bold text-slate-800">ROYAL & LUXURY DECOR</p>
                                    <p className="text-slate-500 text-xs mt-1">MOI mall F11 Markz 1st Floor Near by EQUATOR</p>
                                    <p className="text-slate-500 text-xs">+92 333 0542007</p>
                                </div>
                            </div>

                            {/* Info Grid */}
                            <div className="grid grid-cols-3 gap-6 mb-8 text-sm">
                                <div>
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Bill To</h3>
                                    <div className="space-y-0.5">
                                        <p className="font-semibold text-slate-800">{selectedOrder.user?.name || 'Guest User'}</p>
                                        <p className="text-slate-500">{selectedOrder.user?.email}</p>
                                        <p className="text-slate-500">{selectedOrder.address?.phone || 'No phone'}</p>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Ship To</h3>
                                    <div className="text-slate-600 leading-relaxed text-sm">
                                        <p>{selectedOrder.address?.street || selectedOrder.address?.address || selectedOrder.address?.name || 'N/A'}</p>
                                        <p>{selectedOrder.address?.city || ''} {selectedOrder.address?.state ? `, ${selectedOrder.address?.state}` : ''}</p>
                                        <p>{selectedOrder.address?.zip || ''} {selectedOrder.address?.country || ''}</p>
                                        {(!selectedOrder.address?.street && !selectedOrder.address?.address && !selectedOrder.address?.city) && <p className="text-red-400 italic">Address data incomplete</p>}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Details</h3>
                                    <div className="space-y-1">
                                        <p className="text-slate-600"><span className="font-medium text-slate-800">Order Date:</span> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                                        <p className="text-slate-600"><span className="font-medium text-slate-800">Payment:</span> {selectedOrder.paymentMethod}</p>
                                        <p className="text-slate-600"><span className="font-medium text-slate-800">Store:</span> {selectedOrder.store?.name}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Items Table */}
                            <table className="w-full mb-8 text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200">
                                        <th className="text-left py-2 font-semibold text-slate-800">Item</th>
                                        <th className="text-center py-2 font-semibold text-slate-800">Qty</th>
                                        <th className="text-right py-2 font-semibold text-slate-800">Price</th>
                                        <th className="text-right py-2 font-semibold text-slate-800">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {selectedOrder.orderItems?.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="py-3 text-slate-700">
                                                <p className="font-medium">{item.product?.name}</p>
                                            </td>
                                            <td className="py-3 text-center text-slate-600">{item.quantity}</td>
                                            <td className="py-3 text-right text-slate-600">{currency}{item.price.toFixed(2)}</td>
                                            <td className="py-3 text-right font-medium text-slate-900">{currency}{(item.quantity * item.price).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Summary */}
                            <div className="flex justify-end text-sm">
                                <div className="w-56 space-y-2">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Subtotal</span>
                                        <span>{currency}{selectedOrder.total.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Shipping</span>
                                        <span>Free</span>
                                    </div>
                                    <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-bold text-slate-900">
                                        <span>Total</span>
                                        <span>{currency}{selectedOrder.total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="py-3 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-500 rounded-b-xl">
                            Thank you for your business!
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
















