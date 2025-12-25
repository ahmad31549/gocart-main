'use client'
import { useEffect, useState } from "react"
import { SaveIcon, EyeIcon, EyeOffIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminPayments() {
    const [loading, setLoading] = useState(true)
    const [showStripeSecret, setShowStripeSecret] = useState(false)
    const [paymentSettings, setPaymentSettings] = useState({
        stripePublishableKey: '',
        stripeSecretKey: '',
        codEnabled: true,
        stripeEnabled: false
    })

    const fetchSettings = async () => {
        // TODO: Fetch from API
        setPaymentSettings({
            stripePublishableKey: '',
            stripeSecretKey: '',
            codEnabled: true,
            stripeEnabled: false
        })
        setLoading(false)
    }

    const handleSave = async (e) => {
        e.preventDefault()
        try {
            // TODO: Save API
            toast.success('Payment settings saved successfully')
            fetchSettings()
        } catch (error) {
            toast.error('Failed to save settings')
        }
    }

    useEffect(() => {
        fetchSettings()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-40">
            <h1 className="text-2xl mb-6">Payment <span className="text-slate-800 font-medium">Settings</span></h1>

            <form onSubmit={handleSave} className="max-w-2xl space-y-6">
                {/* Stripe Settings */}
                <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">Stripe Payment Gateway</h2>
                    
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-4">
                            <input
                                type="checkbox"
                                id="stripeEnabled"
                                checked={paymentSettings.stripeEnabled}
                                onChange={(e) => setPaymentSettings({ ...paymentSettings, stripeEnabled: e.target.checked })}
                                className="w-4 h-4"
                            />
                            <label htmlFor="stripeEnabled" className="text-sm font-medium">
                                Enable Stripe Payments
                            </label>
                        </div>

                        {paymentSettings.stripeEnabled && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Stripe Publishable Key</label>
                                    <input
                                        type="text"
                                        value={paymentSettings.stripePublishableKey}
                                        onChange={(e) => setPaymentSettings({ ...paymentSettings, stripePublishableKey: e.target.value })}
                                        placeholder="pk_test_..."
                                        className="w-full p-2 border border-slate-200 rounded-md"
                                    />
                                    <p className="text-xs text-slate-400 mt-1">Your Stripe publishable API key</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Stripe Secret Key</label>
                                    <div className="relative">
                                        <input
                                            type={showStripeSecret ? "text" : "password"}
                                            value={paymentSettings.stripeSecretKey}
                                            onChange={(e) => setPaymentSettings({ ...paymentSettings, stripeSecretKey: e.target.value })}
                                            placeholder="sk_test_..."
                                            className="w-full p-2 border border-slate-200 rounded-md pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowStripeSecret(!showStripeSecret)}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showStripeSecret ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">Your Stripe secret API key (keep this secure)</p>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <p className="text-sm text-blue-800">
                                        <strong>Note:</strong> Get your Stripe API keys from{' '}
                                        <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="underline">
                                            Stripe Dashboard
                                        </a>
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* COD Settings */}
                <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">Cash on Delivery (COD)</h2>
                    
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="codEnabled"
                            checked={paymentSettings.codEnabled}
                            onChange={(e) => setPaymentSettings({ ...paymentSettings, codEnabled: e.target.checked })}
                            className="w-4 h-4"
                        />
                        <label htmlFor="codEnabled" className="text-sm font-medium">
                            Enable Cash on Delivery
                        </label>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                        Allow customers to pay with cash when the order is delivered
                    </p>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        className="flex items-center gap-2 bg-slate-700 text-white px-6 py-2 rounded-lg hover:bg-slate-800 transition"
                    >
                        <SaveIcon size={18} />
                        Save Settings
                    </button>
                </div>
            </form>
        </div>
    )
}



















