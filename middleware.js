import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

export async function middleware(request) {
    const { pathname } = request.nextUrl

    // 1. Define public paths that don't need auth
    const publicPaths = ['/admin/login', '/api/admin/login', '/api/banners', '/api/announcement']
    if (publicPaths.some(path => pathname.startsWith(path))) {
        return NextResponse.next()
    }

    // 2. Check for admin token
    const token = request.cookies.get('admin_token')?.value

    // Helper to return 401 for API, Redirect for Pages
    const unauthorizedResponse = () => {
        if (pathname.startsWith('/api/')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    if (!token) {
        return unauthorizedResponse()
    }

    try {
        // 3. Verify Token
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key')
        const { payload } = await jwtVerify(token, secret)

        // 4. Role-Based Access Control (RBAC)
        // Only super_admin can access /admin/admins
        if (pathname.startsWith('/admin/user-management') && payload.role !== 'super_admin') {
             // For pages, maybe redirect to dashboard with error? Or shows 403 page?
             // Since we don't have a 403 page, let's redirect to dashboard
             if (!pathname.startsWith('/api/')) {
                 return NextResponse.redirect(new URL('/admin', request.url))
             }
             return NextResponse.json({ error: 'Forbidden: Super Admin access required' }, { status: 403 })
        }

        // Add user info to headers for API routes to use easily (optional but good practice)
        const requestHeaders = new Headers(request.headers)
        requestHeaders.set('x-admin-id', payload.id)
        requestHeaders.set('x-admin-role', payload.role)

        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        })

    } catch (error) {
        console.error('Middleware Auth Error:', error)
        return unauthorizedResponse()
    }
}

export const config = {
    matcher: ['/admin/:path*', '/api/admin/:path*']
}
