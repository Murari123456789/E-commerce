import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, useLocation } from 'react-router-dom';

interface Image {
  url: string;
  type?: string;
}

interface Product {
  _id: string;
  images: Image[];
  [key: string]: any;
}

interface CartItem {
  product?: Product;
  _id?: string;
  price?: number;
  count?: number;
  image?: string | null;
  [key: string]: any;
}

interface CartContextType {
  cartItems: CartItem[];
  cartLoading: boolean;
  cartError: string | null;
  cartTotal: number;
  itemCount: number;
  totalAfterDiscount: number | null;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  removeFromCart: (productId: string) => Promise<boolean>;
  updateCartItem: (productId: string, quantity: number) => Promise<boolean>;
  emptyCart: () => Promise<boolean>;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const BASE_URL = 'http://localhost:5001';

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [totalAfterDiscount, setTotalAfterDiscount] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const unauthenticatedRoutes = ["/sign-in", "/forgot-password", "/account/create", "/reset-password"];

  const mapImageUrls = (product: Product): Product => {
    if (!product?.images) return product;
    return {
      ...product,
      images: product.images.map((img: Image) => ({
        ...img,
        url: img.url.startsWith('http') ? img.url : `${BASE_URL}${img.url}`,
      })),
    };
  };

  const isInCart = useCallback((productId: string) => {
    return cartItems.some(item => (item.product?._id || item.product) === productId);
  }, [cartItems]);

  const fetchCart = useCallback(async () => {
    try {
      setCartLoading(true);
      setCartError(null);
      const token = localStorage.getItem('token');

      if (!token) {
        setCartItems([]);
        setTotalAfterDiscount(null);
        return;
      }

      const { data } = await axios.get(`${BASE_URL}/api/user/user-cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data && data.products) {
        const mappedItems = data.products
          .map((item: CartItem) => ({
            ...item,
            product: item.product ? mapImageUrls(item.product) : item.product,
            image: item.image ? (item.image.startsWith('http') ? item.image : `${BASE_URL}${item.image}`) : null,
          }))
          .filter((item: CartItem) => {
            // Filter out items without valid product data
            return item.product && (item.product.title || item.product._id);
          });
        setCartItems(mappedItems);
        setTotalAfterDiscount(data.totalAfterDiscount || null);
      } else {
        setCartItems([]);
        setTotalAfterDiscount(null);
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch cart';
      setCartError(errorMsg);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/sign-in');
      }
    } finally {
      setCartLoading(false);
    }
  }, [navigate, location.pathname]);

  const addToCart = async (productId: string, quantity: number = 1): Promise<boolean> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/sign-in');
        return false;
      }

      const { data } = await axios.post(
        `${BASE_URL}/api/user/cart`,
        { productId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const mappedItems = data.products
        .map((item: CartItem) => ({
          ...item,
          product: item.product ? mapImageUrls(item.product) : item.product,
          image: item.image ? (item.image.startsWith('http') ? item.image : `${BASE_URL}${item.image}`) : null,
        }))
        .filter((item: CartItem) => {
          // Filter out items without valid product data
          return item.product && (item.product.title || item.product._id);
        });
      setCartItems(mappedItems);
      setTotalAfterDiscount(data.totalAfterDiscount || null);
      toast.success('Item added to cart!');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add item to cart');
      if (error.response?.status === 401) navigate('/sign-in');
      return false;
    }
  };

  const updateCartItem = async (productId: string, quantity: number): Promise<boolean> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/sign-in');
        return false;
      }

      const { data } = await axios.put(
        `${BASE_URL}/api/user/cart/${productId}`,
        { quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data && data.products) {
        const mappedItems = data.products
          .map((item: CartItem) => ({
            ...item,
            product: mapImageUrls(item.product!),
          }))
          .filter((item: CartItem) => {
            // Filter out items without valid product data
            return item.product && (item.product.title || item.product._id);
          });
        setCartItems(mappedItems);
        setTotalAfterDiscount(data.totalAfterDiscount);
        toast.success(data.message || 'Cart updated successfully');
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Update cart error:', error);
      toast.error(error.response?.data?.message || 'Failed to update quantity');
      if (error.response?.status === 401) navigate('/sign-in');
      return false;
    }
  };

  const removeFromCart = async (productId: string): Promise<boolean> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/sign-in');
        return false;
      }

      const { data } = await axios.delete(
        `${BASE_URL}/api/user/cart/${productId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data && data.products) {
        const mappedItems = data.products
          .map((item: CartItem) => ({
            ...item,
            product: mapImageUrls(item.product!),
          }))
          .filter((item: CartItem) => {
            // Filter out items without valid product data
            return item.product && (item.product.title || item.product._id);
          });
        setCartItems(mappedItems);
        setTotalAfterDiscount(data.totalAfterDiscount);
        toast.success(data.message || 'Item removed from cart');
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Remove from cart error:', error);
      toast.error(error.response?.data?.message || 'Failed to remove item');
      if (error.response?.status === 401) navigate('/sign-in');
      return false;
    }
  };

  const emptyCart = async (): Promise<boolean> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/sign-in');
        return false;
      }

      const { data } = await axios.delete(
        `${BASE_URL}/api/user/cart/empty`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCartItems([]);
      setTotalAfterDiscount(null);
      toast.success(data.message || 'Cart emptied successfully');
      return true;
    } catch (error: any) {
      console.error('Empty cart error:', error);
      toast.error(error.response?.data?.message || 'Failed to empty cart');
      if (error.response?.status === 401) navigate('/sign-in');
      return false;
    }
  };

  const cartTotal = cartItems.reduce(
    (total, item) => total + (item.price || 0) * (item.count || 0),
    0
  );

  const itemCount = cartItems.reduce((count, item) => count + (item.count || 0), 0);

  useEffect(() => {
    fetchCart();

    const handleAuthChange = () => {
      if (!localStorage.getItem('token')) {
        setCartItems([]);
        setTotalAfterDiscount(null);
      } else {
        fetchCart();
      }
    };

    window.addEventListener('storage', handleAuthChange);
    return () => window.removeEventListener('storage', handleAuthChange);
  }, [fetchCart]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        cartError,
        cartTotal,
        itemCount,
        totalAfterDiscount,
        fetchCart,
        addToCart,
        removeFromCart,
        updateCartItem,
        emptyCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

