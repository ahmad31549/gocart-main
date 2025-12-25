import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logAdminActivity } from '@/lib/adminActivityLogger';

// GET: Fetch all products for Inventory View
export async function GET(request) {
    try {
        const products = await prisma.product.findMany({
            select: {
                id: true,
                name: true,
                images: true,
                stockQuantity: true,
                lowStockThreshold: true,
                price: true,
                inStock: true,
                category: {
                    select: { name: true }
                }
            },
            orderBy: {
                stockQuantity: 'asc' // Prioritize showing low stock items
            }
        });

        // Calculate summary stats
        const totalItems = products.length;
        const totalStock = products.reduce((sum, p) => sum + p.stockQuantity, 0);
        const lowStockCount = products.filter(p => p.stockQuantity <= p.lowStockThreshold && p.stockQuantity > 0).length;
        const outOfStockCount = products.filter(p => p.stockQuantity === 0).length;
        // Estimated value (cost is usually private, so we use retail value or skipping it if simpler)
        const inventoryValue = products.reduce((sum, p) => sum + (p.price * p.stockQuantity), 0);

        return NextResponse.json({
            products,
            summary: {
                totalItems,
                totalStock,
                lowStockCount,
                outOfStockCount,
                inventoryValue
            }
        });
    } catch (error) {
        console.error("Inventory Fetch Error:", error);
        return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 });
    }
}

// PUT: Update Stock Level
export async function PUT(request) {
    try {
        const { productId, newStock, type } = await request.json();

        if (!productId || newStock === undefined) {
             return NextResponse.json({ error: "Invalid data" }, { status: 400 });
        }

        let updatedStock = parseInt(newStock);
        if (updatedStock < 0) updatedStock = 0;

        const updatedProduct = await prisma.product.update({
            where: { id: productId },
            data: {
                stockQuantity: updatedStock,
                inStock: updatedStock > 0
            }
        });

        await logAdminActivity({
            request,
            action: 'Adjusted stock',
            targetType: 'Product',
            targetId: productId,
            details: { newStock: updatedStock, type }
        });

        return NextResponse.json({ success: true, product: updatedProduct });
    } catch (error) {
        console.error("Stock Update Error:", error);
        return NextResponse.json({ error: "Failed to update stock" }, { status: 500 });
    }
}
