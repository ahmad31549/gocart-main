import BestSelling from "@/components/BestSelling";
import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import OurSpecs from "@/components/OurSpec";
import LatestProducts from "@/components/LatestProducts";
import prisma from "@/lib/prisma";

export const revalidate = 300; // Revalidate every 5 minutes for better performance

export default async function Home() {
    
    // Fetch products on server with optimized query
    const rawProducts = await prisma.product.findMany({
        take: 20, // Fetch enough for both sections
        where: { inStock: true }, // Only fetch in-stock products
        orderBy: { createdAt: 'desc' },
        select: {
            id: true,
            name: true,
            description: true,
            price: true,
            mrp: true,
            images: true,
            inStock: true,
            stockQuantity: true,
            createdAt: true,
            rating: {
                select: {
                    rating: true,
                }
            }
        }
    });

    // Serialize dates for Client Components
    const products = JSON.parse(JSON.stringify(rawProducts));

    return (
        <div>
            <Hero />
            <LatestProducts products={products} />
            <BestSelling products={products} />
            <OurSpecs />
            <Newsletter />
        </div>
    );
}
