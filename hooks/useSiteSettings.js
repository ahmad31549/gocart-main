'use client'
import { useState, useEffect } from 'react'

// Default settings to show immediately (no loading delay)
const DEFAULT_SETTINGS = {
    siteTitle: 'ROYAL&LUXURY DECORE',
    siteTitlePart1: 'ROYAL&LUXURY',
    siteTitlePart2: 'DECORE',
    siteLogo: '/logo.png',
    siteFavicon: '/favicon.ico',
    siteTitleColor1: '#1e293b',
    siteTitleColor2: '#dc2626'
}

export function useSiteSettings(initialData) {
    const [settings, setSettings] = useState(initialData || DEFAULT_SETTINGS)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch(`/api/settings?t=${Date.now()}`, { cache: 'no-store' })
                const data = await res.json()
                if (data.settings) {
                    setSettings({
                        siteTitle: data.settings.siteTitle || DEFAULT_SETTINGS.siteTitle,
                        siteTitlePart1: data.settings.siteTitlePart1 || DEFAULT_SETTINGS.siteTitlePart1,
                        siteTitlePart2: data.settings.siteTitlePart2 || DEFAULT_SETTINGS.siteTitlePart2,
                        siteLogo: data.settings.siteLogo || DEFAULT_SETTINGS.siteLogo,
                        siteFavicon: data.settings.siteFavicon || DEFAULT_SETTINGS.siteFavicon,
                        siteTitleColor1: data.settings.siteTitleColor1 || DEFAULT_SETTINGS.siteTitleColor1,
                        siteTitleColor2: data.settings.siteTitleColor2 || DEFAULT_SETTINGS.siteTitleColor2
                    })
                }
            } catch (e) {
                console.error('Failed to fetch settings:', e)
                // Keep using default settings on error
            } finally {
                setLoading(false)
            }
        }
        fetchSettings()
    }, [])

    return { settings, loading }
}