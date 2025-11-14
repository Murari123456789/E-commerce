import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Edit2, Trash2, Loader2, X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import AdminSidebar from "../../components/AdminNav";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editOrder, setEditOrder] = useState({
    id: "",
    customer: "",
    total: "",
    status: "",
    date: "",
    shippingInfo: { name: "", email: "", address: "", city: "", phone: "" },
  });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const API_BASE_URL = "http://localhost:5001/api/user";

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found, please log in");
      const response = await axios.get(`${API_BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const formattedOrders = response.data.map((order) => ({
        id: order._id,
        customer: {
          name: order.orderby ? `${order.orderby.firstname} ${order.orderby.lastname}` : "Unknown",
          email: order.orderby?.email || "Unknown"
        },
        total: order.paymentIntent.amount,
        status: order.orderStatus,
        date: new Date(order.createdAt).toLocaleDateString(),
        paymentMethod: order.paymentIntent.method || "Not specified",
        products: order.products?.map(product => {
          // Handle both populated and unpopulated product references
          const productData = product.product;
          
          // Check if productData is an object with title (populated) or just an ID string
          let productTitle = "Unknown Product";
          if (productData) {
            if (typeof productData === 'object' && productData.title) {
              productTitle = productData.title;
            } else if (typeof productData === 'string') {
              // Product not populated, just an ID
              productTitle = "Product (ID: " + productData.slice(-6) + ")";
            }
          }
          
          const productImages = (productData && typeof productData === 'object') ? (productData.images || []) : [];
          const productImage = Array.isArray(productImages) && productImages.length > 0 
            ? (productImages[0]?.url || productImages[0]) 
            : "";
          
          return {
            title: productTitle,
            price: product.price || 0,
            quantity: product.count || 0,
            image: productImage
          };
        }) || [],
        shippingInfo: order.shippingInfo || {
          name: "",
          email: "",
          address: "",
          city: "",
          phone: "",
        },
      }));
      setOrders(formattedOrders);
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to fetch orders";
      setError(errorMsg);
      if (error.response?.status === 401) {
        navigate("/sign-in");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      toast.info("Access denied. Admins only.");
      navigate("/sign-in");
    } else {
      fetchOrders();
    }
  }, [navigate, location.pathname]);

  const handleEditOrder = (order) => {
    setSelectedOrder(order);
    setEditOrder(order);
    setIsEditing(true);
  };

  const handleUpdateOrder = async () => {
    try {
      const token = localStorage.getItem("token");
      const updatedData = {
        orderStatus: editOrder.status,
      };
      await axios.put(`${API_BASE_URL}/order/${editOrder.id}`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(
        orders.map((order) =>
          order.id === editOrder.id ? { ...order, status: editOrder.status } : order
        )
      );
      setIsEditing(false);
      setEditOrder({
        id: "",
        customer: "",
        total: "",
        status: "",
        date: "",
        shippingInfo: { name: "", email: "", address: "", city: "", phone: "" },
      });
      toast.success("Order updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update order");
    }
  };

  const handleDeleteOrder = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/order/${orderToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(orders.filter((order) => order.id !== orderToDelete));
      setSelectedOrder(null);
      setIsDeleteModalOpen(false);
      setOrderToDelete(null);
      toast.success("Order deleted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete order");
    }
  };

  const openDeleteModal = (id) => {
    setOrderToDelete(id);
    setIsDeleteModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-4 md:p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-4 md:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-xl shadow-lg p-8 border border-gray-200 text-center max-w-md"
          >
            <div className="p-3 rounded-full bg-red-100 w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <X size={32} className="text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
            <p className="text-red-600 mb-6">{error}</p>
            <button
              onClick={fetchOrders}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
            >
              Try Again
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 md:p-8 overflow-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Orders</h1>
              <p className="text-gray-600">View and update order statuses to manage customer purchases.</p>
            </div>
          </div>
        </motion.div>

        {/* Orders Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                  <ShoppingCart size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Orders</h2>
                  <p className="text-sm text-gray-500">Manage customer orders and statuses</p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold rounded-lg border border-blue-200">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Products</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Shipping</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
            <tbody>
              <AnimatePresence>
                {orders.map((order, index) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-b border-gray-200 last:border-b-0 hover:bg-blue-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-gray-900">#{order.id.slice(-6)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900">{order.customer.name}</span>
                        <span className="text-sm text-gray-500">{order.customer.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2 max-w-xs">
                        {order.products && order.products.length > 0 ? (
                          order.products.map((product, index) => (
                            <div key={index} className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                              <p className="text-sm font-semibold text-gray-900 truncate">{product.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-gray-600">Rs {product.price.toLocaleString()}</span>
                                <span className="text-xs text-gray-400">×</span>
                                <span className="text-xs text-gray-600">{product.quantity}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500">No products</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-gray-900">Rs {order.total.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          order.status === "Processing"
                            ? "bg-blue-100 text-blue-700 border-blue-200"
                            : order.status === "Completed"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : order.status === "Cancelled"
                            ? "bg-red-100 text-red-700 border-red-200"
                            : "bg-gray-100 text-gray-700 border-gray-200"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {order.shippingInfo ? (
                        <div className="flex flex-col gap-1 text-sm">
                          <span className="text-gray-700"><span className="font-medium">Name:</span> {order.shippingInfo.name || "N/A"}</span>
                          <span className="text-gray-700"><span className="font-medium">Email:</span> {order.shippingInfo.email || "N/A"}</span>
                          <span className="text-gray-700"><span className="font-medium">City:</span> {order.shippingInfo.city || "N/A"}</span>
                          <span className="text-gray-700"><span className="font-medium">Phone:</span> {order.shippingInfo.phone || "N/A"}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditOrder(order)}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-all"
                          title="Edit Order"
                          disabled={loading}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => openDeleteModal(order.id)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 transition-all"
                          title="Delete Order"
                          disabled={loading}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          </div>
          {orders.length === 0 && (
            <div className="text-center py-16">
              <div className="p-4 rounded-full bg-blue-100 w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <ShoppingCart size={40} className="text-blue-600" />
              </div>
              <p className="text-gray-700 font-medium mb-1">No orders available</p>
              <p className="text-sm text-gray-500">Orders will appear here once customers make purchases</p>
            </div>
          )}
        </motion.div>

        {/* Edit Order Modal */}
        <AnimatePresence>
          {isEditing && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="bg-white rounded-xl shadow-xl p-6 w-full max-w-2xl relative border border-gray-200"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  onClick={() => setIsEditing(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>
                <div className="px-4 py-3 mb-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent rounded-t-xl -mx-6 -mt-6">
                  <div className="flex items-center">
                    <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                      <ShoppingCart size={20} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Edit Order</h2>
                      <p className="text-sm text-gray-500">Update order status and information</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Customer Email</label>
                    <input
                      type="text"
                      value={editOrder.customer?.email || "Unknown"}
                      disabled
                      className="w-full p-3.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Total Amount</label>
                    <input
                      type="text"
                      value={`Rs ${editOrder.total.toLocaleString()}`}
                      disabled
                      className="w-full p-3.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 mb-2 font-semibold">Shipping Information</label>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Name:</span>
                          <span className="text-gray-600 ml-2">{editOrder.shippingInfo.name || "N/A"}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Email:</span>
                          <span className="text-gray-600 ml-2">{editOrder.shippingInfo.email || "N/A"}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Address:</span>
                          <span className="text-gray-600 ml-2">{editOrder.shippingInfo.address || "N/A"}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">City:</span>
                          <span className="text-gray-600 ml-2">{editOrder.shippingInfo.city || "N/A"}</span>
                        </div>
                        <div className="md:col-span-2">
                          <span className="font-medium text-gray-700">Phone:</span>
                          <span className="text-gray-600 ml-2">{editOrder.shippingInfo.phone || "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 mb-2 font-semibold">Order Status</label>
                    <select
                      value={editOrder.status}
                      onChange={(e) => setEditOrder({ ...editOrder, status: e.target.value })}
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      required
                      disabled={loading}
                    >
                      <option value="Processing">Processing</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="mt-8 flex gap-4 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleUpdateOrder}
                    disabled={loading}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg disabled:shadow-none flex items-center"
                  >
                    {loading && <Loader2 className="animate-spin mr-2" size={18} />}
                    Update Order
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    disabled={loading}
                    className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg disabled:shadow-none"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {isDeleteModalOpen && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-200"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="p-2 rounded-lg bg-red-100">
                    <Trash2 size={24} className="text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Confirm Deletion
                  </h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to delete this order? This action cannot be undone and will permanently remove the order from the system.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setIsDeleteModalOpen(false)}
                    disabled={loading}
                    className="bg-gray-500 text-white px-6 py-2.5 rounded-lg hover:bg-gray-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteOrder}
                    disabled={loading}
                    className="bg-red-500 text-white px-6 py-2.5 rounded-lg hover:bg-red-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg flex items-center"
                  >
                    {loading && <Loader2 className="animate-spin mr-2" size={18} />}
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminOrders;