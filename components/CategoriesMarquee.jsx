'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { categories as dummyCategories } from "@/assets/assets"

const CategoriesMarquee = () => {
    const [categories, setCategories] = useState(Array.isArray(dummyCategories) ? dummyCategories : []) // Fallback to dummy data
    const router = useRouter()

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch('/api/categories')
                
                if (!response.ok) {
                    throw new Error('Failed to fetch categories')
                }
                
                const data = await response.json()
                
                if (data.categories && Array.isArray(data.categories) && data.categories.length > 0) {
                    // Use database categories if available
                    setCategories(data.categories.map(cat => cat.name))
                } else {
                    // Fallback to dummy categories if no database categories
                    setCategories(Array.isArray(dummyCategories) ? dummyCategories : [])
                }
            } catch (error) {
                // Silently fallback to dummy categories on any error
                console.warn('Categories API unavailable, using fallback data')
                setCategories(Array.isArray(dummyCategories) ? dummyCategories : [])
            }
        }

        fetchCategories()

        // Refresh categories every 30 seconds to show new ones
        const interval = setInterval(fetchCategories, 30000)
        return () => clearInterval(interval)
    }, [])

    const handleCategoryClick = (categoryName) => {
        router.push(`/shop?category=${encodeURIComponent(categoryName)}`)
    }

    // Ensure categories is always an array before duplicating
    const safeCategories = Array.isArray(categories) ? categories : []
    
    // Duplicate categories for seamless infinite scroll
    // Using 4x duplication to ensure the scroll is long enough for wide screens
    const duplicatedCategories = [...safeCategories, ...safeCategories, ...safeCategories, ...safeCategories]

    return (
        <div className="w-full relative max-w-7xl mx-auto select-none sm:my-20 mt-10">
            
            {/* Section Header */}
            <div className="text-center mb-8 sm:mb-10 px-4">
                <p className="text-indigo-500 font-semibold tracking-wide text-xs sm:text-sm uppercase mb-2">Curated Collections</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Explore by Category</h2>
            </div>

            {/* Marquee Wrapper */}
            <div className="overflow-hidden w-full relative group">
                {/* Left Fade */}
                <div className="absolute left-0 top-0 h-full w-20 z-10 pointer-events-none bg-gradient-to-r from-white to-transparent" />
                
                {/* Sliding Container */}
                <div className="flex min-w-[200%] animate-[marqueeScroll_10s_linear_infinite] sm:animate-[marqueeScroll_40s_linear_infinite] group-hover:[animation-play-state:paused] gap-4">
                    {duplicatedCategories.map((category, index) => (
                        <button 
                            key={`${category}-${index}`} 
                            onClick={() => handleCategoryClick(category)}
                            className="px-6 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-600 text-sm font-medium hover:bg-slate-900 hover:text-white hover:shadow-lg active:scale-95 transition-all duration-300 whitespace-nowrap cursor-pointer flex-shrink-0"
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Right Fade */}
                <div className="absolute right-0 top-0 h-full w-20 md:w-40 z-10 pointer-events-none bg-gradient-to-l from-white to-transparent" />
            </div>
        </div>
    )
}

export default CategoriesMarquee
