'use client'

export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="text-center">
                {/* Modern Animated Loader */}
                <div className="relative w-24 h-24 mx-auto mb-8">
                    {/* Outer rotating ring */}
                    <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                    
                    {/* Primary spinning gradient ring */}
                    <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 border-r-blue-400 rounded-full animate-spin"></div>
                    
                    {/* Secondary counter-rotating ring */}
                    <div className="absolute inset-2 border-4 border-transparent border-b-slate-800 border-l-slate-700 rounded-full animate-spin-reverse"></div>
                    
                    {/* Center pulsing dot */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-slate-800 rounded-full animate-pulse"></div>
                    </div>
                </div>
                
                {/* Loading text with fade animation */}
                <div className="space-y-2 animate-pulse">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-slate-800 bg-clip-text text-transparent">
                        Loading
                    </h2>
                    <p className="text-sm text-slate-500 font-medium">Please wait while we prepare your content...</p>
                </div>
                
                {/* Animated dots */}
                <div className="flex items-center justify-center gap-2 mt-6">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-slate-800 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
            </div>
            
            <style jsx>{`
                @keyframes spin-reverse {
                    from {
                        transform: rotate(360deg);
                    }
                    to {
                        transform: rotate(0deg);
                    }
                }
                .animate-spin-reverse {
                    animation: spin-reverse 1.5s linear infinite;
                }
            `}</style>
        </div>
    )
}