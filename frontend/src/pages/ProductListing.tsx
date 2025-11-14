import React, { useState, useEffect, useMemo, useCallback, MouseEvent, ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Filter, X, ChevronDown, ChevronUp, Heart, Star } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useCart } from '../Context/cartContext';
import { useWishlist } from '../Context/wishlistContext';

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
  totalrating?: number;
  ratings?: Array<any>;
  isOnSale?: boolean;
  discountPercentage?: number;
  [key: string]: any;
}

interface ExpandedSections {
  categories: boolean;
  sort: boolean;
}

interface FilterSectionProps {
  title: string;
  section: keyof ExpandedSections;
  children: React.ReactNode;
}

const ProductListing: React.FC = () => {
  const { cartItems, addToCart, isInCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [wishlistLoading, setWishlistLoading] = useState<Record<string, boolean>>({});

  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';
  const initialCategory = queryParams.get('category') || 'All';

  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory);

  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<string>('asc');
  const [limit] = useState<number>(6);
  const [page, setPage] = useState<number>(1);
  const [timestamp, setTimestamp] = useState<number>(Date.now());

  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    categories: true,
    sort: true,
  });

  const BASE_URL = 'http://localhost:5001';
  const API_URL = `${BASE_URL}/api/products`;

  const fetchAllProducts = useCallback(async () => {
    try {
      const response = await axios.get<{ products: Product[] }>(`${API_URL}?_t=${Date.now()}`);
      const mappedProducts = response.data.products.map((product: Product) => ({
        ...product,
        images: product.images.map((img: ProductImage) => ({
          ...img,
          url: img.url.startsWith('http') ? img.url : `${BASE_URL}${img.url}`,
        })),
      }));
      setAllProducts(mappedProducts || []);
    } catch (err) {
      setError('Failed to load products. Please try again later.');
    }
  }, [API_URL, BASE_URL]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter !== 'All') params.append('category', categoryFilter);

      if (sortBy) params.append('sortBy', sortBy);
      if (sortOrder) params.append('sortOrder', sortOrder);
      if (searchTerm) params.append('search', searchTerm);
      params.append('limit', limit.toString());
      params.append('page', page.toString());
      params.append('_t', Date.now().toString());

      const response = await axios.get<{ products: Product[] }>(`${API_URL}?${params.toString()}`);
      const mappedProducts = response.data.products.map((product: Product) => ({
        ...product,
        images: product.images.map((img: ProductImage) => ({
          ...img,
          url: img.url.startsWith('http') ? img.url : `${BASE_URL}${img.url}`,
        })),
      }));
      setProducts(mappedProducts || []);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError(err.response?.data?.message || 'Failed to load products. Please try again later.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, sortBy, sortOrder, searchTerm, limit, page, timestamp, API_URL, BASE_URL]);

  useEffect(() => {
    fetchAllProducts();
    fetchProducts();
  }, [fetchAllProducts, fetchProducts]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const newSearch = params.get('search') || '';
    const newCategory = params.get('category') || 'All';
    setSearchTerm(newSearch);
    setCategoryFilter(newCategory);
    setPage(1);
    setTimestamp(Date.now()); // Force refetch when URL changes
  }, [location.search]);

  const handleSearch = useCallback(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const isInWishlist = (productId: string): boolean => wishlistItems.some((item) => item._id === productId);

  const toggleWishlist = async (productId: string) => {
    if (!localStorage.getItem('token')) {
      navigate('/sign-in');
      return;
    }

    setWishlistLoading((prev) => ({ ...prev, [productId]: true }));
    try {
      if (isInWishlist(productId)) {
        await removeFromWishlist(productId);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(productId);
        toast.success('Added to wishlist');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setWishlistLoading((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const handleAddToCart = async (productId: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/sign-in');
      return;
    }

    if (isInCart(productId)) {
      toast.info('This product is already in your cart');
      return;
    }

    const success = await addToCart(productId);
    if (success) {
      toast.success('Product added to cart!');
    } else {
      toast.error('Failed to add to cart');
    }
  };

  const { categories } = useMemo(() => {
    const source = allProducts.length > 0 ? allProducts : products;

    return {
      categories: ['All', ...new Set(source.map((p) => p.category).filter(Boolean))] as string[],
    };
  }, [allProducts, products]);

  const resetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setSortBy('');
    setSortOrder('asc');
    setPage(1);
    setTimestamp(Date.now());
    navigate('/products');
  };

  const toggleSection = (section: keyof ExpandedSections) =>
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));

  const FilterSection: React.FC<FilterSectionProps> = ({ title, section, children }) => (
    <div className="mb-6 border-b border-gray-200 pb-6">
      <div
        className="flex justify-between items-center mb-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
        onClick={() => toggleSection(section)}
      >
        <h3 className="font-bold text-gray-900 text-base">{title}</h3>
        {expandedSections[section] ? (
          <ChevronUp size={18} className="text-gray-600" />
        ) : (
          <ChevronDown size={18} className="text-gray-600" />
        )}
      </div>
      {expandedSections[section] && (
        <div>
          {children}
        </div>
      )}
    </div>
  );

  if (error) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center pt-24 sm:pt-32 lg:pt-40">
        <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Something went wrong</h2>
          <p className="text-gray-600 mb-6 text-base">{error}</p>
          <button
            onClick={fetchProducts}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 lg:pt-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-6 py-6 sm:py-8 lg:py-10">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6 text-center"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 tracking-tight">
            Our Products
          </h1>
          {categoryFilter !== 'All' && (
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Showing products in {categoryFilter}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="lg:hidden mb-6"
        >
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full flex items-center justify-between bg-white px-6 py-3 rounded-lg shadow-md border border-gray-200 hover:bg-gray-50 transition-all duration-200"
          >
            <div className="flex items-center">
              <Filter size={20} className="mr-3 text-blue-600" />
              <span className="font-semibold text-gray-900 text-base">{showMobileFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </div>
            {showMobileFilters ? (
              <X size={20} className="text-gray-600" />
            ) : (
              <ChevronDown size={20} className="text-gray-600" />
            )}
          </button>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
          <motion.aside
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className={`w-full lg:w-72 xl:w-80 bg-white p-6 rounded-xl shadow-lg border border-gray-200 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}
          >
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Filters</h2>
              <button
                onClick={resetFilters}
                className="text-sm text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-200"
              >
                Reset All
              </button>
            </div>

            <FilterSection title="Categories" section="categories">
              <div className="space-y-3 sm:space-y-4">
                {categories.map((category) => (
                  <div key={category} className="flex items-center p-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <input
                      type="radio"
                      id={`cat-${category}`}
                      name="category"
                      checked={categoryFilter === category}
                      onChange={() => {
                        setCategoryFilter(category);
                        const params = new URLSearchParams();
                        if (searchTerm) params.append('search', searchTerm);
                        if (category !== 'All') params.append('category', category);
                        navigate(`/products?${params.toString()}`);
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <label
                      htmlFor={`cat-${category}`}
                      className="ml-3 text-sm text-gray-700 capitalize hover:text-blue-600 transition-colors font-medium cursor-pointer"
                    >
                      {category}
                    </label>
                  </div>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Sort By" section="sort">
              <div className="space-y-3 sm:space-y-4">
                <select
                  value={sortBy}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                    setSortBy(e.target.value);
                    setTimestamp(Date.now());
                  }}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 text-sm font-medium transition-all duration-200"
                >
                  <option value="">Default</option>
                  <option value="price">Price</option>
                  <option value="title">Name</option>
                </select>
                {sortBy && (
                  <select
                    value={sortOrder}
                    onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                      setSortOrder(e.target.value);
                      setTimestamp(Date.now());
                    }}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 text-sm font-medium transition-all duration-200"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                )}
              </div>
            </FilterSection>
          </motion.aside>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex-1"
          >
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl shadow-md p-4 sm:p-6 h-80 sm:h-96 animate-pulse"
                  >
                    <div className="bg-gray-200 h-48 sm:h-56 rounded-lg mb-3 sm:mb-4"></div>
                    <div className="bg-gray-200 h-3 sm:h-4 rounded w-3/4 mb-1 sm:mb-2"></div>
                    <div className="bg-gray-200 h-3 sm:h-4 rounded w-1/2 mb-2 sm:mb-3"></div>
                    <div className="bg-gray-200 h-8 sm:h-10 rounded-full"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-200">
                <div className="max-w-md mx-auto">
                  <div className="p-4 rounded-full bg-gray-100 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">🔍</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">No products found</h3>
                  <p className="text-gray-600 mb-8 text-base leading-relaxed">
                    We couldn't find any products matching your criteria. Try adjusting your search or category filter.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg font-semibold"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {products.map((product) => {
                    const discountedPrice = product.isOnSale && product.discountPercentage && product.discountPercentage > 0
                      ? product.price * (1 - product.discountPercentage / 100)
                      : null;

                    return (
                      <motion.div
                        key={product._id}
                        className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 relative group border border-gray-200"
                        whileHover={{ y: -8 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <button
                          onClick={(e: MouseEvent) => {
                            e.preventDefault();
                            toggleWishlist(product._id);
                          }}
                          disabled={wishlistLoading[product._id]}
                          className={`absolute top-3 right-3 z-10 p-2 rounded-lg shadow-md transition-all duration-200 ${
                            isInWishlist(product._id)
                              ? 'text-red-500 bg-red-50 hover:bg-red-100'
                              : 'text-gray-600 bg-white hover:text-red-500 hover:bg-red-50'
                          }`}
                        >
                          <Heart
                            size={18}
                            fill={isInWishlist(product._id) ? 'currentColor' : 'none'}
                          />
                        </button>

                        <Link to={`/products/${product._id}`} className="block">
                          <div className="relative h-56 sm:h-64 overflow-hidden bg-gray-50 flex items-center justify-center">
                            <img
                              src={product.images?.[0]?.url || '/placeholder.jpg'}
                              alt={product.title}
                              className="w-full h-full object-contain p-4 sm:p-6 transition-transform duration-300 group-hover:scale-110"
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

                          <div className="p-5 sm:p-6">
                            <div className="flex items-center mb-3">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  className={`${
                                    i < Math.round(product.totalrating || 0)
                                      ? 'text-yellow-400 fill-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                              <span className="ml-2 text-gray-500 text-xs">
                                ({product.ratings?.length || 0})
                              </span>
                            </div>
                            <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                              {product.title}
                            </h3>
                            <p className="text-gray-500 text-sm mb-3 capitalize">
                              {product.category || 'N/A'}
                            </p>
                            <div className="flex items-center">
                              {product.isOnSale && discountedPrice !== null ? (
                                <>
                                  <p className="text-lg sm:text-xl font-bold text-gray-900">
                                    Rs {Math.round(discountedPrice).toLocaleString()}
                                  </p>
                                  <p className="text-xs sm:text-sm text-gray-400 line-through ml-2">
                                    Rs {Math.round(product.price).toLocaleString()}
                                  </p>
                                </>
                              ) : (
                                <p className="text-lg sm:text-xl font-bold text-gray-900">
                                  Rs {Math.round(product.price).toLocaleString()}
                                </p>
                              )}
                            </div>
                          </div>
                        </Link>

                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-gray-200">
                          <button
                            onClick={(e: MouseEvent) => {
                              e.preventDefault();
                              handleAddToCart(product._id);
                            }}
                            disabled={product.quantity <= 0}
                            className={`w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-lg text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg ${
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
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {products.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 }}
                    className="flex justify-center mt-10"
                  >
                    <nav className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                      <button
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          setTimestamp(Date.now());
                        }}
                        disabled={page === 1}
                        className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                      >
                        Previous
                      </button>
                      <span className="px-6 py-2 text-gray-900 font-semibold bg-gray-50 rounded-lg text-sm border border-gray-200">
                        Page {page}
                      </span>
                      <button
                        onClick={() => {
                          setPage((p) => p + 1);
                          setTimestamp(Date.now());
                        }}
                        disabled={products.length < limit}
                        className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                      >
                        Next
                      </button>
                    </nav>
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductListing;

