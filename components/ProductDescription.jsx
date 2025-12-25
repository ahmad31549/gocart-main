'use client'
import { ArrowRight, StarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

const ProductDescription = ({ product }) => {
    const [selectedTab, setSelectedTab] = useState('Description')

    return (
        <div className="mt-24 mb-32">
            {/* Tab Navigation */}
            <div className="flex gap-12 border-b border-slate-100 mb-12">
                {['Description', 'Reviews'].map((tab) => (
                    <button 
                        key={tab}
                        onClick={() => setSelectedTab(tab)}
                        className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all relative ${
                            selectedTab === tab 
                                ? 'text-slate-900 border-b-2 border-slate-900' 
                                : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        {tab}
                        {tab === 'Reviews' && (
                            <span className="ml-2 bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[9px]">
                                {product.rating?.length || 0}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                {/* Content Area */}
                <div className="lg:col-span-8">
                    {selectedTab === 'Description' ? (
                        <div className="space-y-10">
                            {/* Short Intro / Summary */}
                            <div className="prose prose-slate max-w-none">
                                <h3 className="text-xl font-serif text-slate-900 mb-4">About this item</h3>
                                <p className="text-[16px] leading-[1.8] text-slate-600 font-normal whitespace-pre-wrap">
                                    {product.description}
                                </p>
                            </div>

                            {/* Key Features / Highlights */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 border-t border-slate-100">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900">Materials & Origin</h4>
                                    <ul className="space-y-2 text-sm text-slate-500">
                                        <li className="flex items-center gap-3">
                                            <span className="size-1.5 rounded-full bg-slate-300"></span>
                                            Premium quality craftsmanship
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="size-1.5 rounded-full bg-slate-300"></span>
                                            Sustainably sourced materials
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="size-1.5 rounded-full bg-slate-300"></span>
                                            Hand-finished details
                                        </li>
                                    </ul>
                                </div>
                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900">Care Instructions</h4>
                                    <ul className="space-y-2 text-sm text-slate-500">
                                        <li className="flex items-center gap-3">
                                            <span className="size-1.5 rounded-full bg-slate-300"></span>
                                            Wipe clean with a damp cloth
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="size-1.5 rounded-full bg-slate-300"></span>
                                            Avoid direct sunlight exposure
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="size-1.5 rounded-full bg-slate-300"></span>
                                            Handle with care
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            {/* Trust Banner (Inside Description) */}
                            <div className="bg-slate-50 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                                <div className="absolute -right-20 -bottom-20 size-64 bg-slate-100 rounded-full blur-3xl opacity-50"></div>
                                <div className="relative z-10 flex-1">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">Exclusive Guarantee</p>
                                    <h3 className="text-2xl font-serif text-slate-900">Craftsmanship you can trust</h3>
                                    <p className="text-sm text-slate-500 mt-2 max-w-sm">Every piece is inspected for quality and authenticity before it reaches your door.</p>
                                </div>
                                <div className="relative z-10 size-24 bg-white rounded-2xl shadow-xl flex items-center justify-center -rotate-6">
                                     <Image src="/favicon.ico" alt="Logo" width={40} height={40} className="opacity-50 grayscale" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-12">
                            {product.rating?.length > 0 ? (
                                product.rating.map((item, index) => (
                                    <div key={index} className="group animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="flex gap-6">
                                            <div className="relative size-14 shrink-0">
                                                <Image 
                                                    src={item.user?.image || '/default-profile.png'} 
                                                    alt={item.user?.name} 
                                                    className="w-full h-full rounded-2xl object-cover shadow-sm ring-1 ring-slate-100" 
                                                    width={100} 
                                                    height={100} 
                                                />
                                                <div className="absolute -bottom-1 -right-1 bg-emerald-500 size-4 rounded-full border-2 border-white ring-1 ring-emerald-500/20"></div>
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-bold text-slate-900 text-sm">
                                                        {item.user?.name}
                                                        <span className="ml-2 text-[10px] text-emerald-600 font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-full">Verified Buyer</span>
                                                    </h4>
                                                    <span className="text-[11px] font-medium text-slate-400">
                                                        {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </span>
                                                </div>
                                                <div className="flex gap-0.5 mb-4">
                                                    {Array(5).fill('').map((_, i) => (
                                                        <StarIcon key={i} size={14} className={item.rating >= i + 1 ? "fill-amber-400 text-amber-400" : "fill-slate-100 text-slate-100"} />
                                                    ))}
                                                </div>
                                                <p className="text-slate-600 leading-[1.7] text-[14px] font-medium italic">
                                                    "{item.review}"
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-16 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
                                    <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">No reviews yet</p>
                                    <p className="text-slate-500 mt-2 text-sm italic">Be the first to share your thoughts on this product!</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Sidebar Info (Etsy Style) - Removed Trust Badges as per request */}
                <div className="lg:col-span-4 lg:border-l lg:border-slate-50 lg:pl-16">
                    <div className="sticky top-32 space-y-12">
                         {/* Empty for now, or can be removed entirely if no other content */}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProductDescription