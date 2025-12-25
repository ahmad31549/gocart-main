'use client'
import { StarIcon, HeartIcon, PlusIcon, MinusIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart, removeFromCart } from '@/lib/features/cart/cartSlice'
import { toggleWishlist } from '@/lib/features/wishlist/wishlistSlice'
import toast from 'react-hot-toast'

const ProductCard = ({ product, onQuickView }) => {
    
    if (!product) return null;

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR '
    const dispatch = useDispatch()
    
    // Cart State
    const cartItems = useSelector(state => state.cart?.cartItems || {})
    const inCartCount = cartItems[product.id] || 0

    // Wishlist State
    const wishlistItems = useSelector(state => state.wishlist?.items || {})
    const isWishlisted = wishlistItems[product.id] || false
    
    const ratingCount = product.rating ? product.rating.length : 0
    const rating = ratingCount > 0 
        ? Math.round(product.rating.reduce((acc, curr) => acc + curr.rating, 0) / ratingCount) 
        : 0

    const handleIncrease = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(addToCart({ productId: product.id }))
        if(inCartCount === 0) toast.success('Added to Cart')
    }

    const handleDecrease = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(removeFromCart({ productId: product.id }))
    }

    const handleToggleWishlist = (e) => {
        e.preventDefault()
        e.stopPropagation()
        dispatch(toggleWishlist({ productId: product.id }))
        toast.success(isWishlisted ? 'Removed from Favourites' : 'Added to Favourites')
    }

    // Image parsing logic
    let imageUrl = '/default-product.png';
    if (product.images) {
        if (Array.isArray(product.images) && product.images.length > 0) {
            imageUrl = product.images[0];
        } else if (typeof product.images === 'string') {
            try {
                const parsed = JSON.parse(product.images);
                if (Array.isArray(parsed) && parsed.length > 0) imageUrl = parsed[0];
            } catch (e) {
                if(product.images.startsWith('http') || product.images.startsWith('/')) {
                     imageUrl = product.images;
                }
            }
        }
    }

    // Discount Calculation
    const discount = (product.mrp && product.mrp > product.price) 
        ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
        : 0

    // Smart Wrapper: Uses div+onClick if onQuickView is present, otherwise Link
    const CardWrapper = ({ children, className }) => {
        if (onQuickView) {
            return (
                <div 
                    onClick={() => onQuickView(product)} 
                    className={`${className} cursor-pointer`}
                >
                    {children}
                </div>
            )
        }
        return (
            <Link href={`/product/${product.id}`} className={className}>
                {children}
            </Link>
        )
    }

    return (
        <div className="group relative w-full h-full flex flex-col">
            {/* Image Container */}
            <CardWrapper className='relative block overflow-hidden rounded-lg sm:rounded-xl aspect-[4/5]'>
                {/* Discount Badge */}
                {discount > 0 && (
                    <div className="absolute top-2 left-2 z-20 bg-green-600 text-white text-[10px] sm:text-xs font-bold px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md shadow-sm">
                        -{discount}% OFF
                    </div>
                )}

                {/* Wishlist Button - Top Right */}
                <div 
                    role="button"
                    onClick={handleToggleWishlist}
                    className="absolute top-2 right-2 z-30 p-1.5 sm:p-2 rounded-full bg-white/70 hover:bg-white text-slate-500 hover:text-rose-500 transition-all duration-200 backdrop-blur-sm cursor-pointer"
                    title="Add to Favourites"
                >
                    <HeartIcon size={16} fill={isWishlisted ? "currentColor" : "none"} className={isWishlisted ? "text-rose-500" : ""} />
                </div>

                {/* Main Image */}
                <div className="w-full h-full flex items-center justify-center p-2 sm:p-4 group-hover:scale-105 transition-transform duration-500 will-change-transform">
                    <Image 
                        width={400} 
                        height={500} 
                        className='w-full h-full object-contain mix-blend-multiply' 
                        src={imageUrl} 
                        alt={product.name || 'Product Image'} 
                        loading="lazy"
                    />
                </div>

                {/* Quick Add Button (Desktop Hover / Mobile Visible on corner) */}
                <div 
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        // If already in cart, maybe open cart or just increment? Let's just increment/open for now.
                        if (inCartCount > 0) {
                            // Maybe navigate to cart or show toast?
                            toast("Already in cart!", { icon: '🛍️' });
                        } else {
                            handleIncrease(e);
                        }
                    }}
                    className={`
                        absolute bottom-2 right-2 z-20 
                        w-8 h-8 sm:w-9 sm:h-9 
                        flex items-center justify-center 
                        rounded-full shadow-md transition-all duration-300
                        ${inCartCount > 0 ? 'bg-slate-900 text-white' : 'bg-white text-slate-900 hover:bg-slate-900 hover:text-white'}
                    `}
                    title="Add to Cart"
                >
                   {inCartCount > 0 ? (
                       <span className="text-xs font-bold">{inCartCount}</span>
                   ) : (
                       <PlusIcon size={18} strokeWidth={2.5} />
                   )}
                </div>
            </CardWrapper>

            {/* Product Details - Below Image (Etsy Style) */}
            <div className='mt-2 sm:mt-3 flex flex-col gap-0.5 px-0.5'>
                <CardWrapper className="block">
                    <h3 className='font-medium text-slate-900 text-sm leading-tight line-clamp-2 min-h-[2.5em] group-hover:underline decoration-slate-400 underline-offset-2'>
                        {product.name}
                    </h3>
                </CardWrapper>
                
                {/* Rating - Stars */}
                {rating > 0 && (
                    <div className='flex items-center gap-1 my-0.5'>
                        <div className="flex">
                            {Array(5).fill('').map((_, index) => (
                                <StarIcon 
                                    key={index} 
                                    size={10} 
                                    className={`${rating >= index + 1 ? "fill-slate-900 text-slate-900" : "fill-slate-100 text-slate-100"}`} 
                                />
                            ))}
                        </div>
                        <span className="text-[10px] text-slate-400">({product.rating?.length || 0})</span>
                    </div>
                )}
                
                {/* Price */}
                <div className="flex items-baseline gap-2 mt-1">
                    <p className='text-base sm:text-lg font-bold text-slate-900'>{currency}{product.price}</p>
                    {discount > 0 && (
                        <p className='text-xs text-slate-400 line-through decoration-slate-400/60 font-normal'>{currency}{product.mrp}</p>
                    )}
                </div>
                
                {/* Optional Badge line or store name could go here */}
                <div className="flex gap-2 mt-1">
                     {discount > 20 && (
                         <span className="text-[10px] font-bold text-green-700 bg-green-50 px-1.5 rounded-sm">FREE delivery</span>
                     )}
                     <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 rounded-sm">Visual Art</span>
                </div>
            </div>
        </div>
    )
}

export default ProductCard