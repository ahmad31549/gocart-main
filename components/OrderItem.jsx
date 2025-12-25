'use client'
import Image from "next/image";
import { DotIcon } from "lucide-react";
import { useSelector } from "react-redux";
import Rating from "./Rating";
import { useState } from "react";
import RatingModal from "./RatingModal";

const OrderItem = ({ order }) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR ';
    const [ratingModal, setRatingModal] = useState(null);

    const { ratings } = useSelector(state => state.rating);

    return (
        <>
            <tr className="text-sm">
                <td className="text-left">
                    <div className="flex flex-col gap-6">
                        {order.orderItems.map((item, index) => {
                            // Safe Image Parsing
                            let imageUrl = '/default-product.png';
                            if (item.product.images) {
                                if (Array.isArray(item.product.images) && item.product.images.length > 0) {
                                    imageUrl = item.product.images[0];
                                } else if (typeof item.product.images === 'string') {
                                    try {
                                        const parsed = JSON.parse(item.product.images);
                                        if (Array.isArray(parsed) && parsed.length > 0) imageUrl = parsed[0];
                                    } catch (e) { /* ignore */ }
                                }
                            }

                            return (
                            <div key={index} className="flex items-center gap-4">
                                <div className="w-20 aspect-square bg-slate-100 flex items-center justify-center rounded-md overflow-hidden">
                                     <Image
                                        className="h-14 w-auto object-contain mix-blend-multiply"
                                        src={imageUrl}
                                        alt={item.product.name}
                                        width={50}
                                        height={50}
                                    />
                                </div>
                                <div className="flex flex-col justify-center text-sm">
                                    <p className="font-medium text-slate-600 text-base">{item.product.name}</p>
                                    <p>{currency}{item.price} Qty : {item.quantity} </p>
                                    <p className="mb-1">{new Date(order.createdAt).toDateString()}</p>
                                    <div>
                                        {ratings.find(rating => order.id === rating.orderId && item.product.id === rating.productId)
                                            ? <Rating value={ratings.find(rating => order.id === rating.orderId && item.product.id === rating.productId).rating} />
                                            : <button onClick={() => setRatingModal({ orderId: order.id, productId: item.product.id })} className={`text-green-500 hover:bg-green-50 transition ${order.status !== "DELIVERED" && 'hidden'}`}>Rate Product</button>
                                        }</div>
                                    </div>
                                </div>
                            )})}
                        {ratingModal && <RatingModal ratingModal={ratingModal} setRatingModal={setRatingModal} />}
                    </div>
                </td>

                <td className="text-center max-md:hidden">{currency}{order.total}</td>

                <td className="text-left max-md:hidden">
                    <p>{order.address.name}, {order.address.street},</p>
                    <p>{order.address.city}, {order.address.state}, {order.address.zip}, {order.address.country},</p>
                    <p>{order.address.phone}</p>
                </td>

                <td className="text-left space-y-2 text-sm max-md:hidden">
                    <div
                        className={`flex items-center justify-center gap-1 rounded-full p-1 whitespace-nowrap px-3 ${
                              order.status === 'ORDER_PLACED' ? 'text-blue-600 bg-blue-100'
                            : order.status === 'PROCESSING' ? 'text-yellow-600 bg-yellow-100'
                            : order.status === 'SHIPPED' ? 'text-purple-600 bg-purple-100'
                            : order.status === 'DELIVERED' ? 'text-green-600 bg-green-100'
                            : order.status === 'CANCELED' ? 'text-red-600 bg-red-100'
                            : 'text-slate-600 bg-slate-100'
                        }`}
                    >
                        <DotIcon size={10} className="scale-250" />
                        {order.status.split('_').join(' ').toLowerCase()}
                    </div>
                </td>
            </tr>
            {/* Mobile */}
            <tr className="md:hidden">
                <td colSpan={5}>
                    <p>{order.address.name}, {order.address.street}</p>
                    <p>{order.address.city}, {order.address.state}, {order.address.zip}, {order.address.country}</p>
                    <p>{order.address.phone}</p>
                    <br />
                    <div className="flex items-center">
                        <span className={`text-center mx-auto px-4 py-1.5 rounded text-xs font-bold ${
                              order.status === 'ORDER_PLACED' ? 'text-blue-600 bg-blue-100'
                            : order.status === 'PROCESSING' ? 'text-yellow-600 bg-yellow-100'
                            : order.status === 'SHIPPED' ? 'text-purple-600 bg-purple-100'
                            : order.status === 'DELIVERED' ? 'text-green-600 bg-green-100'
                            : order.status === 'CANCELED' ? 'text-red-600 bg-red-100'
                            : 'text-slate-600 bg-slate-100'
                        }`} >
                            {order.status.replace(/_/g, ' ').toLowerCase()}
                        </span>
                    </div>
                </td>
            </tr>
            <tr>
                <td colSpan={4}>
                    <div className="border-b border-slate-300 w-6/7 mx-auto" />
                </td>
            </tr>
        </>
    )
}

export default OrderItem