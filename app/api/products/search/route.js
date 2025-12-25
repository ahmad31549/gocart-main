import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url)
        const q = searchParams.get("q")

        if (!q || q.length < 3) {
            return NextResponse.json([])
        }

        const keywords = q.trim().toLowerCase().split(/\s+/)

        const products = await prisma.product.findMany({
            where: {
                OR: keywords.map(word => ({
                    name: {
                        contains: word
                    }
                }))
            },
            select: {
                id: true,
                name: true,
                price: true,
                mrp: true,
                images: true,
                category: {
                    select: {
                        name: true
                    }
                }
            },
            take: 10
        })

        // Format products with parsed images
        const formattedProducts = products.map(product => {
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

            if (images.length === 0) {
                images = ['/default-product.png']
            }

            return {
                ...product,
                images: images
            }
        })

        return NextResponse.json(formattedProducts)
    } catch (error) {
        console.error("Search API error:", error)
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        )
    }
}
