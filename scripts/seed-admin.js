require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

async function main() {
    const adminEmail = process.env.ADMIN_EMAIL
    const adminPassword = process.env.ADMIN_PASSWORD
    const adminName = process.env.ADMIN_NAME || 'Super Admin'
    const adminRole = process.env.ADMIN_ROLE || 'super_admin'

    console.log('\n' + '='.repeat(80))
    console.log('🔐 ADMIN SEED SCRIPT')
    console.log('='.repeat(80) + '\n')

    if (!adminEmail || !adminPassword) {
        console.error('❌ Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env file')
        console.log('\n💡 Example .env configuration:')
        console.log('   ADMIN_EMAIL=admin@example.com')
        console.log('   ADMIN_PASSWORD=your_secure_password')
        console.log('   ADMIN_NAME=Super Admin (optional)')
        console.log('   ADMIN_ROLE=super_admin (optional)\n')
        process.exit(1)
    }

    console.log('📋 Configuration:')
    console.log('─'.repeat(80))
    console.log(`  Email:    ${adminEmail}`)
    console.log(`  Name:     ${adminName}`)
    console.log(`  Role:     ${adminRole}`)
    console.log(`  Password: ${'*'.repeat(adminPassword.length)} (hidden)`)
    console.log('─'.repeat(80) + '\n')

    // Check if admin already exists
    const existingAdmin = await prisma.admin.findUnique({
        where: { email: adminEmail }
    })

    if (existingAdmin) {
        console.log('⚠️  Admin already exists. Updating password and details...')
        const hashedPassword = await bcrypt.hash(adminPassword, 10)
        const updatedAdmin = await prisma.admin.update({
            where: { email: adminEmail },
            data: { 
                password: hashedPassword,
                name: adminName,
                role: adminRole,
                isActive: true
            }
        })
        console.log('✅ Admin updated successfully!')
        console.log('\n📋 Updated Admin Details:')
        console.log('─'.repeat(80))
        console.log(`  ID:        ${updatedAdmin.id}`)
        console.log(`  Name:      ${updatedAdmin.name}`)
        console.log(`  Email:     ${updatedAdmin.email}`)
        console.log(`  Role:      ${updatedAdmin.role}`)
        console.log(`  Status:    ${updatedAdmin.isActive ? '✅ Active' : '❌ Inactive'}`)
        console.log(`  Updated:   ${updatedAdmin.updatedAt.toLocaleString()}`)
        console.log('─'.repeat(80) + '\n')
    } else {
        // Hash password
        const hashedPassword = await bcrypt.hash(adminPassword, 10)

        // Create admin
        const admin = await prisma.admin.create({
            data: {
                email: adminEmail,
                password: hashedPassword,
                name: adminName,
                role: adminRole,
                isActive: true
            }
        })

        console.log('✅ Admin created successfully!')
        console.log('\n📋 New Admin Details:')
        console.log('─'.repeat(80))
        console.log(`  ID:        ${admin.id}`)
        console.log(`  Name:      ${admin.name}`)
        console.log(`  Email:     ${admin.email}`)
        console.log(`  Role:      ${admin.role}`)
        console.log(`  Status:    ${admin.isActive ? '✅ Active' : '❌ Inactive'}`)
        console.log(`  Created:  ${admin.createdAt.toLocaleString()}`)
        console.log('─'.repeat(80) + '\n')
    }

    console.log('💡 To view all admin details, run:')
    console.log('   node scripts/reveal-admin.js\n')
}

main()
    .catch((e) => {
        console.error('\n❌ Error:', e.message)
        if (e.code === 'P1001') {
            console.error('\n💡 Database connection failed. Make sure your database is running and DATABASE_URL is set correctly in .env file.')
        }
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
