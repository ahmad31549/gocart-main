'use client'

import React, { useEffect, useState } from 'react'
import PageTitle from "@/components/PageTitle"
import toast from 'react-hot-toast'
import { Edit2Icon, StarIcon, Trash2Icon } from 'lucide-react'
import Image from 'next/image'

export default function Reviews() {

    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [editModal, setEditModal] = useState(null) // { id, rating, review } | null
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

    const fetchReviews = async () => {
        try {
            const res = await fetch('/api/ratings?admin=true')
            if (res.ok) {
                const data = await res.json()
                setReviews(data.ratings)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to fetch reviews')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchReviews()
    }, [])

    const handleDelete = async (id) => {
        if(!confirm('Are you sure you want to delete this review?')) return;

        try {
            const res = await fetch(`/api/ratings?id=${id}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                toast.success('Review deleted')
                setReviews(reviews.filter(r => r.id !== id))
            } else {
                toast.error('Failed to delete review')
            }
        } catch (error) {
            console.error(error)
            toast.error('Error deleting review')
        }
    }

    const handleUpdate = async () => {
        if (!editModal) return;

        try {
            const res = await fetch(`/api/ratings`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editModal)
            })
            if (res.ok) {
                toast.success('Review updated')
                setReviews(reviews.map(r => r.id === editModal.id ? { ...r, ...editModal } : r))
                setEditModal(null)
            } else {
                toast.error('Failed to update review')
            }
        } catch (error) {
            console.error(error)
            toast.error('Error updating review')
        }
    }

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
        </div>
    )

    return (
        <div className="p-6">
            <PageTitle heading="Reviews & Ratings" text="Manage customer reviews" />

            {/* Reviews Table */}
            <div className="mt-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                        <tr>
                            <th className="px-6 py-4">Product</th>
                            <th className="px-6 py-4">Customer</th>
                            <th className="px-6 py-4">Rating</th>
                            <th className="px-6 py-4">Review</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {reviews.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                                    No reviews found.
                                </td>
                            </tr>
                        ) : (
                            // Pagination Slice
                            reviews.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((review) => {
                                // Image Parsing Logic
                                let imageUrl = '/default-product.png';
                                try {
                                    if (review.product?.images) {
                                        const parsed = typeof review.product.images === 'string' ? JSON.parse(review.product.images) : review.product.images;
                                        if (Array.isArray(parsed) && parsed.length > 0) imageUrl = parsed[0];
                                    }
                                } catch (e) {}

                                return (
                                    <tr key={review.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center overflow-hidden">
                                                    <Image src={imageUrl} alt="" width={40} height={40} className="w-full h-full object-cover" />
                                                </div>
                                                <span className="font-medium text-slate-700 max-w-[150px] truncate" title={review.product?.name}>{review.product?.name || 'Unknown Product'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {review.user?.image ? (
                                                    <Image src={review.user.image} width={24} height={24} className="rounded-full" alt="" />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                                        {review.user?.name?.[0] || 'U'}
                                                    </div>
                                                )}
                                                <span className="text-sm text-slate-600">{review.user?.name || 'Guest'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-0.5">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <StarIcon 
                                                        key={i} 
                                                        size={14} 
                                                        className={i < review.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} 
                                                    />
                                                ))}
                                                <span className="ml-2 text-xs font-semibold text-slate-500">{review.rating}.0</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm text-slate-600 line-clamp-2 max-w-[300px]" title={review.review}>
                                                {review.review || <span className="italic text-slate-400">No text review</span>}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => setEditModal(review)}
                                                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                    title="Edit Review"
                                                >
                                                    <Edit2Icon size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(review.id)}
                                                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    title="Delete Review"
                                                >
                                                    <Trash2Icon size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
                </div>

                {/* Pagination Controls */}
                {reviews.length > itemsPerPage && (
                    <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                        <span className="text-sm text-slate-500">
                            Showing <span className="font-semibold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, reviews.length)}</span> of <span className="font-semibold text-slate-700">{reviews.length}</span> results
                        </span>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 text-sm font-medium rounded-md bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>
                            <span className="px-3 py-1 text-sm font-medium rounded-md bg-slate-900 text-white">
                                {currentPage}
                            </span>
                            <button 
                                onClick={() => setCurrentPage(p => Math.min(Math.ceil(reviews.length / itemsPerPage), p + 1))}
                                disabled={currentPage >= Math.ceil(reviews.length / itemsPerPage)}
                                className="px-3 py-1 text-sm font-medium rounded-md bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Edit Review</h3>
                        
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Rating</label>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <button 
                                        key={i}
                                        type="button"
                                        onClick={() => setEditModal({ ...editModal, rating: i + 1 })}
                                        className="focus:outline-none transition-transform active:scale-95"
                                    >
                                        <StarIcon 
                                            size={24} 
                                            className={i < editModal.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} 
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Review Content</label>
                            <textarea 
                                value={editModal.review || ''}
                                onChange={(e) => setEditModal({ ...editModal, review: e.target.value })}
                                rows="4"
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                                placeholder="Enter review text..."
                            ></textarea>
                        </div>

                        <div className="flex items-center justify-end gap-3">
                            <button 
                                onClick={() => setEditModal(null)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleUpdate}
                                className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-sm"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
