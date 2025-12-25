'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { toggleWishlist } from "@/lib/features/wishlist/wishlistSlice";
import { StarIcon, TagIcon, StoreIcon, ShieldCheckIcon, TruckIcon, RefreshCcwIcon, ChevronRight, Minus, Plus, HeartIcon, ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import Counter from "./Counter";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

const ProductDetails = ({ product }) => {

    const productId = product.id;
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR ';

    const cart = useSelector(state => state.cart.cartItems);
    const wishlistItems = useSelector(state => state.wishlist?.items || {});
    const isWishlisted = wishlistItems[productId] || false;
    const dispatch = useDispatch();
    const router = useRouter()

    const [mediaItems, setMediaItems] = useState([]);
    const [activeMediaIndex, setActiveMediaIndex] = useState(0);

    useEffect(() => {
        const items = [];
        if (product.images && product.images.length > 0) {
            product.images.forEach(img => items.push({ type: 'image', src: img }));
        }
        if (product.video) {
            const videoItem = { type: 'video', src: product.video };
            if (items.length > 0) items.splice(1, 0, videoItem);
            else items.push(videoItem);
        }
        setMediaItems(items);
        setActiveMediaIndex(0);
    }, [product]);

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
        toast.success("Added to cart")
    }

    const handleToggleWishlist = () => {
        dispatch(toggleWishlist({ productId }))
        if (!isWishlisted) toast.success("Added to collection")
        else toast.success("Removed from collection")
    }

    const ratingCount = product.rating ? product.rating.length : 0;
    const averageRating = ratingCount > 0 
        ? product.rating.reduce((acc, item) => acc + item.rating, 0) / ratingCount 
        : 0;

    const buyItNowHandler = () => {
        dispatch(addToCart({ productId }))
        router.push('/cart')
    }

    if (mediaItems.length === 0) return <div>No media available</div>;

    return (
        <div className="font-sans text-slate-800">
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 py-6 px-0">
                
                {/* 1. Media Gallery (Left) */}
                <div className="w-full lg:w-[60%] flex flex-col-reverse lg:flex-row gap-4 lg:gap-6">
                    {/* Vertical Thumbnails (Desktop) */}
                    <div className="hidden lg:flex flex-col gap-3 w-16 lg:w-20 max-h-[600px] overflow-y-auto scrollbar-hide">
                         {mediaItems.map((item, index) => (
                            <div 
                                key={index} 
                                onClick={() => setActiveMediaIndex(index)} 
                                className={`w-full aspect-square relative cursor-pointer rounded-md overflow-hidden border transition-all duration-200 ${activeMediaIndex === index ? 'border-slate-800 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                            >
                                {item.type === 'video' ? (
                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-500">VIDEO</div>
                                ) : (
                                    <img src={item.src} className="w-full h-full object-cover" alt="" />
                                )}
                            </div>
                         ))}
                    </div>

                    {/* Main Media Container */}
                    <div className="flex-1 relative group">
                        <div className="aspect-[4/5] md:aspect-square lg:aspect-auto lg:h-[600px] w-full bg-white rounded-lg overflow-hidden border border-slate-100 relative">
                            {mediaItems[activeMediaIndex]?.type === 'video' ? (
                                <video 
                                    src={mediaItems[activeMediaIndex].src} 
                                    className="w-full h-full object-contain bg-black" 
                                    controls 
                                    autoPlay
                                    muted
                                />
                            ) : (
                                <img 
                                    src={mediaItems[activeMediaIndex]?.src || '/default-product.png'} 
                                    alt={product.name} 
                                    className="w-full h-full object-cover" 
                                />
                            )}
                            
                            {/* Navigation Arrows */}
                            {mediaItems.length > 1 && (
                                <>
                                    <button 
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setActiveMediaIndex((prev) => (prev === 0 ? mediaItems.length - 1 : prev - 1));
                                        }}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-900 rounded-full p-2 shadow-md transition-all opacity-0 group-hover:opacity-100"
                                        aria-label="Previous image"
                                    >
                                        <ChevronRight size={20} className="rotate-180" />
                                    </button>
                                    <button 
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setActiveMediaIndex((prev) => (prev === mediaItems.length - 1 ? 0 : prev + 1));
                                        }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-900 rounded-full p-2 shadow-md transition-all opacity-0 group-hover:opacity-100"
                                        aria-label="Next image"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                </>
                            )}
                            
                            {/* Like Button on Image (Mobile) */}
                            <button 
                                onClick={handleToggleWishlist}
                                className="lg:hidden absolute top-3 right-3 p-2 bg-white rounded-full shadow-md z-10"
                            >
                                <HeartIcon size={20} fill={isWishlisted ? "#ef4444" : "none"} className={isWishlisted ? "text-red-500" : "text-slate-600"} />
                            </button>
                        </div>
                    </div>

                     {/* Horizontal Thumbnails (Mobile) */}
                     <div className="flex lg:hidden gap-3 overflow-x-auto scrollbar-hide pb-2">
                        {mediaItems.map((item, index) => (
                            <div 
                                key={index} 
                                onClick={() => setActiveMediaIndex(index)} 
                                className={`w-16 h-16 shrink-0 relative cursor-pointer rounded-md overflow-hidden border transition-all ${activeMediaIndex === index ? 'border-slate-800' : 'border-transparent opacity-60'}`}
                            >
                                 {item.type === 'video' ? (
                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center">▶</div>
                                ) : (
                                    <img src={item.src} className="w-full h-full object-cover" alt="" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Product Information (Right) */}
                <div className="flex-1 flex flex-col lg:pl-4">
                    


                    {/* Title */}
                    <h1 className="text-2xl sm:text-3xl font-normal text-slate-900 leading-tight mb-2 font-serif">
                        {product.name}
                    </h1>

                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-4 text-sm">
                         <div className="flex text-slate-900">
                                {Array(5).fill('').map((_, i) => (
                                    <StarIcon key={i} size={16} fill="currentColor" className={averageRating >= i + 1 ? "text-slate-900" : "text-slate-200"} />
                                ))}
                         </div>
                         <span className="underline decoration-slate-300 underline-offset-4 cursor-pointer hover:text-slate-600 transition">
                             {ratingCount} reviews
                         </span>
                    </div>

                    {/* Price */}
                    <div className="mb-6">
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-900">
                                {currency}{product.price.toLocaleString()}
                            </span>
                             {product.mrp > product.price && (
                                <span className="text-lg text-slate-400 line-through">
                                    {currency}{product.mrp.toLocaleString()}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Local taxes included (where applicable)</p>
                    </div>

                    {/* Description Excerpt */}
                    <div className="mb-8">
                        <p className="text-slate-600 text-[15px] leading-relaxed line-clamp-4">
                            {product.description}
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="space-y-4 mb-8">
                        {cart[productId] ? (
                            <div className="flex items-center gap-4">
                                <Counter productId={productId} />
                                <button
                                    onClick={() => router.push('/cart')}
                                    className="flex-1 py-3 px-6 bg-slate-100 text-slate-900 font-bold rounded-full hover:bg-slate-200 transition"
                                >
                                    In Cart
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={addToCartHandler} 
                                className="w-full py-4 bg-slate-900 text-white rounded-full font-bold text-base hover:bg-black transition shadow-lg hover:shadow-xl transform active:scale-[0.99]"
                            >
                                Add to cart
                            </button>
                        )}
                        
                        <div className="flex gap-4">
                            <button 
                                onClick={buyItNowHandler}
                                className="flex-1 py-3 bg-white border-2 border-slate-900 text-slate-900 rounded-full font-bold text-sm hover:bg-slate-50 transition"
                            >
                                Buy it now
                            </button>
                            <button 
                                onClick={handleToggleWishlist}
                                className={`p-3 rounded-full border-2 transition ${isWishlisted ? 'border-red-500 text-red-500 bg-red-50' : 'border-slate-200 text-slate-900 hover:border-slate-900'}`}
                            >
                                <HeartIcon size={20} fill={isWishlisted ? "currentColor" : "none"} />
                            </button>
                        </div>
                    </div>

                    {/* Trust/Info */}
                    <div className="space-y-3 py-6 border-t border-slate-100">
                        <div className="flex items-center gap-3 text-sm text-slate-700">
                            <TruckIcon size={18} />
                            <span><span className="font-bold">Free shipping</span> on orders over {currency}5,000</span>
                        </div>
                        <div className="flex items-start gap-3 text-sm text-slate-700">
                            <Check size={18} className="mt-0.5" />
                            <span><span className="font-bold">Returns & exchanges accepted</span> within 30 days</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProductDetails