require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        console.log('\n' + '='.repeat(80))
        console.log('🔐 ADMIN LOGIN CREDENTIALS')
        console.log('='.repeat(80) + '\n')

        // Get all admins
        const admins = await prisma.admin.findMany({
            orderBy: {
                createdAt: 'desc'
            }
        })

        if (admins.length === 0) {
            console.log('❌ No admins found in the database.')
            console.log('\n💡 To create an admin, set these in your .env file:')
            console.log('   ADMIN_EMAIL=your-email@example.com')
            console.log('   ADMIN_PASSWORD=your-password')
            console.log('\n   Then run: npm run seed:admin\n')
            return
        }

        console.log('📧 ADMIN EMAILS (Use these to login):')
        console.log('─'.repeat(80))
        admins.forEach((admin, index) => {
            console.log(`\n${index + 1}. ${admin.email}`)
            console.log(`   Name:   ${admin.name}`)
            console.log(`   Role:   ${admin.role}`)
            console.log(`   Status: ${admin.isActive ? '✅ Active' : '❌ Inactive'}`)
        })
        console.log('\n' + '─'.repeat(80))

        console.log('\n🔑 PASSWORD INFORMATION:')
        console.log('─'.repeat(80))
        console.log('Passwords are securely hashed and cannot be retrieved.')
        console.log('To set or reset a password:')
        console.log('\n1. Set in .env file:')
        console.log('   ADMIN_EMAIL=your-email@example.com')
        console.log('   ADMIN_PASSWORD=your-new-password')
        console.log('\n2. Run the seed script:')
        console.log('   npm run seed:admin')
        console.log('\n   This will update the password for the admin with that email.')
        console.log('─'.repeat(80))

        // Check .env status
        console.log('\n📝 CURRENT .ENV CONFIGURATION:')
        console.log('─'.repeat(80))
        if (process.env.ADMIN_EMAIL) {
            console.log(`  ✅ ADMIN_EMAIL:     ${process.env.ADMIN_EMAIL}`)
            const matchingAdmin = admins.find(a => a.email === process.env.ADMIN_EMAIL)
            if (matchingAdmin) {
                console.log(`     → This email exists in database ✅`)
            } else {
                console.log(`     → ⚠️  This email does NOT exist in database`)
                console.log(`     → Run 'npm run seed:admin' to create/update this admin`)
            }
        } else {
            console.log(`  ❌ ADMIN_EMAIL:     Not set in .env file`)
        }
        
        if (process.env.ADMIN_PASSWORD) {
            console.log(`  ✅ ADMIN_PASSWORD:  ${'*'.repeat(process.env.ADMIN_PASSWORD.length)} (${process.env.ADMIN_PASSWORD.length} characters)`)
            console.log(`     → Use this password to login with the email above`)
        } else {
            console.log(`  ❌ ADMIN_PASSWORD:  Not set in .env file`)
        }
        console.log('─'.repeat(80))

        // Login instructions
        console.log('\n🚀 HOW TO LOGIN:')
        console.log('─'.repeat(80))
        console.log('1. Go to: http://localhost:3000/admin/login (or your domain/admin/login)')
        console.log('2. Enter one of the admin emails shown above')
        console.log('3. Enter the password from your .env file (ADMIN_PASSWORD)')
        console.log('4. Click "Login"')
        console.log('─'.repeat(80))

        // Quick login info
        console.log('\n⚡ QUICK LOGIN CREDENTIALS:')
        console.log('─'.repeat(80))
        if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
            console.log(`  Email:    ${process.env.ADMIN_EMAIL}`)
            console.log(`  Password: ${process.env.ADMIN_PASSWORD}`)
            console.log('\n  💡 Copy these credentials to login!')
        } else {
            console.log('  ⚠️  Set ADMIN_EMAIL and ADMIN_PASSWORD in .env file first')
            console.log('  Then run: npm run seed:admin')
        }
        console.log('─'.repeat(80))

        // Reset password instructions
        console.log('\n🔄 TO RESET PASSWORD:')
        console.log('─'.repeat(80))
        console.log('1. Open your .env file')
        console.log('2. Set ADMIN_EMAIL to the admin email you want to reset')
        console.log('3. Set ADMIN_PASSWORD to your new password')
        console.log('4. Run: npm run seed:admin')
        console.log('5. The password will be updated for that admin')
        console.log('─'.repeat(80) + '\n')

    } catch (error) {
        console.error('\n❌ Error:', error.message)
        if (error.code === 'P1001') {
            console.error('\n💡 Database connection failed. Check your DATABASE_URL in .env file.')
        }
        process.exit(1)
    }
}

main()
    .catch(e => {
        console.error('❌ Fatal error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })




