'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, Lock, Shield, CreditCard } from "lucide-react"
import Loading from "@/components/Loading"

export default function SettingsPage() {
    const router = useRouter()
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const userData = localStorage.getItem('user')
            if (userData) {
                try {
                    setUser(JSON.parse(userData))
                } catch (error) {
                    console.error('Error parsing user data:', error)
                }
            } else {
                router.push('/login')
            }
        }
        setLoading(false)
    }, [router])

    if (loading) return <Loading />

    if (!user) return null

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-800 mb-8">Settings</h1>

                <div className="space-y-4">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Bell size={20} className="text-slate-600" />
                            <h2 className="text-xl font-semibold text-slate-800">Notifications</h2>
                        </div>
                        <p className="text-slate-500">Manage your notification preferences</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Lock size={20} className="text-slate-600" />
                            <h2 className="text-xl font-semibold text-slate-800">Privacy & Security</h2>
                        </div>
                        <p className="text-slate-500">Manage your privacy and security settings</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <CreditCard size={20} className="text-slate-600" />
                            <h2 className="text-xl font-semibold text-slate-800">Payment Methods</h2>
                        </div>
                        <p className="text-slate-500">Manage your payment methods</p>
                    </div>
                </div>
            </div>
        </div>
    )
}


















