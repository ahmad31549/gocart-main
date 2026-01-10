'use client'

const WhatsAppButton = () => {
    const phoneNumber = '+923330596333'
    const message = 'Hello! I am interested in your products.'
    
    const handleClick = () => {
        const whatsappUrl = `https://wa.me/${phoneNumber.replace(/\+/g, '')}?text=${encodeURIComponent(message)}`
        window.open(whatsappUrl, '_blank')
    }

    return (
        <button
            onClick={handleClick}
            className="fixed bottom-6 right-6 z-50 flex items-center justify-center size-14 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 group"
            aria-label="Contact us on WhatsApp"
        >
            {/* WhatsApp Icon SVG */}
            <svg 
                viewBox="0 0 32 32" 
                className="w-8 h-8"
                fill="currentColor"
            >
                <path d="M16 0c-8.837 0-16 7.163-16 16 0 2.825 0.737 5.607 2.137 8.048l-2.137 7.952 7.933-2.127c2.42 1.37 5.173 2.127 8.067 2.127 8.837 0 16-7.163 16-16s-7.163-16-16-16zM16 29.467c-2.482 0-4.908-0.646-7.07-1.87l-0.507-0.292-4.713 1.262 1.262-4.669-0.292-0.508c-1.207-2.100-1.847-4.507-1.847-6.923 0-7.435 6.050-13.485 13.485-13.485s13.485 6.050 13.485 13.485c0 7.435-6.050 13.485-13.485 13.485zM21.960 18.245c-0.293-0.146-1.733-0.854-2.001-0.951-0.267-0.098-0.462-0.146-0.657 0.146s-0.755 0.951-0.926 1.146c-0.171 0.195-0.342 0.220-0.635 0.073-0.293-0.146-1.237-0.456-2.356-1.453-0.871-0.777-1.459-1.737-1.630-2.030s-0.018-0.451 0.128-0.597c0.131-0.131 0.293-0.342 0.439-0.513s0.195-0.293 0.293-0.488c0.098-0.195 0.049-0.366-0.024-0.513s-0.657-1.582-0.901-2.168c-0.238-0.571-0.48-0.494-0.657-0.503-0.171-0.009-0.366-0.011-0.561-0.011s-0.513 0.073-0.781 0.366c-0.268 0.293-1.024 1.001-1.024 2.441s1.048 2.833 1.194 3.028c0.146 0.195 2.059 3.138 4.987 4.403 0.697 0.301 1.241 0.481 1.665 0.616 0.7 0.222 1.337 0.191 1.841 0.116 0.562-0.084 1.733-0.708 1.977-1.391s0.244-1.269 0.171-1.391c-0.073-0.122-0.268-0.195-0.561-0.342z"/>
            </svg>
            
            {/* Ripple effect on hover */}
            <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20 group-hover:opacity-30"></span>
        </button>
    )
}

export default WhatsAppButton