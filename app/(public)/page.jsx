import BestSelling from "@/components/BestSelling";
import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import OurSpecs from "@/components/OurSpec";
import LatestProducts from "@/components/LatestProducts";
import prisma from "@/lib/prisma";

export const revalidate = 0; // Disable cache for instant updates

export default async function Home() {
    
    // Fetch products on server with optimized query
    const rawProducts = await prisma.product.findMany({
        take: 20, // Fetch enough for both sections
        where: {}, // Show all products (or add custom filters later)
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

    // Fetch banners server-side
    const bannerData = await prisma.banner.findMany({
        where: { isActive: true }
    });
    
    // Convert array to object map expected by Hero component
    const banners = {};
    bannerData.forEach(b => {
        banners[b.location] = b;
    });

    return (
        <div>
            <Hero initialBanners={banners} />
            <LatestProducts products={products} />
            <BestSelling products={products} />
            <OurSpecs />
            <Newsletter />
        </div>
    );
}
