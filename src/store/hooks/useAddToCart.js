import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import {
  addProductToCart,
  buildAddToCartMessage,
} from '../slices/cartSlice.js'
import { toastShown } from '../slices/uiSlice.js'

// One shared path for "add this product to the cart, then say what happened".
//
// Before Redux, App.jsx built the toast message inline and passed handleAddToCart
// down through ProductCatalog, ProductSection and ProductCard as props. Now every
// component that has an add button calls useAddToCart() and gets the same
// behavior: the thunk clamps to stock and returns how many were ACTUALLY added,
// and this hook turns that number into the right notification.
export function useAddToCart() {
  const dispatch = useDispatch()

  return useCallback(
    (product, quantity = 1) => {
      const added = dispatch(addProductToCart({ product, quantity }))
      dispatch(toastShown(buildAddToCartMessage(product, quantity, added)))
    },
    [dispatch]
  )
}
