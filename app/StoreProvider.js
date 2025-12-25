'use client'
import { useRef, useEffect } from 'react'
import { Provider } from 'react-redux'
import { makeStore } from '../lib/store'
import { setCart } from '../lib/features/cart/cartSlice'
import { setWishlist } from '../lib/features/wishlist/wishlistSlice'

import { loadUserAddresses } from '../lib/features/address/addressSlice'

export default function StoreProvider({ children }) {
  const storeRef = useRef(undefined)
  if (!storeRef.current) {
    // Create the store instance the first time this renders
    storeRef.current = makeStore()
  }

  useEffect(() => {
      if (typeof window === 'undefined' || !storeRef.current) return

      // Load State
      try {
          const storedCart = localStorage.getItem('gocart_cart')
          if (storedCart) {
              storeRef.current.dispatch(setCart(JSON.parse(storedCart)))
          }
          
          const storedWishlist = localStorage.getItem('gocart_wishlist')
          if (storedWishlist) {
              storeRef.current.dispatch(setWishlist(JSON.parse(storedWishlist)))
          }

          // Clean up old global address key (migration cleanup)
          const oldAddresses = localStorage.getItem('gocart_addresses')
          if (oldAddresses) {
              console.log('Removing legacy global addresses key')
              localStorage.removeItem('gocart_addresses')
          }

          // Load user-specific addresses using the slice's built-in loader
          storeRef.current.dispatch(loadUserAddresses())
      } catch (error) {
          console.error("Failed to rehydrate items:", error)
      }

      // Save State
      const unsubscribe = storeRef.current.subscribe(() => {
          const state = storeRef.current.getState()
          try {
              localStorage.setItem('gocart_cart', JSON.stringify({
                  total: state.cart.total,
                  cartItems: state.cart.cartItems
              }))
              localStorage.setItem('gocart_wishlist', JSON.stringify({
                   total: state.wishlist.total,
                   items: state.wishlist.items
              }))
              // Address saving is now handled by addressSlice itself
              // No need to save here anymore
          } catch (error) {
              console.error("Failed to save items:", error)
          }
      })

      return () => {
          unsubscribe()
      }
  }, [])

  return <Provider store={storeRef.current}>{children}</Provider>
}