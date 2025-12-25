import { redirect } from "next/navigation"

export default async function AdminDeliveryRedirect() {
    // Keep old /admin/delivery links working by forwarding to shipping
    redirect('/admin/shipping')
}

