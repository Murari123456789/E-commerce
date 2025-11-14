import React, { MouseEvent } from 'react';
import { Heart, ShoppingCart, Trash2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useCart } from '../Context/cartContext';
import { useWishlist } from '../Context/wishlistContext';

const BASE_URL = 'http://localhost:5001';

interface Product {
  _id: string;
  title?: string;
  price?: number;
  quantity?: number;
  images?: Array<{ url: string }>;
  [key: string]: any;
}

const Wishlist: React.FC = () => {
  const { wishlistItems, loading, error, removeFromWishlist } = useWishlist();
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();

  const getImageUrl = (item: Product): string => {
    const imageUrl = item.images?.[0]?.url;
    if (!imageUrl) return '/placeholder.jpg';
    return imageUrl.startsWith('http') ? imageUrl : `${BASE_URL}${imageUrl}`;
  };

  const handleAddToCart = async (productId: string | Product) => {
    const actualProductId = typeof productId === 'object' ? productId._id : productId;
    const success = await addToCart(actualProductId);
    if (success) {
      toast.success('Added to cart!');
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="p-3 rounded-full bg-red-100 w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">Wishlist Error</h2>
          <p className="text-red-600 mb-6 text-base">{error}</p>
          {!localStorage.getItem('token') && (
            <Link
              to="/sign-in"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg inline-block font-semibold"
            >
              Login to View Wishlist
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-12 sm:py-16 md:py-20 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-12 text-center"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-4 tracking-tight">
            Your Wishlist
          </h1>
          <p className="text-base sm:text-lg text-gray-600 max-w-xl mx-auto leading-relaxed">
            Items you've saved for later
          </p>
        </motion.div>

        {wishlistItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-center py-16 bg-white rounded-xl shadow-lg border border-gray-200 max-w-lg mx-auto"
          >
            <div className="p-4 rounded-full bg-gray-100 w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <Heart size={40} className="text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">
              Your Wishlist is Empty
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed text-base">
              Add some products you love to keep track of them here!
            </p>
            <Link
              to="/products"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg inline-block font-semibold"
            >
              Explore Products
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {wishlistItems.map((item) => (
              <motion.div
                key={item._id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl overflow-hidden border border-gray-200 transition-all duration-300 relative group"
                whileHover={{ y: -8 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="relative">
                  <Link to={`/products/${item._id}`}>
                    <div className="h-48 sm:h-56 md:h-64 bg-gray-50 flex items-center justify-center">
                      <img
                        src={getImageUrl(item)}
                        alt={item.title || 'Product'}
                        className="w-full h-full object-contain p-4 sm:p-6 transition-transform duration-300 group-hover:scale-110"
                        onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                          e.currentTarget.src = '/placeholder.jpg';
                        }}
                      />
                    </div>
                  </Link>
                  <button
                    onClick={() => removeFromWishlist(item._id)}
                    className="absolute top-3 right-3 p-2 rounded-lg bg-white text-red-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 shadow-md"
                  >
                    <Heart size={18} fill="currentColor" />
                  </button>
                </div>
                <div className="p-5 sm:p-6">
                  <Link to={`/products/${item._id}`}>
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors duration-200">
                      {item.title || 'Product'}
                    </h2>
                  </Link>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 mb-3">
                    Rs {((item.price || 0)).toLocaleString()}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleAddToCart(item._id)}
                      disabled={
                        cartItems.some((cartItem) => cartItem.product?._id === item._id) ||
                        (item.quantity ?? 0) <= 0
                      }
                      className={`flex items-center justify-center px-4 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg text-sm font-semibold w-full sm:w-auto ${
                        cartItems.some((cartItem) => cartItem.product?._id === item._id)
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : (item.quantity ?? 0) <= 0
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <ShoppingCart size={18} className="mr-2" />
                      {cartItems.some((cartItem) => cartItem.product?._id === item._id)
                        ? 'In Cart'
                        : (item.quantity ?? 0) <= 0
                        ? 'Out of Stock'
                        : 'Add to Cart'}
                    </button>
                    <button
                      onClick={() => removeFromWishlist(item._id)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2.5 rounded-lg flex items-center justify-center transition-all duration-200 w-full sm:w-auto border border-red-200"
                    >
                      <Trash2 size={18} className="mr-2" />
                      <span className="text-sm font-medium">Remove</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;

