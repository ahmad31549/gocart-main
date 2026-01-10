import LoginForm from "@/components/auth/LoginForm";
import prisma from "@/lib/prisma";

export const metadata = {
    title: 'Login - Royal & Luxury Decore',
    description: 'Login to your account'
};

export default async function LoginPage() {
    const settings = await prisma.websiteSettings.findFirst();
    return <LoginForm initialSettings={settings} />;
}
