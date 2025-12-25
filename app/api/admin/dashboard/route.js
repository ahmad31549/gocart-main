import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { 
    startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, 
    subMonths, startOfYear, endOfYear, format, eachDayOfInterval, 
    eachMonthOfInterval, eachHourOfInterval, isSameHour, isSameDay, isSameMonth 
} from 'date-fns';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const range = searchParams.get('range') || '7d';

        let startDate, endDate, granularity;

        const now = new Date();

        // 1. Determine Date Range & Granularity
        switch (range) {
            case 'today':
                startDate = startOfDay(now);
                endDate = endOfDay(now);
                granularity = 'hour';
                break;
            case 'yesterday':
                startDate = startOfDay(subDays(now, 1));
                endDate = endOfDay(subDays(now, 1));
                granularity = 'hour';
                break;
            case '7d':
                startDate = subDays(now, 7);
                endDate = now;
                granularity = 'day';
                break;
            case 'this_month':
                startDate = startOfMonth(now);
                endDate = now;
                granularity = 'day';
                break;
            case 'last_month':
                startDate = startOfMonth(subMonths(now, 1));
                endDate = endOfMonth(subMonths(now, 1));
                granularity = 'day';
                break;
            case '6m':
                startDate = subMonths(now, 6);
                endDate = now;
                granularity = 'month';
                break;
            case 'last_year':
                startDate = startOfYear(subMonths(now, 12)); // Assuming 'Last Year' means previous calendar year
                endDate = endOfYear(subMonths(now, 12));
                granularity = 'month';
                break;
             case 'all':
                startDate = new Date(0); // Epoch
                endDate = now;
                granularity = 'month'; // Or year? Month is usually fine for "All time" if not too long.
                break;
            default: // 7d
                startDate = subDays(now, 7);
                endDate = now;
                granularity = 'day';
        }

        const dateFilter = {
            createdAt: {
                gte: startDate,
                lte: endDate
            }
        };

        const formatStatus = (status) => status.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');

        // 2. Fetch ALL Stats in Parallel
        const [
            totalProducts, 
            totalOrders, 
            totalCustomers,
            revenueResult,
            orderStatusGroups,
            rawOrdersForChart,
            recentOrdersRaw,
            topSellingData,
            lowStockProducts
        ] = await Promise.all([
            // 1. Total Products (Total count irrespective of date usually, or strictly within date? Dashboard usually implies total database state for these, but "Revenue" is ranged. Let's keep logic consistent with previous: Products/Customers usually total, Orders/Revenue usually ranged. BUT previous code used dateFilter for everything except lowStock.)
            // Correction: Previous code used dateFilter for Product/Order/User count.
            prisma.product.count({ where: dateFilter }).catch(() => 0),
            
            prisma.order.count({ where: dateFilter }).catch(() => 0),
            
            prisma.user.count({ where: dateFilter }).catch(() => 0),
            
            prisma.order.aggregate({
                _sum: { total: true },
                where: { ...dateFilter, status: { not: 'CANCELED' } }
            }).catch(() => ({ _sum: { total: 0 } })),
            
            prisma.order.groupBy({
                by: ['status'],
                _count: { status: true },
                where: dateFilter
            }).catch(() => []),
            
            // Chart Data
            prisma.order.findMany({
                where: { ...dateFilter, status: { not: 'CANCELED' } },
                select: { createdAt: true, total: true },
                orderBy: { createdAt: 'asc' }
            }).catch(() => []),

            // Recent Orders
            prisma.order.findMany({
                take: 5,
                where: dateFilter,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { name: true, email: true } }
                }
            }).catch(() => []),

            // Top Selling (Complex Chain)
            prisma.orderItem.groupBy({
                by: ['productId'],
                _sum: {
                    quantity: true,
                    price: true 
                },
                where: {
                    order: {
                        ...dateFilter,
                        status: { not: 'CANCELED' }
                    }
                },
                orderBy: {
                    _sum: { price: 'desc' }
                },
                take: 5
            }).then(async (topSellingRaw) => {
                if (!topSellingRaw.length) return [];
                
                const topProductIds = topSellingRaw.map(item => item.productId);
                const topProductsDetails = await prisma.product.findMany({
                    where: { id: { in: topProductIds } },
                    select: { id: true, name: true, images: true, price: true }
                });

                return topSellingRaw.map(item => {
                    const product = topProductsDetails.find(p => p.id === item.productId);
                    let imageUrl = null;
                    if (product?.images) {
                        try {
                             const imgs = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
                             imageUrl = Array.isArray(imgs) ? imgs[0] : imgs;
                        } catch(e) {}
                    }
                    return {
                        id: item.productId,
                        name: product?.name || 'Unknown Product',
                        revenue: item._sum.price || 0,
                        sales: item._sum.quantity || 0,
                        image: imageUrl
                    };
                });
            }).catch(() => []),

            // Low Stock
            prisma.product.findMany({
                where: {
                    stockQuantity: { lte: 10 }
                },
                take: 5,
                select: { id: true, name: true, stockQuantity: true, images: true },
                orderBy: { stockQuantity: 'asc' }
            }).catch(() => [])
        ]);

        const totalRevenue = revenueResult._sum.total || 0;

        // 3. Process Order Status Distribution
        const orderStatusData = orderStatusGroups.map(group => ({
            name: formatStatus(group.status),
            value: group._count.status
        }));

        // 4. Process Sales Chart Data (JS Aggregation)
        let salesData = [];
        let intervals = [];

        if (granularity === 'hour') {
            intervals = eachHourOfInterval({ start: startDate, end: endDate });
        } else if (granularity === 'day') {
            intervals = eachDayOfInterval({ start: startDate, end: endDate });
        } else if (granularity === 'month') {
            intervals = eachMonthOfInterval({ start: startDate, end: endDate });
        }

        // Optimization: Create a map for faster lookup if chart data is huge
        // But for < few thousand items, filter/reduce is fine.
        salesData = intervals.map(date => {
            let label = '';
            let total = 0;

            if (granularity === 'hour') {
                label = format(date, 'HH:mm');
                total = rawOrdersForChart
                    .filter(o => isSameHour(new Date(o.createdAt), date))
                    .reduce((sum, order) => sum + (order.total || 0), 0);
            } else if (granularity === 'day') {
                label = format(date, 'MMM dd');
                total = rawOrdersForChart
                    .filter(o => isSameDay(new Date(o.createdAt), date))
                    .reduce((sum, order) => sum + (order.total || 0), 0);
            } else if (granularity === 'month') {
                label = format(date, 'MMM yyyy');
                total = rawOrdersForChart
                    .filter(o => isSameMonth(new Date(o.createdAt), date))
                    .reduce((sum, order) => sum + (order.total || 0), 0);
            }

            return { name: label, revenue: total };
        });

        // 5. Format Recent Orders
        const recentOrders = recentOrdersRaw.map(order => ({
            ...order,
            status: formatStatus(order.status),
            totalPrice: order.total
        }));

        // 6. Calculate AOV
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        return NextResponse.json({
            summary: {
                totalProducts,
                totalOrders,
                totalCustomers,
                totalRevenue,
                averageOrderValue
            },
            orderStatusData,
            recentOrders,
            salesData,
            topProducts: topSellingData,
            lowStockProducts,
            range
        });

    } catch (error) {
        console.error("Dashboard API Error:", error);
        
        return NextResponse.json({
            error: error.message || "Failed to fetch dashboard data",
            summary: {
                totalProducts: 0,
                totalOrders: 0,
                totalCustomers: 0,
                totalRevenue: 0,
                averageOrderValue: 0
            },
            orderStatusData: [],
            recentOrders: [],
            salesData: [],
            topProducts: [],
            lowStockProducts: [],
            range: '7d'
        }, { status: 200 });
    }
}
