'use client'
import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { LockIcon, EyeIcon, EyeOffIcon, CheckCircleIcon } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { assets } from "@/assets/assets"

function ResetPasswordContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [passwordReset, setPasswordReset] = useState(false)
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    })

    const token = searchParams.get('token')

    useEffect(() => {
        if (!token) {
            toast.error('Invalid reset link')
            router.push('/forgot-password')
        }
    }, [token, router])

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match')
            return
        }

        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters')
            return
        }

        setLoading(true)
        
        try {
            // TODO: Reset Password API
            // const response = await fetch('/api/auth/reset-password', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({
            //         token,
            //         password: formData.password
            //     })
            // })
            // const data = await response.json()
            
            // For now, simulate password reset
            setTimeout(() => {
                setPasswordReset(true)
                toast.success('Password reset successfully!')
                setLoading(false)
            }, 1500)
        } catch (error) {
            toast.error('Failed to reset password. Please try again.')
            setLoading(false)
        }
    }

    if (passwordReset) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12">
                <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
                    <div className="flex flex-col items-center mb-6">
                        <Image 
                            src={assets.gs_logo} 
                            alt="ROYAL&LUXURY DECORE Logo" 
                            width={80} 
                            height={80} 
                            className="rounded-full mb-4" 
                        />
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                            <CheckCircleIcon size={40} className="text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800 mb-2">Password Reset Successful!</h1>
                        <p className="text-slate-500 text-sm">
                            Your password has been reset successfully. You can now login with your new password.
                        </p>
                    </div>

                    <Link
                        href="/login"
                        className="block w-full bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition font-medium text-center"
                    >
                        Go to Login
                    </Link>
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
                        src={assets.gs_logo} 
                        alt="ROYAL&LUXURY DECORE Logo" 
                        width={80} 
                        height={80} 
                        className="rounded-full mb-4" 
                    />
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Reset Password</h1>
                    <p className="text-slate-500 text-sm text-center">
                        Enter your new password below
                    </p>
                </div>

                {/* Reset Password Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <LockIcon size={16} className="inline mr-1" />
                            New Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10"
                                placeholder="At least 6 characters"
                                required
                                minLength={6}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                            >
                                {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                            </button>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                            Password must be at least 6 characters long
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <LockIcon size={16} className="inline mr-1" />
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10"
                                placeholder="Confirm your new password"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                            >
                                {showConfirmPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin">⏳</span>
                                Resetting password...
                            </>
                        ) : (
                            <>
                                <LockIcon size={18} />
                                Reset Password
                            </>
                        )}
                    </button>
                </form>

                {/* Back to Login */}
                <div className="mt-6 text-center">
                    <Link
                        href="/login"
                        className="text-slate-700 hover:text-slate-900 font-medium transition text-sm"
                    >
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading...</p>
                </div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    )
}

