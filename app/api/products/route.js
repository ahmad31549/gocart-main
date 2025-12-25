import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Cache products for 5 minutes
let cachedProducts = null
let cacheTime = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Public API to get all products (for shop page)
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get('category')
        const search = searchParams.get('search')

        // Use cache for requests without filters
        const now = Date.now()
        if (!category && !search && cachedProducts && (now - cacheTime) < CACHE_DURATION) {
            return NextResponse.json({ products: cachedProducts }, { status: 200 })
        }

        const where = {
            inStock: true
        }

        if (category) {
            where.category = {
                name: {
                    contains: category,
                }
            }
        }

        const products = await prisma.product.findMany({
            where,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                rating: {
                    select: {
                        rating: true,
                        review: true,
                        createdAt: true,
                        user: {
                            select: {
                                name: true,
                                image: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Filter by search term if provided
        let filteredProducts = products
        if (search) {
            const searchLower = search.toLowerCase()
            filteredProducts = products.filter(product =>
                product.name.toLowerCase().includes(searchLower) ||
                product.description.toLowerCase().includes(searchLower)
            )
        }

        // Format products with parsed images
        const formattedProducts = filteredProducts.map(product => {
            let images = []
            try {
                if (product.images) {
                    images = typeof product.images === 'string' 
                        ? JSON.parse(product.images) 
                        : product.images
                    if (!Array.isArray(images)) images = []
                }
            } catch (e) {
                images = []
            }

            // If no images, use default
            if (images.length === 0) {
                images = ['/default-product.png']
            }

            return {
                id: product.id,
                name: product.name,
                description: product.description,
                mrp: product.mrp,
                price: product.price,
                images: images,
                video: product.video,
                category: product.category,
                inStock: product.inStock,
                stockQuantity: product.stockQuantity,
                rating: product.rating || [], 
                createdAt: product.createdAt
            }
        })

        // Cache unfiltered results
        if (!category && !search) {
            cachedProducts = formattedProducts
            cacheTime = now
        }

        return NextResponse.json(
            { products: formattedProducts },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch products error:', error)
        // Return cached data or empty array on error
        return NextResponse.json(
            { products: cachedProducts || [] },
            { status: 200 }
        )
    }
}


















