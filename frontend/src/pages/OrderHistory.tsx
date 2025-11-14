import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";

interface OrderProduct {
  _id: string;
  product?: {
    _id: string;
    title: string;
  };
  count: number;
}

interface PaymentIntent {
  id: string;
  amount: number;
  status: string;
  method: string;
}

interface Order {
  _id: string;
  paymentIntent: PaymentIntent;
  orderStatus: string;
  totalAfterDiscount?: number;
  createdAt: string;
  products: OrderProduct[];
}

const OrderHistory: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = (): boolean => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/sign-in");
        return false;
      }
      return true;
    };

    const fetchOrders = async () => {
      try {
        setLoading(true);
        
        if (!checkAuth()) {
          setAuthChecked(true);
          setLoading(false);
          return;
        }

        const token = localStorage.getItem("token");
        const response = await axios.get<Order[]>("http://localhost:5001/api/user/get-orders", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setOrders(response.data);
        setAuthChecked(true);
      } catch (error: any) {
        console.error("Error fetching orders:", error);
        toast.error(error.response?.data?.message || "Failed to fetch orders");
        if (error.response?.status === 401) {
          navigate("/sign-in");
        }
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchOrders();
    }, 100);

    return () => clearTimeout(timer);
  }, [navigate]);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-8 sm:py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8 flex justify-between items-center border-b border-gray-200 pb-6"
        >
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight mb-2">
              Order History
            </h1>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
              Review your past orders and track their status.
            </p>
          </div>
          <Link
            to="/products"
            className="text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-200 text-base"
          >
            Continue Shopping
          </Link>
        </motion.div>

        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-center py-16 bg-white rounded-xl shadow-lg border border-gray-200 max-w-lg mx-auto"
          >
            <div className="p-4 rounded-full bg-gray-100 w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <Package size={40} className="text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">
              No Orders Found
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-md mx-auto leading-relaxed">
              You haven't placed any orders yet. Start shopping now!
            </p>
            <Link
              to="/products"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg inline-block font-semibold"
            >
              Shop Now
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {orders.map((order, index) => (
              <motion.div
                key={order._id}
                className="bg-white rounded-xl shadow-lg border border-gray-200 p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 pb-4 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-2 sm:mb-0">
                    Order ID: <span className="text-blue-600">{order.paymentIntent.id}</span>
                  </h2>
                  <span
                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${
                      order.orderStatus === "Processing"
                        ? "bg-blue-100 text-blue-700 border-blue-200"
                        : order.orderStatus === "Completed"
                        ? "bg-green-100 text-green-700 border-green-200"
                        : order.orderStatus === "Cancelled"
                        ? "bg-red-100 text-red-700 border-red-200"
                        : "bg-gray-100 text-gray-700 border-gray-200"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-500 text-sm mb-1 font-medium">Total</p>
                    <p className="text-gray-900 font-bold text-lg">
                      Rs {(order.totalAfterDiscount || order.paymentIntent.amount).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-500 text-sm mb-1 font-medium">Date</p>
                    <p className="text-gray-900 font-semibold">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-base font-bold text-gray-900 mb-3">
                    Products:
                  </h3>
                  <ul className="space-y-2">
                    {order.products.map((item) => (
                      <li key={item._id} className="p-3 bg-gray-50 rounded-lg text-gray-700">
                        <span className="font-semibold">{item.product?.title || "Product Unavailable"}</span> 
                        <span className="text-gray-500"> (x{item.count})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;

