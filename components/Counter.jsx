'use client'
import { addToCart, removeFromCart } from "@/lib/features/cart/cartSlice";
import { Plus, Minus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

const Counter = ({ productId }) => {

    const { cartItems } = useSelector(state => state.cart);

    const dispatch = useDispatch();

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
    }

    const removeFromCartHandler = () => {
        dispatch(removeFromCart({ productId }))
    }

    return (
        <div className="inline-flex items-center gap-4 px-4 py-2 bg-white rounded-full border-2 border-slate-100 shadow-sm transition-all hover:border-slate-200">
            <button 
                onClick={removeFromCartHandler} 
                className="p-1.5 rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors active:scale-90"
            >
                <Minus size={14} strokeWidth={3} />
            </button>
            <p className="min-w-[20px] text-center font-black text-slate-900 text-sm">{cartItems[productId]}</p>
            <button 
                onClick={addToCartHandler} 
                className="p-1.5 rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors active:scale-90"
            >
                <Plus size={14} strokeWidth={3} />
            </button>
        </div>
    )
}

export default Counter