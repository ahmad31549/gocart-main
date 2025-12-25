'use client'
import { useEffect, useState } from "react"
import Loading from "@/components/Loading"
import { 
    CircleDollarSignIcon, ShoppingBagIcon, UsersIcon, 
    PackageIcon, TrendingUpIcon, ArrowUpRight, 
    MoreHorizontal, CheckCircleIcon 
} from "lucide-react"
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import Link from 'next/link';

export default function AdminDashboard() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR '
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState(null)
    const [dateRange, setDateRange] = useState('7d')

    useEffect(() => {
        fetchDashboardData()
    }, [dateRange])

    const fetchDashboardData = async () => {
        setLoading(true)
        try {
            // Add timeout to prevent hanging
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout
            
            const res = await fetch(`/api/admin/dashboard?range=${dateRange}`, {
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                }
            })
            
            clearTimeout(timeoutId)
            
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}))
                throw new Error(errorData.error || `HTTP error! status: ${res.status}`)
            }
            
            const json = await res.json()
            
            // Ensure we have all required data structure
            if (!json.summary) {
                throw new Error('Invalid response format')
            }
            
            setData(json)
        } catch (error) {
            if (error.name === 'AbortError') {
                console.error("Dashboard request timed out")
                setData({
                    error: 'Request timed out. Please try again.',
                    summary: {
                        totalRevenue: 0,
                        totalOrders: 0,
                        totalCustomers: 0,
                        averageOrderValue: 0
                    },
                    orderStatusData: [],
                    recentOrders: [],
                    salesData: [],
                    topProducts: [],
                    lowStockProducts: []
                })
            } else {
                console.error("Failed to fetch dashboard data:", error)
                // Set default data structure so page doesn't break
                setData({
                    error: error.message || 'Failed to load dashboard data',
                    summary: {
                        totalRevenue: 0,
                        totalOrders: 0,
                        totalCustomers: 0,
                        averageOrderValue: 0
                    },
                    orderStatusData: [],
                    recentOrders: [],
                    salesData: [],
                    topProducts: [],
                    lowStockProducts: []
                })
            }
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <Loading />
    if (!data) return (
        <div className="p-5">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <h3 className="font-semibold mb-2">Failed to load dashboard data</h3>
                <p className="text-sm">Please check your database connection and try refreshing the page.</p>
                <button 
                    onClick={() => window.location.reload()} 
                    className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                    Refresh Page
                </button>
            </div>
        </div>
    )
    
    // Show error message if data has error but still render
    const hasError = data.error

    // Colors for Pie Chart
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div className="flex flex-col gap-8 pb-10">
            {/* Error Banner */}
            {hasError && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800">
                    <p className="text-sm font-medium">{data.error}</p>
                </div>
            )}
            
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
                    <p className="text-slate-500 mt-1">Overview of your store's performance.</p>
                </div>
                
                <div className="flex items-center gap-4">
                     {/* Date Range Selector */}
                     <select 
                        className="text-sm bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                    >
                        <option value="today">Today</option>
                        <option value="yesterday">Yesterday</option>
                        <option value="7d">Last 7 Days</option>
                        <option value="this_month">This Month</option>
                        <option value="last_month">Last Month</option>
                        <option value="6m">Last 6 Months</option>
                        <option value="last_year">Last Year</option>
                        <option value="all">All Time</option>
                    </select>

                    <div className="text-sm text-slate-500 bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm">
                        Last Updated: {new Date().toLocaleTimeString()}
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Revenue Card - Premium Gradient */}
                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110 duration-500"></div>
                    <div className="relative z-10">
                        <div className="flex justify-between items-start">
                            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                <CircleDollarSignIcon className="text-white" size={24} />
                            </div>
                        </div>
                        <div className="mt-4">
                            <h3 className="text-indigo-100 text-sm font-medium">Total Revenue</h3>
                            <h2 className="text-3xl font-bold mt-1">{currency}{data.summary.totalRevenue.toLocaleString()}</h2>
                        </div>
                    </div>
                </div>

                {/* Avg Order Value */}
                <StatsCard 
                    title="Avg. Order Value" 
                    value={`${currency}${Math.round(data.summary.averageOrderValue).toLocaleString()}`} 
                    icon={TrendingUpIcon} 
                    color="emerald"
                    trend="AOV"
                />

                {/* Total Orders */}
                <StatsCard 
                    title="Total Orders" 
                    value={data.summary.totalOrders} 
                    icon={ShoppingBagIcon} 
                    color="blue"
                    trend=""
                />

                {/* Total Customers */}
                <StatsCard 
                    title="Total Customers" 
                    value={data.summary.totalCustomers} 
                    icon={UsersIcon} 
                    color="orange"
                    trend=""
                />
            </div>

            {/* Smart Insights Section (Top Products & Low Stock) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Top Selling Products */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Top Selling Products</h3>
                            <p className="text-xs text-slate-500">Best performing items for selected period</p>
                        </div>
                        <Link href="/admin/products" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">View Inventory</Link>
                    </div>
                    <div className="p-0">
                         {data.topProducts?.length > 0 ? (
                            <div className="divide-y divide-slate-50">
                                {data.topProducts.map((product, idx) => (
                                    <div key={idx} className="flex items-center p-4 hover:bg-slate-50 transition-colors">
                                        <div className="w-10 text-center font-bold text-slate-400">#{idx + 1}</div>
                                        <div className="ml-4 w-12 h-12 bg-slate-100 rounded-lg overflow-hidden relative shrink-0">
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-300"><PackageIcon size={20} /></div>
                                            )}
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <p className="text-sm font-semibold text-slate-800 line-clamp-1">{product.name}</p>
                                            <p className="text-xs text-slate-500">{product.sales} Sales</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-slate-700">{currency}{product.revenue.toLocaleString()}</p>
                                            <p className="text-xs text-green-600 font-medium">Revenue</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                         ) : (
                            <div className="p-8 text-center text-slate-400">No sales data found for this period.</div>
                         )}
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 bg-red-50/50">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-red-500"></span>
                             Low Stock Alerts
                        </h3>
                        <p className="text-xs text-slate-500">Products ending soon ({'<'} 10 items)</p>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                         {data.lowStockProducts?.length > 0 ? (
                             <div className="flex flex-col gap-2">
                                {data.lowStockProducts.map((product) => (
                                    <div key={product.id} className="flex items-center p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
                                        <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                                             {/* Image handling simplified */}
                                             <div className="w-full h-full flex items-center justify-center text-red-300"><PackageIcon size={16} /></div>
                                        </div>
                                        <div className="ml-3 flex-1">
                                            <p className="text-xs font-semibold text-slate-700 line-clamp-1">{product.name}</p>
                                        </div>
                                        <div className="ml-3">
                                            <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-lg border border-red-200">
                                                {product.stockQuantity} left
                                            </span>
                                        </div>
                                    </div>
                                ))}
                             </div>
                         ) : (
                             <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                                 <CheckCircleIcon size={32} className="text-green-500 mb-2 opacity-50" />
                                 <p className="text-xs">All stock levels healthy!</p>
                             </div>
                         )}
                    </div>
                </div>

            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Sales Analytics (Left 2/3) */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800">Sales Trends</h3>
                        <span className="text-sm text-slate-500 font-medium bg-slate-50 px-3 py-1 rounded-lg border border-slate-100 uppercase tracking-wide">
                            {dateRange.replace('_', ' ')}
                        </span>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.salesData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `${value}`} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Order Status (Right 1/3) */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                    <h3 className="text-lg font-bold text-slate-800 mb-6">Order Status</h3>
                    <div className="flex-1 min-h-[250px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.orderStatusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.orderStatusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Center Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                            <span className="text-2xl font-bold text-slate-800">{data.summary.totalOrders}</span>
                            <span className="text-xs text-slate-400">Total</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Recent Transactions</h3>
                    <Link href="/admin/orders" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">View All</Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-medium">Order ID</th>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {data.recentOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-slate-700">#{order.id.slice(-6)}</td>
                                    <td className="px-6 py-4 text-slate-600">
                                        <div className="flex flex-col">
                                            <span className="font-medium text-slate-900">{order.user?.name || 'Guest'}</span>
                                            <span className="text-xs text-slate-400">{order.user?.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 font-medium text-slate-700">{currency}{order.totalPrice}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-slate-400 hover:text-slate-600">
                                            <MoreHorizontal size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {data.recentOrders.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400">No orders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    )
}

// Helper Components
function StatsCard({ title, value, icon: Icon, color, trend }) {
    const colorStyles = {
        blue: "text-blue-600 bg-blue-50 border-blue-100",
        orange: "text-orange-600 bg-orange-50 border-orange-100",
        emerald: "text-emerald-600 bg-emerald-50 border-emerald-100",
    }
    
    return (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div className={`p-3 rounded-xl ${colorStyles[color]} border`}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                        {trend} <TrendingUpIcon size={12} />
                    </div>
                )}
            </div>
            <div className="mt-4">
                <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
                <h2 className="text-2xl font-bold text-slate-800">{value}</h2>
            </div>
        </div>
    )
}

function getStatusColor(status) {
    switch (status) {
        case 'Order Placed': return 'bg-blue-50 text-blue-600 border-blue-100';
        case 'Processing': return 'bg-amber-50 text-amber-600 border-amber-100';
        case 'Shipped': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
        case 'Delivered': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
        case 'Canceled': return 'bg-red-50 text-red-600 border-red-100';
        default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
}