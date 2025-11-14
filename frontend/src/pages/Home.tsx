import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Heart, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useCart } from "../Context/cartContext";
import { useWishlist } from "../Context/wishlistContext";
import { toast } from "react-toastify";

interface ProductImage {
  url: string;
  [key: string]: any;
}

interface Product {
  _id: string;
  title: string;
  price: number;
  category?: string;
  images: ProductImage[];
  description?: string;
  isOnSale?: boolean;
  discountPercentage?: number;
  quantity?: number;
  [key: string]: any;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  
  const BASE_URL = 'http://localhost:5001';
  const API_BASE_URL = `${BASE_URL}/api`;

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setProductsLoading(true);
        const response = await axios.get<{ products: Product[] }>(
          `${API_BASE_URL}/products?limit=10&page=1`
        );
        const mappedProducts = response.data.products.map((product: Product) => ({
          ...product,
          images: product.images.map((img: ProductImage) => ({
            ...img,
            url: img.url.startsWith('http') ? img.url : `${BASE_URL}${img.url}`,
          })),
        }));
        setFeaturedProducts(mappedProducts.slice(0, 10));
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setProductsLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, [API_BASE_URL, BASE_URL]);

  const handleAddToCart = async (productId: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/sign-in');
      return;
    }
    const success = await addToCart(productId);
    if (success) {
      toast.success('Product added to cart!');
    }
  };

  const handleWishlistToggle = async (product: Product) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/sign-in');
      return;
    }
    const isInWishlist = wishlistItems.some((item) => item._id === product._id);
    if (isInWishlist) {
      await removeFromWishlist(product._id);
      toast.success('Removed from wishlist');
    } else {
      await addToWishlist(product._id);
      toast.success('Added to wishlist');
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36">
      {/* Featured Products Section */}
      <section className="pt-4 sm:pt-6 md:pt-8 lg:pt-10 pb-16 sm:pb-20 md:pb-24 lg:pb-28 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-center mb-12 md:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight mb-4">
              Featured Products
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Discover our handpicked selection of premium products
            </p>
          </motion.div>

          {productsLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="relative pb-12">
              <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                  640: {
                    slidesPerView: 2,
                    spaceBetween: 20,
                  },
                  768: {
                    slidesPerView: 3,
                    spaceBetween: 24,
                  },
                  1024: {
                    slidesPerView: 4,
                    spaceBetween: 24,
                  },
                  1280: {
                    slidesPerView: 5,
                    spaceBetween: 24,
                  },
                }}
                navigation={true}
                pagination={{ clickable: true }}
                autoplay={{
                  delay: 3000,
                  disableOnInteraction: false,
                }}
                loop={featuredProducts.length > 5}
                className="featured-products-swiper"
              >
                {featuredProducts.map((product) => {
                  const discountedPrice = product.isOnSale && product.discountPercentage && product.discountPercentage > 0
                    ? product.price * (1 - product.discountPercentage / 100)
                    : null;
                  const isInWishlist = wishlistItems.some((item) => item._id === product._id);

                  return (
                    <SwiperSlide key={product._id}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300 group"
                      >
                        <div className="relative">
                          <Link to={`/products/${product._id}`}>
                            <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                              <img
                                src={product.images?.[0]?.url || '/placeholder.jpg'}
                                alt={product.title}
                                className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/placeholder.jpg';
                                }}
                              />
                            </div>
                          </Link>
                          {product.isOnSale && product.discountPercentage && product.discountPercentage > 0 && (
                            <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-md">
                              {product.discountPercentage}% OFF
                            </div>
                          )}
                          <button
                            onClick={() => handleWishlistToggle(product)}
                            className={`absolute top-3 right-3 p-2 rounded-lg shadow-md transition-all duration-200 ${
                              isInWishlist
                                ? 'text-red-500 bg-red-50 hover:bg-red-100'
                                : 'text-gray-600 bg-white hover:text-red-500 hover:bg-red-50'
                            }`}
                          >
                            <Heart size={18} fill={isInWishlist ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                        <div className="p-4">
                          <Link to={`/products/${product._id}`}>
                            <h3 className="text-base font-bold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors min-h-[3rem]">
                              {product.title}
                            </h3>
                          </Link>
                          <div className="flex items-center mb-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={`${
                                  i < Math.floor(product.totalrating || 0)
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <div className="flex items-center justify-between mb-3">
                            {discountedPrice !== null ? (
                              <div className="flex flex-col">
                                <p className="text-lg font-bold text-gray-900">
                                  Rs {Math.round(discountedPrice).toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-400 line-through">
                                  Rs {Math.round(product.price).toLocaleString()}
                                </p>
                              </div>
                            ) : (
                              <p className="text-lg font-bold text-gray-900">
                                Rs {Math.round(product.price).toLocaleString()}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => handleAddToCart(product._id)}
                            disabled={product.quantity === 0 || isInCart(product._id)}
                            className={`w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg ${
                              product.quantity === 0
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : isInCart(product._id)
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            <ShoppingBag size={16} />
                            <span>
                              {product.quantity === 0
                                ? 'Out of Stock'
                                : isInCart(product._id)
                                ? 'In Cart'
                                : 'Add to Cart'}
                            </span>
                          </button>
                        </div>
                      </motion.div>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
              <style>{`
                .featured-products-swiper .swiper-button-next,
                .featured-products-swiper .swiper-button-prev {
                  color: #2563eb;
                  background: white;
                  width: 40px;
                  height: 40px;
                  border-radius: 50%;
                  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                .featured-products-swiper .swiper-button-next:after,
                .featured-products-swiper .swiper-button-prev:after {
                  font-size: 18px;
                }
                .featured-products-swiper .swiper-pagination {
                  position: relative;
                  margin-top: 2rem;
                  bottom: 0 !important;
                }
                .featured-products-swiper .swiper-pagination-bullet {
                  background: #2563eb;
                }
              `}</style>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No featured products available at the moment.</p>
            </div>
          )}

          {/* Shop Now and Explore More Products Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-col sm:flex-row justify-center gap-4 mt-12 md:mt-16"
          >
            <Link
              to="/products"
              className="inline-flex items-center justify-center bg-blue-600 text-white px-8 py-3.5 rounded-lg hover:bg-blue-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              Shop Now
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center justify-center bg-white text-blue-600 px-8 py-3.5 rounded-lg border-2 border-blue-600 hover:bg-blue-50 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
            >
              Explore More Products
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;

