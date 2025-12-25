'use client'
import PageTitle from "@/components/PageTitle"
import { useEffect, useState } from "react";
import OrderItem from "@/components/OrderItem";
import Loading from "@/components/Loading";
import { useDispatch } from "react-redux";
import { setRatings } from "@/lib/features/rating/ratingSlice";

export default function Orders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const dispatch = useDispatch()

    useEffect(() => {
        const fetchOrders = async () => {
             try {
                 // Get logged-in user's ID
                 const userStr = localStorage.getItem('user');
                 if (!userStr) {
                     setLoading(false);
                     return;
                 }

                 const user = JSON.parse(userStr);
                 
                 // Fetch orders for this user - using both ID and email for better matching
                 const response = await fetch(`/api/orders?userId=${user.id}&email=${encodeURIComponent(user.email)}`);
                 const data = await response.json();
                 if (response.ok) {
                     setOrders(data.orders || []);
                 }
             } catch (error) {
                 console.error("Failed to fetch orders", error);
             } finally {
                 setLoading(false);
             }
        }

        const fetchRatings = async () => {
            try {
                const userStr = localStorage.getItem('user')
                if (!userStr) return

                const user = JSON.parse(userStr)
                const response = await fetch(`/api/ratings?userId=${user.id}`)
                
                if (response.ok) {
                    const data = await response.json()
                    dispatch(setRatings(data.ratings))
                }
            } catch (error) {
               console.error("Failed to fetch user ratings:", error)
            }
        }

        fetchOrders();
        fetchRatings();
    }, [dispatch]);

    if (loading) return <Loading />

    return (
        <div className="min-h-[70vh] mx-6">
            {orders.length > 0 ? (
                (
                    <div className="my-20 max-w-7xl mx-auto">
                        <PageTitle heading="My Orders" text={`Showing total ${orders.length} orders`} linkText={'Go to home'} />

                        <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                            <thead>
                                <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                                    <th className="text-left">Product</th>
                                    <th className="text-center">Total Price</th>
                                    <th className="text-left">Address</th>
                                    <th className="text-left">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <OrderItem order={order} key={order.id} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            ) : (
                <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">You have no orders</h1>
                </div>
            )}
        </div>
    )
}