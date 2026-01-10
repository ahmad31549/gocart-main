'use client'
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { MailIcon, ArrowLeftIcon, CheckCircleIcon, LockIcon, EyeIcon, EyeOffIcon, Calculator } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { useSiteSettings } from "@/hooks/useSiteSettings"

export default function ForgotPasswordPage() {
    const router = useRouter()
    const { settings } = useSiteSettings()

    // Preload logo to prevent flashing
    useEffect(() => {
        if (typeof window !== 'undefined' && settings.siteLogo) {
            const img = new window.Image()
            img.src = settings.siteLogo
        }
    }, [settings.siteLogo])

    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState(1) // 1: Email & Math, 2: New Password, 3: Success
    
    // Step 1 State
    const [email, setEmail] = useState('')
    const [mathProblem, setMathProblem] = useState({ q: '', a: 0 })
    const [mathAnswer, setMathAnswer] = useState('')
    
    // Step 2 State
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    // Generate math problem on load
    useEffect(() => {
        generateMathProblem()
    }, [])

    const generateMathProblem = () => {
        const num1 = Math.floor(Math.random() * 10) + 1
        const num2 = Math.floor(Math.random() * 10) + 1
        setMathProblem({
            q: `${num1} + ${num2} = ?`,
            a: num1 + num2
        })
        setMathAnswer('')
    }

    const handleVerify = async (e) => {
        e.preventDefault()
        
        // Check Math
        if (parseInt(mathAnswer) !== mathProblem.a) {
            toast.error('Incorrect math answer. Please try again.')
            generateMathProblem()
            return
        }

        setLoading(true)
        
        // Verify email exists (optional check, or just move to next step and let API handle it)
        // Here we'll simulate a check or just assume valid formatting for now to keep it simpler/faster UI.
        // Actually, let's verify if we want to be nice, but request didn't strictly require email verification API separate.
        // Let's just move to step 2 if math is good.
        
        setTimeout(() => {
            setLoading(false)
            setStep(2)
            toast.success('Verification successful!')
        }, 800)
    }

    const handleResetPassword = async (e) => {
        e.preventDefault()
        
        if (password !== confirmPassword) {
            toast.error('Passwords do not match')
            return
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters')
            return
        }

        setLoading(true)

        try {
            const response = await fetch('/api/auth/reset-password-bypass', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            })

            const data = await response.json()

            if (!response.ok) {
                if (response.status === 404) {
                    toast.error('Email not found in our database')
                    setStep(1) // Go back to start
                } else {
                    toast.error(data.error || 'Failed to reset password')
                }
                setLoading(false)
                return
            }

            setStep(3)
            setLoading(false)
            
        } catch (error) {
            console.error(error)
            toast.error('Something went wrong. Please try again.')
            setLoading(false)
        }
    }

    if (step === 3) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12">
                <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
                    <div className="flex flex-col items-center mb-6">
                        <Image 
                            src={settings.siteLogo} 
                            alt={settings.siteTitle} 
                            width={80} 
                            height={80} 
                            className="w-20 h-20 object-contain mb-4" 
                            priority
                            onError={(e) => { e.currentTarget.src = '/logo.png' }}
                        />
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                            <CheckCircleIcon size={40} className="text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800 mb-2">Password Reset!</h1>
                        <p className="text-slate-500 text-sm">
                            Your password has been changed successfully. You can now login with your new password.
                        </p>
                    </div>

                    <Link
                        href="/login"
                        className="block w-full bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition font-medium"
                    >
                        Back to Login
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
                        src={settings.siteLogo} 
                        alt={settings.siteTitle} 
                        width={80} 
                        height={80} 
                        className="w-20 h-20 object-contain mb-4" 
                        priority
                        onError={(e) => { e.currentTarget.src = '/logo.png' }}
                    />
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
                        {step === 1 ? 'Forgot Password?' : 'Reset Password'}
                    </h1>
                    <p className="text-slate-500 text-sm text-center">
                        {step === 1 
                            ? "Complete the verification below to reset your password." 
                            : "Enter your new password below."}
                    </p>
                </div>

                {step === 1 ? (
                    /* Step 1: Verification Form */
                    <form onSubmit={handleVerify} className="space-y-5">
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
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Calculator size={16} className="inline mr-1" />
                                Security Check: {mathProblem.q}
                            </label>
                            <input
                                type="number"
                                value={mathAnswer}
                                onChange={(e) => setMathAnswer(e.target.value)}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition"
                                placeholder="Enter the answer"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                            {loading ? (
                                <>
                                    <span className="animate-spin">⏳</span>
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    <CheckCircleIcon size={18} />
                                    Verify & Continue
                                </>
                            )}
                        </button>
                    </form>
                ) : (
                    /* Step 2: New Password Form */
                    <form onSubmit={handleResetPassword} className="space-y-5">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <LockIcon size={16} className="inline mr-1" />
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10"
                                    placeholder="New password"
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
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <LockIcon size={16} className="inline mr-1" />
                                Confirm Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10"
                                    placeholder="Confirm new password"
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
                                    Resetting Password...
                                </>
                            ) : (
                                <>
                                    <CheckCircleIcon size={18} />
                                    Reset Password
                                </>
                            )}
                        </button>
                    </form>
                )}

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
            </div>
        </div>
    )
}

