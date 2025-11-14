import React, { useState, useEffect, MouseEvent, ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { Trash2, ShoppingBag, Plus, Minus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../Context/cartContext';
import axios from 'axios';

const BASE_URL = 'http://localhost:5001';

interface CartItem {
  product?: {
    _id: string;
    title?: string;
    images?: Array<{ url: string }>;
    quantity?: number;
  };
  _id?: string;
  title?: string;
  price?: number;
  count?: number;
  image?: string;
}

const Cart: React.FC = () => {
  const {
    cartItems,
    fetchCart,
    updateCartItem,
    removeFromCart,
    emptyCart,
    cartLoading,
    cartError,
    cartTotal,
    totalAfterDiscount,
  } = useCart();
  const [loading, setLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCart = async () => {
      try {
        await fetchCart();
      } catch (error) {
        console.error('Error loading cart:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, [fetchCart]);

  const getProductId = (item: CartItem): string | undefined => {
    return item.product?._id || item._id;
  };

  const getImageUrl = (item: CartItem): string => {
    const imageUrl = item.product?.images?.[0]?.url || item.image;
    if (!imageUrl) return '/placeholder.jpg';
    return imageUrl.startsWith('http') ? imageUrl : `${BASE_URL}${imageUrl}`;
  };

  const handleUpdateQuantity = async (item: CartItem, change: number) => {
    if (isUpdating) return;

    const productId = getProductId(item);
    if (!productId) {
      toast.error('Invalid product');
      return;
    }

    try {
      setIsUpdating(true);
      const newCount = Math.max(1, (item.count || 0) + change);

      if (newCount < 1) {
        return;
      }

      if (item.product && item.product.quantity && item.product.quantity < newCount) {
        toast.error('Cannot exceed available stock');
        return;
      }

      const success = await updateCartItem(productId, newCount);
      if (success) {
        await fetchCart();
        toast.success('Quantity updated successfully');
      }
    } catch (error: any) {
      console.error('Error updating quantity:', error);
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemoveFromCart = async (item: CartItem) => {
    if (isUpdating) return;

    const productId = getProductId(item);
    if (!productId) {
      toast.error('Invalid product');
      return;
    }

    try {
      setIsUpdating(true);
      const success = await removeFromCart(productId);
      if (success) {
        await fetchCart();
        toast.success('Product removed from cart');
      }
    } catch (error: any) {
      console.error('Error removing item:', error);
      toast.error(error.response?.data?.message || 'Failed to remove item');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEmptyCart = async () => {
    if (isUpdating) return;

    if (!window.confirm('Are you sure you want to empty your cart?')) {
      return;
    }

    try {
      setIsUpdating(true);
      const success = await emptyCart();
      if (success) {
        await fetchCart();
        toast.success('Cart emptied successfully');
      }
    } catch (error: any) {
      console.error('Error emptying cart:', error);
      toast.error(error.response?.data?.message || 'Failed to empty cart');
    } finally {
      setIsUpdating(false);
    }
  };

  const total = totalAfterDiscount || cartTotal;

  if (loading || cartLoading) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Cart Error</h2>
          <p className="text-red-600 mb-6 text-base">{cartError}</p>
          <Link
            to="/products"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg inline-block font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-8 sm:py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex justify-between items-center mb-8 pb-6 border-b border-gray-200"
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
            Shopping Cart
          </h1>
          {cartItems.length > 0 && (
            <button
              onClick={handleEmptyCart}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 font-semibold transition-all duration-200 px-6 py-2.5 rounded-lg border border-red-200"
              disabled={isUpdating}
            >
              Empty Cart
            </button>
          )}
        </motion.div>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-center py-16 bg-white rounded-xl shadow-lg border border-gray-200 max-w-lg mx-auto"
          >
            <div className="p-4 rounded-full bg-gray-100 w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={40} className="text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Your Cart is Empty</h2>
            <p className="text-gray-600 mb-8 text-base max-w-md mx-auto leading-relaxed">
              Add some products to your cart to get started!
            </p>
            <Link
              to="/products"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg inline-block font-semibold"
            >
              Continue Shopping
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="lg:col-span-2"
            >
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'} in Cart
                </h2>
                {cartItems.filter((item) => {
                  // Only show items with valid product data
                  const productId = getProductId(item);
                  const productTitle = item.product?.title || item.title;
                  return productId && productTitle && productTitle !== 'Unknown Product';
                }).map((item) => (
                  <motion.div
                    key={getProductId(item)}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between border border-gray-200 rounded-xl p-5 mb-4 last:mb-0 bg-gray-50"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex items-center w-full sm:w-auto">
                      <Link to={`/products/${getProductId(item)}`}>
                        <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center mr-4 sm:mr-6 overflow-hidden border border-gray-200 shadow-sm">
                          <img
                            src={getImageUrl(item)}
                            alt={item.product?.title || 'Product'}
                            className="w-full h-full object-contain p-2"
                            onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                              e.currentTarget.src = '/placeholder.jpg';
                            }}
                          />
                        </div>
                      </Link>
                      <div className="flex-1">
                        <Link to={`/products/${getProductId(item)}`}>
                          <h3 className="text-base sm:text-lg font-bold text-gray-900 hover:text-blue-600 transition-colors duration-200">
                            {item.product?.title || item.title || 'Unknown Product'}
                          </h3>
                        </Link>
                        <p className="text-gray-900 text-base font-bold mt-1">
                          Rs {((item.price || 0)).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-start">
                      <div className="flex border border-gray-300 rounded-lg bg-white">
                        <button
                          onClick={() => handleUpdateQuantity(item, -1)}
                          className={`w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors duration-200 rounded-l-lg ${
                            (item.count || 0) <= 1 || isUpdating ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          disabled={(item.count || 0) <= 1 || isUpdating}
                        >
                          <Minus size={18} />
                        </button>
                        <span className="w-12 h-10 flex items-center justify-center text-gray-900 font-semibold text-base border-x border-gray-300">
                          {item.count || 0}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item, 1)}
                          className={`w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors duration-200 rounded-r-lg ${
                            isUpdating ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          disabled={isUpdating}
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemoveFromCart(item)}
                        className={`text-red-500 hover:text-red-600 hover:bg-red-50 p-2.5 rounded-lg transition-all duration-200 ${
                          isUpdating ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        disabled={isUpdating}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Order Summary
                </h2>
                <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <p className="text-base font-semibold text-gray-700">Subtotal:</p>
                    <p className="text-base font-bold text-gray-900">Rs {cartTotal.toLocaleString()}</p>
                  </div>
                  {totalAfterDiscount && totalAfterDiscount !== cartTotal && (
                    <div className="flex justify-between items-center">
                      <p className="text-base font-semibold text-gray-700">Total After Discount:</p>
                      <p className="text-base font-bold text-blue-600">Rs {totalAfterDiscount.toLocaleString()}</p>
                    </div>
                  )}
                </div>
                <Link
                  to="/checkout"
                  className={`bg-blue-600 text-white px-6 py-3.5 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg w-full font-semibold ${
                    isUpdating ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  <ShoppingBag size={18} className="mr-2" />
                  Proceed to Checkout
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;

