'use client'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setProduct } from '@/lib/features/product/productSlice'

export default function InitData() {
    const dispatch = useDispatch()

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('/api/products')
                
                if (response.ok) {
                    const data = await response.json()
                    if (data.products) {
                        dispatch(setProduct(data.products))
                    }
                } else {
                    console.error('Failed to fetch initial products:', response.status, response.statusText)
                }
            } catch (error) {
                console.error('Failed to fetch initial products:', error)
            }
        }

        fetchProducts()
    }, [dispatch])

    return null
}
