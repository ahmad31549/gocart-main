'use client'
import { useState, useEffect } from "react"
import Link from "next/link"
import { MailIcon, ArrowLeftIcon, CheckCircleIcon } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { useSiteSettings } from "@/hooks/useSiteSettings"

export default function ForgotPasswordPage() {
    const { settings } = useSiteSettings()

    // Preload logo to prevent flashing
    useEffect(() => {
        if (typeof window !== 'undefined' && settings.siteLogo) {
            const img = new window.Image()
            img.src = settings.siteLogo
        }
    }, [settings.siteLogo])
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [emailSent, setEmailSent] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        
        try {
            // TODO: Forgot Password API
            // const response = await fetch('/api/auth/forgot-password', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({ email })
            // })
            // const data = await response.json()
            
            // For now, simulate sending email
            setTimeout(() => {
                setEmailSent(true)
                toast.success('Password reset link sent to your email!')
                setLoading(false)
            }, 1500)
        } catch (error) {
            toast.error('Failed to send reset link. Please try again.')
            setLoading(false)
        }
    }

    if (emailSent) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12">
                <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
                    {/* Logo */}
                    <div className="flex flex-col items-center mb-6">
                        <Image 
                            src={settings.siteLogo} 
                            alt={settings.siteTitle} 
                            width={80} 
                            height={80} 
                            className="w-20 h-20 object-contain mb-4" 
                            priority
                            fetchPriority="high"
                            loading="eager"
                            onError={(e) => { e.currentTarget.src = '/logo.png' }}
                        />
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                            <CheckCircleIcon size={40} className="text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800 mb-2">Check Your Email</h1>
                        <p className="text-slate-500 text-sm">
                            We've sent a password reset link to <strong>{email}</strong>
                        </p>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-800">
                            <strong>Didn't receive the email?</strong> Check your spam folder or try again in a few minutes.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={() => setEmailSent(false)}
                            className="w-full bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition font-medium"
                        >
                            Resend Email
                        </button>
                        <Link
                            href="/login"
                            className="block w-full text-center text-slate-700 hover:text-slate-900 font-medium transition"
                        >
                            Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                {/* Logo */}
                <div className="flex flex-col items-center mb-8">
                    <Image 
                        src={settings.siteLogo} 
                        alt={settings.siteTitle} 
                        width={80} 
                        height={80} 
                        className="w-20 h-20 object-contain mb-4" 
                        onError={(e) => { e.currentTarget.src = '/logo.png' }}
                    />
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Forgot Password?</h1>
                    <p className="text-slate-500 text-sm text-center">
                        No worries! Enter your email address and we'll send you a link to reset your password.
                    </p>
                </div>

                {/* Forgot Password Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <MailIcon size={16} className="inline mr-1" />
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition"
                            placeholder="you@example.com"
                            required
                        />
                        <p className="text-xs text-slate-400 mt-1">
                            Enter the email address associated with your account
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin">⏳</span>
                                Sending reset link...
                            </>
                        ) : (
                            <>
                                <MailIcon size={18} />
                                Send Reset Link
                            </>
                        )}
                    </button>
                </form>

                {/* Back to Login */}
                <div className="mt-6 text-center">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900 font-medium transition text-sm"
                    >
                        <ArrowLeftIcon size={16} />
                        Back to Login
                    </Link>
                </div>

                {/* Help Text */}
                <div className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs text-slate-600 text-center">
                        <strong>Remember your password?</strong>{' '}
                        <Link href="/login" className="text-slate-800 hover:underline font-medium">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

