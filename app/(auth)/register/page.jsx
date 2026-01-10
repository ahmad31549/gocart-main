import RegisterForm from "@/components/auth/RegisterForm";
import prisma from "@/lib/prisma";

export const metadata = {
    title: 'Register - Royal & Luxury Decore',
    description: 'Create a new account'
};

export default async function RegisterPage() {
    const settings = await prisma.websiteSettings.findFirst();
    return <RegisterForm initialSettings={settings} />;
}
