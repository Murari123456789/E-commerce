import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Review {
  star: number;
  comment: string;
  postedby: string;
  createdAt?: string;
  [key: string]: any;
}

interface ReviewContextType {
  reviews: Review[];
  loading: boolean;
  fetchReviews: (productId: string) => Promise<void>;
  addReview: (productId: string, star: number, comment: string) => Promise<boolean>;
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined);

interface ReviewProviderProps {
  children: ReactNode;
}

export const ReviewProvider = ({ children }: ReviewProviderProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = 'http://localhost:5001/api';

  const fetchReviews = useCallback(async (productId: string) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/products/${productId}`);
      setReviews(response.data.product.ratings || []);
    } catch (error) {
      toast.error('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  const addReview = async (productId: string, star: number, comment: string): Promise<boolean> => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/sign-in';
      return false;
    }

    setLoading(true);
    try {
      const response = await axios.put(
        `${API_BASE_URL}/products/items/rating`,
        { prodId: productId, star, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updatedProduct = response.data.product;
      setReviews(updatedProduct.ratings || []);
      toast.success(response.data.message || 'Review submitted successfully!');
      return true;
    } catch (error: any) {
      console.error('Review submission error:', {
        status: error.response?.status,
        message: error.response?.data?.message,
      });
      toast.error(error.response?.data?.message || 'Failed to submit review');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <ReviewContext.Provider value={{ reviews, loading, fetchReviews, addReview }}>
      {children}
    </ReviewContext.Provider>
  );
};

export const useReview = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReview must be used within a ReviewProvider');
  }
  return context;
};

export default ReviewProvider;

