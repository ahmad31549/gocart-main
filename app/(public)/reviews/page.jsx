'use client'

import React, { useEffect, useState } from 'react'
import PageTitle from "@/components/PageTitle"
import toast from 'react-hot-toast'
import { StarIcon, PackageIcon, Trash2Icon, ClipboardListIcon, HistoryIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import RatingModal from '@/components/RatingModal'

// Reusing image logic
const getImageUrl = (item) => {
    let imageUrl = '/default-product.png';
    try {
        if (item.product?.images) {
            const parsed = typeof item.product.images === 'string' ? JSON.parse(item.product.images) : item.product.images;
            if (Array.isArray(parsed) && parsed.length > 0) imageUrl = parsed[0];
        } else if (item.images) { // Support direct product object
             const parsed = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
             if (Array.isArray(parsed) && parsed.length > 0) imageUrl = parsed[0];
        }
    } catch (e) {}
    return imageUrl;
}

export default function MyReviews() {

    const [activeTab, setActiveTab] = useState('pending') // pending | history
    const [reviews, setReviews] = useState([])
    const [pendingItems, setPendingItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [ratingModal, setRatingModal] = useState(null)

    // Helper to refresh data
    const refreshData = async () => {
        setLoading(true)
        try {
            const userStr = localStorage.getItem('user')
            if (!userStr) {
                setLoading(false)
                return
            }
            const user = JSON.parse(userStr)

            // 1. Fetch Ratings - using both ID and email
            const resRatings = await fetch(`/api/ratings?userId=${user.id}&email=${encodeURIComponent(user.email)}`)
            let fetchedRatings = []
            if (resRatings.ok) {
                 const data = await resRatings.json()
                 fetchedRatings = data.ratings
                 setReviews(fetchedRatings)
            }

            // 2. Fetch Delivered Orders to find pending - using both ID and email
            const resOrders = await fetch(`/api/orders?userId=${user.id}&email=${encodeURIComponent(user.email)}&status=DELIVERED`)
            if (resOrders.ok) {
                const data = await resOrders.json()
                const orders = data.orders || []
                
                const pending = []
                orders.forEach(order => {
                    order.orderItems.forEach(item => {
                        // Check if this item is already rated in this order
                        const isRated = fetchedRatings.some(r => r.orderId === order.id && r.productId === item.product.id)
                        if (!isRated) {
                            pending.push({
                                ...item,
                                orderId: order.id,
                                orderDate: order.createdAt
                            })
                        }
                    })
                })
                setPendingItems(pending)
            }

        } catch (error) {
            console.error(error)
            toast.error('Failed to fetch data')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        refreshData()
    }, [ratingModal]) // Refresh when modal closes (rating submitted)? No, handle explicitly

    // Better to handle refresh explicitly when rating submitted
    const handleRatingSubmitted = (newRating) => {
        // Ideally we just move the item from pending to reviews locally to avoid re-fetch
        // But re-fetching is safer for sync
        setRatingModal(null)
        refreshData()
    }


    const handleDelete = async (id) => {
        if(!confirm('Are you sure you want to delete this review?')) return;

        try {
            const res = await fetch(`/api/ratings?id=${id}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                toast.success('Review deleted')
                setReviews(reviews.filter(r => r.id !== id))
                // Note: Deleted review technically makes it "Pending" again if we were tracking strict order items
                // So refreshing might be good to show it back in Pending list
                refreshData() 
            } else {
                toast.error('Failed to delete review')
            }
        } catch (error) {
            console.error(error)
            toast.error('Error deleting review')
        }
    }

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
        </div>
    )

    return (
        <div className="min-h-screen px-4 py-8 md:px-8 max-w-7xl mx-auto">
            <PageTitle heading="My Reviews" text="Manage your product ratings and reviews" />

            {/* Tabs */}
            <div className="flex border-b border-slate-200 mt-6 mb-6">
                <button 
                    onClick={() => setActiveTab('pending')}
                    className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm transition-all border-b-2 ${activeTab === 'pending' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <ClipboardListIcon size={18} />
                    To Review
                    {pendingItems.length > 0 && (
                        <span className="bg-rose-100 text-rose-600 text-xs px-2 py-0.5 rounded-full">{pendingItems.length}</span>
                    )}
                </button>
                <button 
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm transition-all border-b-2 ${activeTab === 'history' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <HistoryIcon size={18} />
                    History
                    {reviews.length > 0 && (
                        <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{reviews.length}</span>
                    )}
                </button>
            </div>

            {/* Content */}
            {activeTab === 'pending' ? (
                <div className="space-y-4">
                    {pendingItems.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                                <PackageIcon size={32} />
                            </div>
                            <h2 className="text-xl font-semibold text-slate-800 mb-2">No Pending Reviews</h2>
                            <p className="text-slate-500 max-w-md mb-6">You have reviewed all your delivered products. Great job!</p>
                            <Link href="/shop" className="px-6 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors">
                                Continue Shopping
                            </Link>
                        </div>
                    ) : (
                        pendingItems.map((item, idx) => {
                            const imageUrl = getImageUrl(item)
                            return (
                                <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-6 items-center">
                                    <div className="shrink-0">
                                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-lg bg-slate-100 overflow-hidden relative border border-slate-100">
                                            <Image 
                                                src={imageUrl} 
                                                alt={item.product.name} 
                                                fill
                                                className="object-contain p-2 mix-blend-multiply"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex-1 w-full text-center sm:text-left">
                                        <h3 className="font-bold text-slate-800 text-lg mb-1">{item.product.name}</h3>
                                        <p className="text-sm text-slate-500 mb-2">Purchased on {new Date(item.orderDate).toLocaleDateString()}</p>
                                        <p className="text-slate-900 font-medium">Qty: {item.quantity}</p>
                                    </div>
                                    <button 
                                        onClick={() => setRatingModal({ orderId: item.orderId, productId: item.product.id })}
                                        className="shrink-0 px-6 py-2.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 active:scale-95"
                                    >
                                        Rate Product
                                    </button>
                                </div>
                            )
                        })
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {reviews.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                                <StarIcon size={32} />
                            </div>
                            <h2 className="text-xl font-semibold text-slate-800 mb-2">No History Yet</h2>
                            <p className="text-slate-500 max-w-md mb-6">You haven't rated any products yet.</p>
                        </div>
                    ) : (
                        reviews.map((review) => {
                            let imageUrl = getImageUrl(review);
                            return (
                                <div key={review.id} className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-6">
                                     {/* Product Image */}
                                     <div className="shrink-0">
                                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-lg bg-slate-100 overflow-hidden relative border border-slate-100">
                                            <Image 
                                                src={imageUrl} 
                                                alt={review.product?.name || 'Product'} 
                                                fill
                                                className="object-contain p-2 mix-blend-multiply"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                                            <div>
                                                <h3 className="font-bold text-slate-800 text-lg">{review.product?.name || 'Unknown Product'}</h3>
                                                <div className="flex items-center gap-1 mt-1">
                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                        <StarIcon 
                                                            key={i} 
                                                            size={16} 
                                                            className={i < review.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} 
                                                        />
                                                    ))}
                                                    <span className="text-sm font-medium text-slate-600 ml-2">{review.rating}.0</span>
                                                </div>
                                            </div>
                                            
                                            <div className="text-xs text-slate-400 font-medium whitespace-nowrap bg-slate-50 px-2 py-1 rounded">
                                                {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                            </div>
                                        </div>

                                        <p className="text-slate-600 text-sm leading-relaxed mb-4">
                                            {review.review || <span className="italic text-slate-400">No review text provided.</span>}
                                        </p>

                                        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
                                            <div className="flex items-center gap-2">
                                                <Link href={`/product/${review.productId}`} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
                                                    View Product
                                                </Link>
                                            </div>
                                            <button 
                                                onClick={() => handleDelete(review.id)}
                                                className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-md transition-colors"
                                            >
                                                <Trash2Icon size={14} /> Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            )}

            {ratingModal && <RatingModal ratingModal={ratingModal} setRatingModal={handleRatingSubmitted} />}
        </div>
    )
}
