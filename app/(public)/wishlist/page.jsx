'use client'
import PageTitle from "@/components/PageTitle";
import { removeFromWishlist } from "@/lib/features/wishlist/wishlistSlice";
import { HeartIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "@/lib/features/cart/cartSlice";
import { setProduct } from "@/lib/features/product/productSlice";
import toast from "react-hot-toast";

export default function Wishlist() {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR ';
    
    const { items: wishlistItems } = useSelector(state => state.wishlist);
    const products = useSelector(state => state.product.list);

    const dispatch = useDispatch();

    const [wishlistArray, setWishlistArray] = useState([]);
    const [loading, setLoading] = useState(true);

    const createWishlistArray = () => {
        const wishlistArray = [];
        for (const productId of Object.keys(wishlistItems)) {
            const product = products.find(product => product.id === productId);
            if (product) {
                wishlistArray.push(product);
            }
        }
        setWishlistArray(wishlistArray);
    }

    const handleRemoveFromWishlist = (productId) => {
        dispatch(removeFromWishlist({ productId }))
        toast.success('Removed from Favourites')
    }

    const handleAddToCart = (productId) => {
        dispatch(addToCart({ productId }))
        toast.success('Added to Cart')
    }

    // Fetch products if not available in Redux
    useEffect(() => {
        const fetchProducts = async () => {
            if (products.length === 0) {
                setLoading(true);
                try {
                    const response = await fetch('/api/products');
                    if (response.ok) {
                        const data = await response.json();
                        if (data.products) {
                            dispatch(setProduct(data.products));
                        }
                    }
                } catch (error) {
                    console.error("Failed to fetch products for wishlist:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [dispatch, products.length]);

    useEffect(() => {
        if (products.length > 0) {
            createWishlistArray();
        } else if (!loading) {
             setWishlistArray([]);
        }
    }, [wishlistItems, products, loading]);

    if (loading && products.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
            </div>
        );
    }

    return wishlistArray.length > 0 ? (
        <div className="min-h-screen mx-6 text-slate-800">
            <div className="max-w-7xl mx-auto">
                {/* Title */}
                <PageTitle heading="My Wishlist" text="items in your wishlist" linkText="Continue Shopping" linkHref="/shop" />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mt-8">
                    {wishlistArray.map((item) => {
                        // Image parsing logic
                        let imageUrl = '/default-product.png';
                        if (item.images) {
                            if (Array.isArray(item.images) && item.images.length > 0) {
                                imageUrl = item.images[0];
                            } else if (typeof item.images === 'string') {
                                try {
                                    const parsed = JSON.parse(item.images);
                                    if (Array.isArray(parsed) && parsed.length > 0) imageUrl = parsed[0];
                                } catch (e) {
                                    if(item.images.startsWith('http') || item.images.startsWith('/')) {
                                        imageUrl = item.images;
                                    }
                                }
                            }
                        }

                        // Discount Calculation
                        const discount = (item.mrp && item.mrp > item.price) 
                            ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
                            : 0

                        return (
                            <div key={item.id} className="group relative bg-white rounded-lg border border-slate-200 hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                                {/* Image Container */}
                                <Link href={`/product/${item.id}`} className="relative block overflow-hidden rounded-t-lg aspect-[4/5] bg-slate-100">
                                    {/* Discount Badge */}
                                    {discount > 0 && (
                                        <div className="absolute top-2 left-2 z-20 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm">
                                            -{discount}% OFF
                                        </div>
                                    )}

                                    {/* Remove from Wishlist Button */}
                                    <button 
                                        onClick={(e) => {
                                            e.preventDefault()
                                            handleRemoveFromWishlist(item.id)
                                        }}
                                        className="absolute top-2 right-2 z-30 p-2 rounded-full bg-white/70 hover:bg-white text-rose-500 transition-all duration-200 backdrop-blur-sm"
                                        title="Remove from Favourites"
                                    >
                                        <HeartIcon size={18} fill="currentColor" />
                                    </button>

                                    {/* Main Image */}
                                    <div className="w-full h-full flex items-center justify-center p-4 group-hover:scale-105 transition-transform duration-500">
                                        <Image 
                                            width={400} 
                                            height={500} 
                                            className='w-full h-full object-contain mix-blend-multiply' 
                                            src={imageUrl} 
                                            alt={item.name || 'Product Image'} 
                                            loading="lazy"
                                        />
                                    </div>
                                </Link>

                                {/* Product Details */}
                                <div className='p-4 flex flex-col gap-2'>
                                    <Link href={`/product/${item.id}`}>
                                        <h3 className='font-medium text-slate-900 text-sm leading-tight line-clamp-2 hover:underline decoration-slate-400 underline-offset-2'>
                                            {item.name}
                                        </h3>
                                    </Link>
                                    
                                    {/* Price */}
                                    <div className="flex items-baseline gap-2">
                                        <p className='text-lg font-bold text-slate-900'>{currency}{item.price}</p>
                                        {discount > 0 && (
                                            <p className='text-sm text-slate-400 line-through decoration-slate-400/60 font-normal'>{currency}{item.mrp}</p>
                                        )}
                                    </div>
                                    
                                    {/* Add to Cart Button */}
                                    <button
                                        onClick={() => handleAddToCart(item.id)}
                                        className="w-full mt-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors duration-200 font-medium text-sm"
                                    >
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    ) : (
        <div className="min-h-[80vh] mx-6 flex flex-col items-center justify-center text-slate-400">
            <HeartIcon size={64} className="mb-4 text-slate-300" />
            <h1 className="text-2xl sm:text-4xl font-semibold mb-2">Your wishlist is empty</h1>
            <p className="text-slate-500 mb-6">Start adding items you love!</p>
            <Link href="/shop" className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full transition-colors">
                Continue Shopping
            </Link>
        </div>
    )
}














