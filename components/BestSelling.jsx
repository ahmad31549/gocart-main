'use client'
import React, { useEffect, useState } from 'react'
import Title from './Title'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'

const BestSelling = ({ products: initialProducts }) => {

    const [mounted, setMounted] = useState(false);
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
                title='Best Selling' 
                description={`Showing ${products.length < displayQuantity ? products.length : displayQuantity} of ${products.length} products`} 
                href='/shop' 
            />
            
            {/* Grid Layout - Optimized for mobile (2 cols) */}
            <div className='mt-6 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 gap-y-6 sm:gap-y-8'>
                {products.slice().sort((a, b) => b.rating.length - a.rating.length).slice(0, displayQuantity).map((product, index) => (
                    <ProductCard key={index} product={product} />
                ))}
            </div>
        </div>
    )
}

export default BestSelling