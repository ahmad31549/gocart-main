'use client'
import { useEffect } from 'react'
import { Award, Heart, Sparkles, Users, Clock, MapPin } from 'lucide-react'

export default function AboutPage() {
    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 text-white py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center max-w-4xl mx-auto">
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
                            About <span className="text-yellow-400">ROYAL&LUXURY DECORE</span>
                        </h1>
                        <p className="text-xl md:text-2xl text-indigo-100 leading-relaxed">
                            Discover the art of timeless luxury
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-16">
                {/* Mission Statement */}
                <div className="mb-20">
                    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-slate-100">
                        <div className="flex items-center gap-3 mb-6">
                            <Sparkles className="text-indigo-600" size={32} />
                            <h2 className="text-3xl font-bold text-slate-900">Our Mission</h2>
                        </div>
                        <p className="text-lg text-slate-700 leading-relaxed mb-6">
                            Discover the art of timeless luxury with <span className="font-semibold text-indigo-600">Royal Luxury Decor</span>. We curate exceptional antique and vintage pieces that redefine opulent living. Each item is a conversation starter, hand-selected to infuse your modern space with the unmistakable gravity of history and unparalleled craftsmanship.
                        </p>
                        <p className="text-2xl font-bold text-slate-900 italic text-center mt-8 pt-8 border-t border-slate-200">
                            Elevate your home from beautiful to <span className="text-indigo-600">breathtaking</span>.
                        </p>
                    </div>
                </div>

                {/* Values Section */}
                <div className="grid md:grid-cols-3 gap-8 mb-20">
                    <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
                            <Award className="text-white" size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Curated Excellence</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Every piece in our collection is meticulously selected for its quality, authenticity, and timeless appeal. We don't just sell furniture—we offer heirlooms.
                        </p>
                    </div>

                    <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mb-6">
                            <Heart className="text-white" size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Passion for History</h3>
                        <p className="text-slate-600 leading-relaxed">
                            We believe that every antique tells a story. Our pieces carry the weight of history, bringing character and depth to contemporary living spaces.
                        </p>
                    </div>

                    <div className="bg-white rounded-xl p-8 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow">
                        <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mb-6">
                            <Users className="text-white" size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Your Vision, Our Expertise</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Our team of design experts helps you find the perfect pieces that reflect your unique style and elevate your living experience.
                        </p>
                    </div>
                </div>

                {/* Why Choose Us */}
                <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-50 rounded-2xl p-8 md:p-12 mb-20 border border-indigo-100">
                    <h2 className="text-4xl font-bold text-slate-900 text-center mb-12">Why Choose Royal Luxury Decor?</h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">1</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">Authentic Antiques</h3>
                                <p className="text-slate-600">Each piece is verified for authenticity and comes with detailed provenance information.</p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">2</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">Expert Restoration</h3>
                                <p className="text-slate-600">Our craftsmen ensure every piece is restored to its original glory while maintaining its historical integrity.</p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">3</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">Personalized Service</h3>
                                <p className="text-slate-600">From consultation to delivery, we provide white-glove service tailored to your needs.</p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">4</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">Global Shipping</h3>
                                <p className="text-slate-600">We carefully package and ship our treasures worldwide, ensuring they arrive in perfect condition.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Visit Us Section */}
                <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-slate-100">
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-6">
                                <MapPin className="text-indigo-600" size={32} />
                                <h2 className="text-3xl font-bold text-slate-900">Visit Our Showroom</h2>
                            </div>
                            <p className="text-lg text-slate-700 mb-6">
                                Experience our curated collection in person at our elegant showroom. Our expert team is ready to help you find the perfect pieces for your home.
                            </p>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <MapPin className="text-indigo-600 mt-1" size={20} />
                                    <div>
                                        <p className="font-semibold text-slate-900">Location</p>
                                        <p className="text-slate-600">MOI mall F11 Markz 1st Floor Near by EQUATOR</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Clock className="text-indigo-600 mt-1" size={20} />
                                    <div>
                                        <p className="font-semibold text-slate-900">Business Hours</p>
                                        <p className="text-slate-600">11:00 AM to 11:00 PM (Daily)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="w-full md:w-96 h-64 bg-slate-200 rounded-xl overflow-hidden">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3319.5!2d72.989937!3d33.683060!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzPCsDQwJzU5LjAiTiA3MsKwNTknMjMuOCJF!5e0!3m2!1sen!2s!4v1234567890"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="w-full h-full"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}


















