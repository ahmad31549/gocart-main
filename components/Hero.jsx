'use client'
import { assets } from '@/assets/assets'
import { ArrowRightIcon, ChevronRightIcon } from 'lucide-react'
import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import CategoriesMarquee from './CategoriesMarquee'
import Link from 'next/link'

const Hero = ({ initialBanners }) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR '
    const [banners, setBanners] = useState(initialBanners || {
        'main': null,
        'side-top': null,
        'side-bottom': null
    })

    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const response = await fetch(`/api/banners?t=${Date.now()}`, { cache: 'no-store' })
                const data = await response.json()
                if (data.banners) {
                    const bannerMap = {}
                    data.banners.forEach(b => {
                        bannerMap[b.location] = b
                    })
                    setBanners(prev => ({ ...prev, ...bannerMap }))
                }
            } catch (error) {
                console.error('Failed to fetch banners:', error)
            }
        }
        fetchBanners()
    }, [])

    const mainBanner = banners['main'] || {
        title: "ROYAL & LUXURY DECOR",
        subtitle: "Timeless Elegance",
        price: "Starting PKR 15,000",
        description: "Transform Your Home with Exquisite Handcrafted Pieces",
        buttonText: "EXPLORE COLLECTION",
        buttonLink: "/shop",
        image: "/uploads/banners/banner_main.png",
        bgColor: "#7c2d12", // brown-900
        textColor: "#fef3c7" // amber-100
    }

    const sideTop = banners['side-top'] || {
        title: "Antique Vases",
        subtitle: "Heritage Collection",
        buttonLink: "#",
        image: "/uploads/banners/banner_side_top.png",
        bgColor: "#78350f", // amber-900
        textColor: "#fffbeb"
    }

    const sideBottom = banners['side-bottom'] || {
        title: "Oil Paintings",
        subtitle: "Exclusive Gallery",
        buttonLink: "#",
        image: "/uploads/banners/banner_side_bottom.png",
        bgColor: "#1e1b4b", // indigo-950
        textColor: "#fef3c7"
    }

    // Helper to determine if image source is local asset (object/static import) or URL string
    const getImageSrc = (img) => {
        if (!img) return null
        if (typeof img === 'string') return img
        return img // It's an imported asset object
    }

    return (
        <div className='mx-4 sm:mx-6 px-2 sm:px-0'>
            <div className='flex max-xl:flex-col gap-4 sm:gap-6 lg:gap-8 max-w-7xl mx-auto my-6 sm:my-8 lg:my-10'>
                {/* Main Banner */}
                <div 
                    className='relative flex-1 flex flex-col rounded-3xl xl:min-h-100 group overflow-hidden'
                    style={{ backgroundColor: mainBanner.bgColor }}
                >
                    <div className='p-4 sm:p-8 lg:p-12 xl:p-16 z-10'>
                        {mainBanner.description && (
                            <div className='inline-flex items-center gap-3 bg-white/30 backdrop-blur-sm pr-4 p-1 rounded-full text-xs sm:text-sm mb-4 text-slate-800'>
                                <span className='bg-slate-900 px-3 py-1 max-sm:ml-1 rounded-full text-white text-xs'>EXCLUSIVE</span> 
                                {mainBanner.description} 
                                <ChevronRightIcon className='group-hover:ml-2 transition-all' size={16} />
                            </div>
                        )}
                        <h2 
                            className='text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-[1.2] my-2 sm:my-3 font-medium bg-clip-text text-transparent max-w-xs sm:max-w-md'
                            style={{ 
                                backgroundImage: `linear-gradient(to right, ${mainBanner.textColor}, ${mainBanner.textColor}DD, ${mainBanner.textColor}00)`,
                                color: mainBanner.textColor 
                            }}
                        >
                            {mainBanner.title}
                        </h2>
                        <div className='text-sm font-medium mt-4 sm:mt-8' style={{ color: mainBanner.textColor }}>
                            {mainBanner.subtitle && <p>{mainBanner.subtitle}</p>}
                            {mainBanner.price && <p className='text-3xl'>{mainBanner.price.includes(currency) || mainBanner.price.includes('$') ? mainBanner.price : currency + mainBanner.price}</p>}
                        </div>
                        {mainBanner.buttonText && (
                            <Link href={mainBanner.buttonLink || '#'}>
                                <button className='bg-slate-900 text-white text-xs sm:text-sm py-2 sm:py-2.5 px-5 sm:px-7 lg:py-5 lg:px-12 mt-3 sm:mt-4 lg:mt-10 rounded-md hover:bg-slate-800 hover:scale-105 active:scale-95 transition shadow-lg'>
                                    {mainBanner.buttonText}
                                </button>
                            </Link>
                        )}
                    </div>
                    {/* Image Handling */}
                            {getImageSrc(mainBanner.image) && (
                        <div className="absolute bottom-0 right-0 h-full w-full max-w-[50%] md:max-w-[45%] pointer-events-none">
                            <Image 
                                priority
                                className='object-contain object-bottom h-full w-full' 
                                src={getImageSrc(mainBanner.image)} 
                                alt={mainBanner.title || 'Banner'} 
                                fill={typeof mainBanner.image === 'string'} // Use fill for strings (uploads), layout intrinsic for assets
                                width={typeof mainBanner.image !== 'string' ? 800 : undefined}
                                height={typeof mainBanner.image !== 'string' ? 800 : undefined}
                                sizes="(max-width: 768px) 100vw, 50vw"
                            />
                        </div>
                    )}
                </div>

                <div className='flex flex-col md:flex-row xl:flex-col gap-3 sm:gap-4 lg:gap-5 w-full xl:max-w-sm text-sm text-slate-600'>
                    {/* Side Top */}
                    <Link href={sideTop.buttonLink || '#'} className='block flex-1 w-full'>
                        <div 
                            className='flex-1 flex items-center justify-between w-full rounded-2xl sm:rounded-3xl p-4 sm:p-6 px-6 sm:px-8 group h-full relative overflow-hidden transition hover:shadow-md'
                            style={{ backgroundColor: sideTop.bgColor }}
                        >
                            <div className="z-10 relative">
                                <p 
                                    className='text-xl sm:text-2xl lg:text-3xl font-medium max-w-40 leading-tight'
                                    style={{ color: sideTop.textColor }}
                                >
                                    {sideTop.title}
                                </p>
                                <p className='flex items-center gap-1 mt-4 font-medium' style={{ color: sideTop.textColor }}>
                                    {sideTop.subtitle} <ArrowRightIcon className='group-hover:ml-2 transition-all' size={18} /> 
                                </p>
                            </div>
                            {getImageSrc(sideTop.image) && (
                                <div className="w-35 h-35 relative">
                                    <Image 
                                        priority
                                        className='object-contain' 
                                        src={getImageSrc(sideTop.image)} 
                                        alt="" 
                                        width={140} 
                                        height={140}
                                        style={{ width: '100%', height: 'auto' }}
                                    />
                                </div>
                            )}
                        </div>
                    </Link>

                    {/* Side Bottom */}
                    <Link href={sideBottom.buttonLink || '#'} className='block flex-1 w-full'>
                        <div 
                            className='flex-1 flex items-center justify-between w-full rounded-2xl sm:rounded-3xl p-4 sm:p-6 px-6 sm:px-8 group h-full relative overflow-hidden transition hover:shadow-md'
                            style={{ backgroundColor: sideBottom.bgColor }}
                        >
                            <div className="z-10 relative">
                                <p 
                                    className='text-xl sm:text-2xl lg:text-3xl font-medium max-w-40 leading-tight'
                                    style={{ color: sideBottom.textColor }}
                                >
                                    {sideBottom.title}
                                </p>
                                <p className='flex items-center gap-1 mt-4 font-medium' style={{ color: sideBottom.textColor }}>
                                    {sideBottom.subtitle} <ArrowRightIcon className='group-hover:ml-2 transition-all' size={18} /> 
                                </p>
                            </div>
                            {getImageSrc(sideBottom.image) && (
                                <div className="w-35 h-35 relative">
                                    <Image 
                                        priority
                                        className='object-contain' 
                                        src={getImageSrc(sideBottom.image)} 
                                        alt="" 
                                        width={140} 
                                        height={140}
                                        style={{ width: '100%', height: 'auto' }}
                                    />
                                </div>
                            )}
                        </div>
                    </Link>
                </div>
            </div>
            <CategoriesMarquee />
        </div>

    )
}

export default Hero