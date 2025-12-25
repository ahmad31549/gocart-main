'use client'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function Banner() {

    const [isOpen, setIsOpen] = useState(true);
    const [settings, setSettings] = useState(null);

    useEffect(() => {
        fetch('/api/announcement')
            .then(res => res.json())
            .then(data => {
                if (data && data.isVisible) {
                    setSettings(data);
                } else {
                    setSettings(null); // Hide if not visible
                }
            })
            .catch(err => console.error("Failed to load banner settings"));
    }, []);

    const handleClaim = () => {
        // Optional: Add logic to claim coupon
        if(settings?.buttonLink && !settings.buttonLink.startsWith('/')) {
             // If it's a code action (future proofing), logic here
             
        }
    };

    if (!settings || !settings.isVisible || !isOpen) return null;

    return (
        <div 
            className="w-full px-6 py-1 font-medium text-sm text-center transition-all duration-300"
            style={{ 
                backgroundColor: settings.bgColor || '#a855f7', 
                color: settings.textColor || '#ffffff' 
            }}
        >
            <div className='flex items-center justify-between max-w-7xl mx-auto'>
                <p className="flex-1 text-center md:text-left">{settings.message}</p>
                
                <div className="flex items-center gap-4">
                    {settings.buttonText && (
                        <Link 
                            href={settings.buttonLink || '#'} 
                            className="text-slate-900 bg-white px-5 py-1.5 rounded-full text-xs font-bold hover:scale-105 transition-transform max-sm:hidden"
                            onClick={handleClaim}
                        >
                            {settings.buttonText}
                        </Link>
                    )}
                    
                    <button 
                        onClick={() => setIsOpen(false)} 
                        type="button" 
                        className="opacity-80 hover:opacity-100 transition-opacity p-1"
                        aria-label="Close announcement"
                    >
                         <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1.4 12.6L12.6 1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            <path d="M12.6 12.6L1.4 1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};