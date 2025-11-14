import React, { useState, useEffect, useCallback, MouseEvent } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Heart, ChevronLeft, ChevronDown, ChevronUp } from 'lucide-react';
import ReviewForm from '../components/ReviewForm';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useCart } from '../Context/cartContext';
import { useWishlist } from '../Context/wishlistContext';
import { useReview } from '../Context/ReviewContext';

interface ProductImage {
  url: string;
  [key: string]: any;
}

interface Product {
  _id: string;
  title: string;
  price: number;
  category?: string;
  quantity: number;
  images: ProductImage[];
  description?: string;
  isOnSale?: boolean;
  discountPercentage?: number;
  totalrating?: number;
  ratings?: Array<any>;
  [key: string]: any;
}

interface ExpandedSections {
  details: boolean;
  reviews: boolean;
}

interface FilterSectionProps {
  title: string;
  section: keyof ExpandedSections;
  children: React.ReactNode;
}

interface Review {
  star: number;
  comment?: string;
  postedby?: {
    firstname: string;
    lastname: string;
  };
  createdAt: string;
}

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { reviews, loading: reviewLoading, fetchReviews, addReview } = useReview();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [wishlistLoading, setWishlistLoading] = useState<boolean>(false);

  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    details: true,
    reviews: true,
  });

  const BASE_URL = 'http://localhost:5001';
  const API_BASE_URL = `${BASE_URL}/api`;

  const fetchProductDetails = useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);

      const productRes = await axios.get<{ product?: Product } | Product>(`${API_BASE_URL}/products/${id}`);
      const productData = (productRes.data as { product?: Product })?.product || (productRes.data as Product);
      productData.images = productData.images.map((img: ProductImage) => ({
        ...img,
        url: img.url.startsWith('http') ? img.url : `${BASE_URL}${img.url}`,
      }));
      setProduct(productData);

      await fetchReviews(id);
    } catch (err: any) {
      console.error('Error fetching product details:', err);
      setError(err.response?.data?.message || 'Failed to load product details. Please try again.');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id, fetchReviews, API_BASE_URL, BASE_URL]);

  useEffect(() => {
    fetchProductDetails();
  }, [fetchProductDetails]);

  const handleAddToCart = async (productId: string | null = null) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/sign-in');
      return;
    }

    if (!product) return;

    const targetProductId = productId || product._id;

    if (isInCart(targetProductId)) {
      toast.info('This product is already in your cart');
      return;
    }

    const success = await addToCart(targetProductId);
    if (success) {
      toast.success('Product added to cart!');
    } else {
      toast.error('Failed to add to cart');
    }
  };

  const isInWishlist = id ? wishlistItems.some((item) => item._id === id) : false;

  const handleWishlistToggle = async () => {
    if (!product) return;
    
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/sign-in');
      return;
    }

    setWishlistLoading(true);
    try {
      if (isInWishlist) {
        await removeFromWishlist(product._id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product._id);
        toast.success('Added to wishlist');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleReviewSubmit = async (rating: number, comment: string) => {
    if (!id) return;
    
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/sign-in');
      return;
    }
    const success = await addReview(id, rating, comment);
    if (success) {
      setShowReviewForm(false);
      await fetchProductDetails();
      toast.success('Review submitted successfully');
    } else {
      toast.error('Failed to submit review');
    }
  };

  const toggleSection = (section: keyof ExpandedSections) =>
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));

  const FilterSection: React.FC<FilterSectionProps> = ({ title, section, children }) => (
    <div className="mb-6 border-b border-gray-200 pb-6">
      <div
        className="flex justify-between items-center mb-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
        onClick={() => toggleSection(section)}
      >
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        {expandedSections[section] ? (
          <ChevronUp size={18} className="text-gray-600" />
        ) : (
          <ChevronDown size={18} className="text-gray-600" />
        )}
      </div>
      {expandedSections[section] && children}
    </div>
  );

  const averageRating = reviews.length
    ? Math.round((reviews as Review[]).reduce((sum, r) => sum + r.star, 0) / reviews.length)
    : 0;

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center pt-24 sm:pt-32 lg:pt-40">
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 h-96 animate-pulse border border-gray-200">
            <div className="bg-gray-200 h-56 rounded-lg mb-4"></div>
            <div className="bg-gray-200 h-4 rounded w-3/4 mb-2"></div>
            <div className="bg-gray-200 h-4 rounded w-1/2 mb-3"></div>
            <div className="bg-gray-200 h-10 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center pt-24 sm:pt-32 lg:pt-40">
        <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Product not found'}</h2>
          <Link
            to="/products"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg inline-block font-semibold"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const discountedPrice = product.isOnSale && product.discountPercentage && product.discountPercentage > 0
    ? product.price * (1 - product.discountPercentage / 100)
    : null;

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-32 lg:pt-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-6 py-10 sm:py-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <Link
            to="/products"
            className="flex items-center text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-200 text-base"
          >
            <ChevronLeft size={20} className="mr-2" />
            Back to Products
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200"
        >
          <div className="lg:flex">
            <div className="lg:w-1/2 p-6 lg:p-8 relative">
              <button
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                className={`absolute top-6 right-6 z-10 p-2 rounded-lg shadow-md transition-all duration-200 ${
                  isInWishlist ? 'text-red-500 bg-red-50 hover:bg-red-100' : 'text-gray-600 bg-white hover:text-red-500 hover:bg-red-50'
                }`}
              >
                <Heart size={18} fill={isInWishlist ? 'currentColor' : 'none'} />
              </button>

              <div className="relative h-64 sm:h-80 lg:h-[28rem] bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center border border-gray-200">
                <img
                  src={product.images?.[currentImageIndex]?.url || '/placeholder.jpg'}
                  alt={product.title}
                  className="w-full h-full object-contain p-6 sm:p-8 transition-transform duration-300 hover:scale-110"
                />
                {product.quantity <= 0 && (
                  <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-md">
                    Sold Out
                  </div>
                )}
                {product.isOnSale && product.discountPercentage && product.discountPercentage > 0 && (
                  <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-md">
                    Sale - {product.discountPercentage}%
                  </div>
                )}
              </div>
              <div className="flex gap-3 mt-6 overflow-x-auto pb-2">
                {product.images?.slice(0, 3).map((img, idx) => (
                  <motion.img
                    key={idx}
                    src={img.url}
                    alt={`${product.title} thumbnail ${idx}`}
                    className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 transition-all duration-200 ${
                      currentImageIndex === idx ? 'border-blue-600 shadow-md' : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setCurrentImageIndex(idx)}
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  />
                ))}
              </div>
            </div>

            <div className="lg:w-1/2 p-6 lg:p-8">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">{product.title}</h1>
              <div className="flex items-center mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={`${
                      i < averageRating
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
                <span className="ml-2 text-gray-500 text-sm">({reviews.length} reviews)</span>
              </div>
              <p className="text-gray-500 text-sm mb-4 capitalize">
                {product.category || 'N/A'}
              </p>
              <div className="flex items-center mb-6">
                {product.isOnSale && discountedPrice !== null ? (
                  <>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                      Rs {Math.round(discountedPrice).toLocaleString()}
                    </p>
                    <p className="text-base sm:text-lg text-gray-400 line-through ml-4">
                      Rs {Math.round(product.price).toLocaleString()}
                    </p>
                  </>
                ) : (
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                    Rs {Math.round(product.price).toLocaleString()}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleAddToCart()}
                disabled={product.quantity <= 0}
                className={`w-full flex items-center justify-center space-x-2 py-3.5 px-6 rounded-lg text-base font-semibold transition-all duration-200 shadow-md hover:shadow-lg ${
                  product.quantity <= 0
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : isInCart(product._id)
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <ShoppingCart size={18} />
                <span>
                  {product.quantity <= 0
                    ? 'Out of Stock'
                    : isInCart(product._id)
                    ? 'In Cart'
                    : 'Add to Cart'}
                </span>
              </button>

              <p className="text-sm text-gray-600 mt-6">
                <span className="font-semibold">Availability:</span>{' '}
                {product.quantity > 0 ? (
                  <span className="text-blue-600 font-semibold">{product.quantity} in stock</span>
                ) : (
                  <span className="text-red-500 font-semibold">Out of stock</span>
                )}
              </p>
            </div>
          </div>

          <div className="p-6 lg:p-8">
            <FilterSection title="Product Details" section="details">
              <p className="text-gray-700 leading-relaxed text-base mb-4">{product.description || 'No description available.'}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1 font-medium">Category</p>
                  <p className="text-gray-900 font-semibold">{product.category || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1 font-medium">On Sale</p>
                  <p className="text-gray-900 font-semibold">{product.isOnSale ? 'Yes' : 'No'}</p>
                  {product.isOnSale && product.discountPercentage && (
                    <p className="text-sm text-blue-600 font-semibold mt-1">Discount: {product.discountPercentage}%</p>
                  )}
                </div>
              </div>
            </FilterSection>

            <FilterSection title="Reviews" section="reviews">
              {reviewLoading ? (
                <p className="text-gray-600 text-base">Loading reviews...</p>
              ) : reviews.length > 0 ? (
                <div className="space-y-5">
                  {(reviews as Review[]).map((review, idx) => (
                    <div key={idx} className="border-b border-gray-200 pb-5 last:border-0">
                      <div className="flex items-center mb-3">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={`${
                              i < review.star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="ml-3 text-sm text-gray-500">
                          by {review.postedby ? `${review.postedby.firstname} ${review.postedby.lastname}` : 'Anonymous'} •{' '}
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-base">{review.comment || 'No comment provided'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-base">No reviews yet. Be the first to review this product!</p>
              )}
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="mt-6 inline-flex items-center justify-center space-x-2 py-2.5 px-6 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                {showReviewForm ? 'Cancel' : 'Write a Review'}
              </button>
              {showReviewForm && (
                <ReviewForm
                  onSubmit={handleReviewSubmit}
                  loading={reviewLoading}
                  onCancel={() => setShowReviewForm(false)}
                />
              )}
            </FilterSection>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetails;

