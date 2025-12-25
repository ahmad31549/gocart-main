'use client'
import { useEffect, useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'

const defaultContact = {
    heroTitle: 'Contact Us',
    heroSubtitle: "We'd love to hear from you. Get in touch with our team.",
    address: 'MOI mall F11 Markz 1st Floor Near by EQUATOR',
    phone: '+92 333 0542007',
    email: 'royalluxurydecor25@gmail.com',
    businessHours: 'Monday - Sunday\n11:00 AM - 11:00 PM',
    mapEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3319.5!2d72.989937!3d33.683060!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzPCsDQwJzU5LjAiTiA3MsKwNTknMjMuOCJF!5e0!3m2!1sen!2s!4v1234567890'
}

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    })
    const [contact, setContact] = useState(defaultContact)
    const [submitting, setSubmitting] = useState(false)
    const resolvedContact = { ...defaultContact, ...contact }

    useEffect(() => {
        window.scrollTo(0, 0)

        const fetchContact = async () => {
            try {
                const response = await fetch('/api/contact')
                if (!response.ok) throw new Error('Failed to load contact info')
                const data = await response.json()
                setContact(data.contact || defaultContact)
            } catch (error) {
                console.error('Contact fetch error:', error)
                setContact(defaultContact)
            }
        }

        fetchContact()
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)

        // Validate form
        if (!formData.name || !formData.email || !formData.message) {
            toast.error('Please fill in all required fields')
            setSubmitting(false)
            return
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(formData.email)) {
            toast.error('Please enter a valid email address')
            setSubmitting(false)
            return
        }

        try {
            // TODO: Connect to email service API
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            toast.success('Thank you! Your message has been sent. We will get back to you soon.')
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: '',
                message: ''
            })
        } catch (error) {
            console.error('Contact form error:', error)
            toast.error('Failed to send message. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 text-white py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center max-w-4xl mx-auto">
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
                            {resolvedContact.heroTitle}
                        </h1>
                        <p className="text-xl md:text-2xl text-indigo-100 leading-relaxed">
                            {resolvedContact.heroSubtitle}
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="grid lg:grid-cols-2 gap-12">
                    {/* Contact Information */}
                    <div className="space-y-8">
                        {/* Contact Info Card */}
                        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
                            <h2 className="text-3xl font-bold text-slate-900 mb-8">Get in Touch</h2>
                            
                            <div className="space-y-6">
                                {/* Address */}
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <MapPin className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 mb-1">Visit Our Showroom</h3>
                                        <p className="text-slate-600 leading-relaxed">
                                            {(resolvedContact.address || '').split('\n').map((line, idx) => (
                                                <span key={idx}>
                                                    {line}
                                                    <br />
                                                </span>
                                            ))}
                                        </p>
                                        <a 
                                            href={resolvedContact.mapEmbedUrl || 'https://www.google.com/maps?q=33.683060,72.989937'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-indigo-600 hover:text-indigo-700 font-medium mt-2 inline-block"
                                        >
                                            View on Google Maps →
                                        </a>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Phone className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 mb-1">Call Us</h3>
                                        <a 
                                            href={`tel:${(resolvedContact.phone || '').replace(/\s+/g, '')}`}
                                            className="text-slate-600 hover:text-indigo-600 text-lg font-medium transition"
                                        >
                                            {resolvedContact.phone}
                                        </a>
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Mail className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 mb-1">Email Us</h3>
                                        <a 
                                            href={`mailto:${resolvedContact.email}`}
                                            className="text-slate-600 hover:text-indigo-600 text-lg font-medium transition break-all"
                                        >
                                            {resolvedContact.email}
                                        </a>
                                    </div>
                                </div>

                                {/* Business Hours */}
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Clock className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 mb-1">Business Hours</h3>
                                        <p className="text-slate-600">
                                            {(resolvedContact.businessHours || '').split('\n').map((line, idx) => (
                                                <span key={idx}>
                                                    {line}
                                                    <br />
                                                </span>
                                            ))}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Map */}
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
                            <div className="h-80 w-full">
                                <iframe
                                    src={resolvedContact.mapEmbedUrl || defaultContact.mapEmbedUrl}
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

                    {/* Contact Form */}
                    <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
                        <div className="flex items-center gap-3 mb-8">
                            <MessageSquare className="text-indigo-600" size={32} />
                            <h2 className="text-3xl font-bold text-slate-900">Send Us a Message</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Name */}
                            <div>
                                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                    placeholder="John Doe"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                    placeholder="john@example.com"
                                />
                            </div>

                            {/* Phone */}
                            <div>
                                <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                    placeholder="+92 333 1234567"
                                />
                            </div>

                            {/* Subject */}
                            <div>
                                <label htmlFor="subject" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Subject
                                </label>
                                <input
                                    type="text"
                                    id="subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                    placeholder="How can we help you?"
                                />
                            </div>

                            {/* Message */}
                            <div>
                                <label htmlFor="message" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Message <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows={6}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
                                    placeholder="Tell us about your inquiry..."
                                ></textarea>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-4 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                            >
                                {submitting ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        <span>Sending...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send size={20} />
                                        <span>Send Message</span>
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Additional Info */}
                        <div className="mt-8 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                            <p className="text-sm text-slate-600 text-center">
                                <span className="font-semibold text-indigo-700">Response Time:</span> We typically respond within 24-48 hours during business days.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}








