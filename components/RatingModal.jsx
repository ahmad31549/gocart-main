'use client'

import { Star } from 'lucide-react';
import React, { useState } from 'react'
import { XIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { addRating } from '@/lib/features/rating/ratingSlice';

const RatingModal = ({ ratingModal, setRatingModal }) => {

    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');

    const dispatch = useDispatch()
    const { orderId, productId } = ratingModal

    const handleSubmit = async () => {
        if (rating === 0) {
            return toast.error('Please select a rating');
        }
        
        const userStr = localStorage.getItem('user')
        if (!userStr) {
            return toast.error('You must be logged in')
        }
        
        let userId;
        let email;
        try {
            const userData = JSON.parse(userStr)
            userId = userData.id
            email = userData.email
        } catch(e) {
            return toast.error('Invalid user data')
        }

        try {
            const res = await fetch('/api/ratings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId,
                    productId,
                    rating,
                    review,
                    userId,
                    email
                })
            })

            const data = await res.json()

            if (res.ok) {
                toast.success('Rating submitted!')
                // Dispatch to update Redux (so the button disappears and star appears immediately)
                dispatch(addRating(data.rating))
                setRatingModal(null)
            } else {
                toast.error(data.message || 'Failed to submit rating')
            }
        } catch (error) {
            console.error(error)
            toast.error('Something went wrong')
        }
    }

    return (
        <div className='fixed inset-0 z-120 flex items-center justify-center bg-black/10'>
            <div className='bg-white p-8 rounded-lg shadow-lg w-96 relative'>
                <button onClick={() => setRatingModal(null)} className='absolute top-3 right-3 text-gray-500 hover:text-gray-700'>
                    <XIcon size={20} />
                </button>
                <h2 className='text-xl font-medium text-slate-600 mb-4'>Rate Product</h2>
                <div className='flex items-center justify-center mb-4'>
                    {Array.from({ length: 5 }, (_, i) => (
                        <Star
                            key={i}
                            className={`size-8 cursor-pointer ${rating > i ? "text-green-400 fill-current" : "text-gray-300"}`}
                            onClick={() => setRating(i + 1)}
                        />
                    ))}
                </div>
                <textarea
                    className='w-full p-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-400'
                    placeholder='Write your review (optional)'
                    rows='4'
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                ></textarea>
                <button 
                    onClick={handleSubmit} 
                    disabled={rating === 0}
                    className='w-full bg-slate-900 text-white py-2.5 font-medium rounded-lg hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-900/20'
                >
                    Submit Rating
                </button>
            </div>
        </div>
    )
}

export default RatingModal