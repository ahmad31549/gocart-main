'use client'
import React, { useState } from 'react'
import Title from './Title'
import toast from 'react-hot-toast'
import { Mail, Clock, Phone } from 'lucide-react'

const Newsletter = () => {
    const [email, setEmail] = useState('')

    const handleSubscribe = (e) => {
        e.preventDefault()
        
        if (!email.trim()) {
            toast.error('Please enter your email address', {
                icon: '📧',
                duration: 3000,
            })
            return
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            toast.error('Please enter a valid email address', {
                icon: '⚠️',
                duration: 3000,
            })
            return
        }

        // Show professional message
        toast((t) => (
            <div className="flex flex-col gap-3 p-2">
                <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                        <Mail className="size-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-slate-800 text-sm mb-1">
                            Email Service Coming Soon!
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                            Thank you for your interest! Our newsletter service is currently being configured.
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 p-2 rounded-lg">
                    <Clock className="size-4" />
                    <span>Expected availability: Within 48 hours</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 p-2 rounded-lg">
                    <Phone className="size-4" />
                    <span>For immediate assistance, please contact our developer team</span>
                </div>

                <button
                    onClick={() => toast.dismiss(t.id)}
                    className="mt-2 w-full bg-slate-900 text-white text-xs font-medium py-2 px-4 rounded-lg hover:bg-slate-800 transition-colors"
                >
                    Got it, thanks!
                </button>
            </div>
        ), {
            duration: 8000,
            style: {
                maxWidth: '500px',
                padding: '16px',
            },
        })

        // Clear the input
        setEmail('')
    }

    return (
        <div className='flex flex-col items-center mx-4 my-20 sm:my-36'>
            <Title title="Join Newsletter" description="Subscribe to get exclusive deals, new arrivals, and insider updates delivered straight to your inbox every week." visibleButton={false} />
            <form onSubmit={handleSubscribe} className='flex bg-slate-100 text-sm p-1 rounded-full w-full max-w-xl my-6 sm:my-10 border-2 border-white ring ring-slate-200'>
                <input 
                    className='flex-1 pl-3 sm:pl-5 outline-none bg-transparent text-sm' 
                    type="text" 
                    placeholder='Enter your email address' 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    suppressHydrationWarning 
                />
                <button 
                    type="submit"
                    className='font-medium bg-green-500 text-white px-4 sm:px-7 py-2 sm:py-3 rounded-full hover:scale-103 active:scale-95 transition whitespace-nowrap text-xs sm:text-sm'
                >
                    Get Updates
                </button>
            </form>
        </div>
    )
}

export default Newsletter