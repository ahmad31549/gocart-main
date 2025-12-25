'use client'
import React, { useEffect, useState } from 'react'
import Title from './Title'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'

const RelatedProducts = ({ currentProductId, categoryId }) => {

    const [mounted, setMounted] = useState(false);
    
    const displayQuantity = 5
    const reduxProducts = useSelector(state => state.product.list)
    
    // Filter logic:
    // 1. Exclude current product
    // 2. Ideally match category (if categoryId provided)
    // 3. Keep standard fallback
    const relatedProducts = reduxProducts.filter(product => {
        if (product.id === currentProductId) return false;
        // If we want detailed category matching:
        // if (categoryId && product.category?.id !== categoryId && product.categoryId !== categoryId) return false;
        return true;
    }).slice(0, displayQuantity);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;
    
    if (relatedProducts.length === 0) return null;

    return (
        <div className='my-16 sm:my-24'>
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">You May Also Like</h2>
                <a href="/shop" className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition">View All</a>
            </div>

            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-8'>
                {relatedProducts.map((product, index) => (
                    <ProductCard key={index} product={product} />
                ))}
            </div>
        </div>
    )
}

export default RelatedProducts
