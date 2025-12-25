import prisma from './prisma'

export async function logAdminActivity({
    request,
    adminId,
    adminName,
    adminEmail,
    adminRole,
    action,
    targetType,
    targetId,
    details
}) {
    try {
        const derivedAdminId = adminId || request?.headers?.get('x-admin-id')

        // We need an admin id and an action to record the activity
        if (!derivedAdminId || !action) {
            return
        }

        let adminProfile = null

        // Use provided admin metadata if available, otherwise fetch from DB
        if (adminName && adminEmail && adminRole) {
            adminProfile = {
                id: derivedAdminId,
                name: adminName,
                email: adminEmail,
                role: adminRole
            }
        } else {
            adminProfile = await prisma.admin.findUnique({
                where: { id: derivedAdminId },
                select: { id: true, name: true, email: true, role: true }
            })

            if (!adminProfile) {
                return
            }
        }

        let detailsPayload = null
        if (details !== undefined) {
            if (details === null) {
                detailsPayload = null
            } else if (typeof details === 'string') {
                detailsPayload = { message: details }
            } else {
                detailsPayload = details
            }
        }

        await prisma.adminActivity.create({
            data: {
                adminId: derivedAdminId,
                adminName: adminProfile.name || adminName || 'Unknown',
                adminEmail: adminProfile.email || adminEmail || 'Unknown',
                adminRole: adminProfile.role || adminRole || 'unknown',
                action,
                targetType: targetType || null,
                targetId: targetId || null,
                details: detailsPayload
            }
        })
    } catch (error) {
        console.error('Failed to log admin activity:', error)
    }
}











