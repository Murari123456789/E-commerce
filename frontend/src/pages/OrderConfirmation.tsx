import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

interface OrderProduct {
  _id: string;
  product: {
    title: string;
  };
  count: number;
  price: number;
}

interface PaymentIntent {
  id: string;
  amount: number;
  status: string;
  method: string;
}

interface ShippingInfo {
  name: string;
  email: string;
  address: string;
  city: string;
  phone: string;
}

interface Order {
  _id: string;
  paymentIntent: PaymentIntent;
  orderStatus: string;
  shippingInfo: ShippingInfo;
  products: OrderProduct[];
}

const OrderConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = new URLSearchParams(location.search).get("orderId");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) {
        setError("No order ID provided");
        setLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please log in to view order details");
          setLoading(false);
          return;
        }

        const response = await axios.get<Order[]>(`http://localhost:5001/api/user/get-orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const foundOrder = response.data.find((o) => o._id === orderId);
        
        if (foundOrder) {
          setOrder(foundOrder);
          setLoading(false);
        } else {
          setError("Order not found");
          setLoading(false);
        }
      } catch (err: any) {
        console.error("Error fetching order:", err);
        setError(err.response?.data?.message || "Failed to fetch order details");
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center pt-32">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center pt-32">
        <div className="text-center">
          <p className="text-red-600 text-lg font-medium mb-4">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg font-semibold"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center pt-32">
        <div className="text-center">
          <p className="text-red-600 text-lg font-medium mb-4">No order data available</p>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg font-semibold"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-32">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
            <p className="text-lg text-gray-600">Thank you for your purchase</p>
          </div>

          <div className="border-t border-gray-200 pt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Order Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Order ID</p>
                <p className="font-semibold text-gray-900">{order._id}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Status</p>
                <p className="font-semibold text-gray-900 capitalize">{order.orderStatus}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Total Amount</p>
                <p className="font-semibold text-gray-900">NPR {order.paymentIntent.amount}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Payment Method</p>
                <p className="font-semibold text-gray-900 capitalize">{order.paymentIntent.method}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-8 mt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Shipping Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Name</p>
                <p className="font-semibold text-gray-900">{order.shippingInfo.name}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Email</p>
                <p className="font-semibold text-gray-900">{order.shippingInfo.email}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Address</p>
                <p className="font-semibold text-gray-900">{order.shippingInfo.address}, {order.shippingInfo.city}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2 font-medium">Phone</p>
                <p className="font-semibold text-gray-900">{order.shippingInfo.phone}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-8 mt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Ordered Items</h3>
            <div className="space-y-4">
              {order.products.map((item) => (
                <div key={item._id} className="flex justify-between items-center p-5 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <p className="font-semibold text-gray-900">{item.product.title}</p>
                    <p className="text-sm text-gray-500 mt-1">Quantity: {item.count}</p>
                  </div>
                  <p className="font-bold text-gray-900">NPR {item.price * item.count}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
            <button
              onClick={() => navigate("/")}
              className="flex-1 bg-blue-600 text-white px-6 py-3.5 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg font-semibold"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;

