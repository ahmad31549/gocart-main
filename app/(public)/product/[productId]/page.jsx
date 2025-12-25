'use client'
import ProductDescription from "@/components/ProductDescription";
import RelatedProducts from "@/components/RelatedProducts";
import ProductDetails from "@/components/ProductDetails";
import Loading from "@/components/Loading";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function Product() {

    const { productId } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const reduxProducts = useSelector(state => state.product.list);

    const fetchProductFromApi = async () => {
        try {
            setLoading(true);
            // We usually don't have a specific single product API in the provided context yet, 
            // but we can try fetching all (or filter) or create a specific endpoint.
            // However, the public /api/products returns all.
            // Ideally we'd have /api/products/[id]. Let's try to fetch all and find (not efficient but matches current structure)
            // Or better, let's implement /api/products/[id] quickly if it doesn't exist? 
            // Checking existing files... no public /api/products/[id] seen.
            // Let's rely on /api/products for now or fetch list.
            
            const response = await fetch('/api/products');
            const data = await response.json();
            
            if (response.ok && data.products) {
                const found = data.products.find(p => p.id === productId);
                if (found) {
                    setProduct(found);
                }
            }
        } catch (error) {
            console.error("Failed to fetch product", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (reduxProducts.length > 0) {
            const found = reduxProducts.find((p) => p.id === productId);
            if (found) {
                setProduct(found);
                setLoading(false);
                return;
            }
        }
        
        // If not found in Redux, fetch from API
        fetchProductFromApi();
        scrollTo(0, 0)
    }, [productId, reduxProducts]);

    if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><Loading /></div>;

    if (!product) return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-slate-500">
            <h2 className="text-2xl font-bold mb-2">Product Not Found</h2>
            <p>The product you are looking for does not exist.</p>
        </div>
    );

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-[1600px] mx-auto px-4 md:px-8">

                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 py-8 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                    <span className="opacity-20">/</span>
                    <Link href="/shop" className="hover:text-slate-900 transition-colors">Shop</Link>
                    <span className="opacity-20">/</span>
                    <span className="text-slate-900">{product?.category?.name || 'Collection'}</span>
                </nav>

                {/* Main Product Section */}
                <div className="animate-in fade-in duration-700">
                    <ProductDetails product={product} />
                </div>

                {/* Description, Reviews & Related Info */}
                <div className="mt-8 border-t border-slate-50">
                    <ProductDescription product={product} />
                </div>

                {/* Related Products */}
                <div className="border-t border-slate-100 mt-16 pt-10">
                    <RelatedProducts currentProductId={product.id} categoryId={product.category?.id} />
                </div>
            </div>
        </div>
    );
}