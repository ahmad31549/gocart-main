'use client'
import React, { useEffect, useState } from 'react'
import Title from './Title'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'

const LatestProducts = ({ products: initialProducts }) => {

    const [mounted, setMounted] = useState(false);
    
    // Show 10 products (2 rows of 5 on large screens)
    const displayQuantity = 10 
    const reduxProducts = useSelector(state => state.product.list)
    const products = initialProducts || reduxProducts

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted && !initialProducts) return <div className='px-6 my-20 max-w-7xl mx-auto min-h-[400px]'>Loading...</div>;

    return (
        <div className='px-4 sm:px-6 my-10 sm:my-20 max-w-7xl mx-auto'>
            {/* Header with Title and "View More" link contained in Title component */}
            <Title 
                title='Latest Products' 
                description={`Showing ${Math.min(displayQuantity, products.length)} of ${products.length} products`} 
                href='/shop' 
            />

            {/* Grid Layout - Optimized for mobile (2 cols) */}
            <div className='mt-6 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 gap-y-6 sm:gap-y-8'>
                {products.length > 0 ? (
                    products
                        .slice()
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .slice(0, displayQuantity)
                        .map((product, index) => (
                            <ProductCard key={index} product={product} />
                        ))
                ) : (
                    <div className="col-span-full text-center text-slate-500 py-10">
                        No products found.
                    </div>
                )}
            </div>

            {/* Optional Bottom Button if user wants explicit action */}
            {products.length > displayQuantity && (
                <div className="mt-12 flex justify-center">
                    <a 
                        href="/shop" 
                        className="px-8 py-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-full font-medium hover:bg-slate-900 hover:text-white transition shadow-sm hover:shadow-md"
                    >
                        View All Products
                    </a>
                </div>
            )}
        </div>
    )
}

export default LatestProducts