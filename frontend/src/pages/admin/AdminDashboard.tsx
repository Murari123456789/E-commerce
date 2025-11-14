import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  PieChart,
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  Tag,
  Image,
  Percent,
  ChevronRight,
  Lock,
  Unlock,
  UserCheck,
  CreditCard,
  Truck,
  CheckCircle,
  XCircle,
  LucideIcon,
  Mail,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import axios from "axios";
import AdminSidebar from "../../components/AdminNav";
import { toast } from "react-toastify";

interface User {
  _id: string;
  firstname: string;
  lastname: string;
  isBlocked: boolean;
  createdAt: string;
}

interface Order {
  _id: string;
  orderStatus: string;
  createdAt: string;
  paymentIntent: {
    amount: number;
    method: string;
  };
  orderby?: {
    email?: string;
    firstname: string;
    lastname: string;
  };
}

interface RecentOrder {
  id: string;
  customer: string;
  amount: number;
  status: string;
  date: string;
  paymentMethod: string;
}

interface UserGrowth {
  name: string;
  users: number;
}

interface ChartData {
  name: string;
  value: number;
  color: string;
}

interface Stats {
  totalProducts: number;
  totalSaleProducts: number;
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  codRevenue: number;
  recentOrders: RecentOrder[];
  userGrowth: UserGrowth[];
  orderStatusData: ChartData[];
}

interface QuickLink {
  title: string;
  icon: LucideIcon;
  link: string;
  badge?: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalSaleProducts: 0,
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
    codRevenue: 0,
    recentOrders: [],
    userGrowth: [],
    orderStatusData: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  const API_BASE_URL = "http://localhost:5001/api";
  const API_PRODUCTS_URL = `${API_BASE_URL}/products`;
  const API_SALE_PRODUCTS_URL = `${API_BASE_URL}/sale-products`;
  const API_USERS_URL = `${API_BASE_URL}/user/all-users`;
  const API_ORDERS_URL = `${API_BASE_URL}/user/orders`;
  const API_REVENUE_URL = `${API_BASE_URL}/revenue`;

  const getAuthConfig = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const calculateUserGrowth = (users: User[]): UserGrowth[] => {
    const months: UserGrowth[] = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      const monthUsers = users.filter((user: User) => {
        const userDate = new Date(user.createdAt);
        return userDate.getFullYear() === date.getFullYear() && 
               userDate.getMonth() === date.getMonth();
      }).length;
      
      months.push({
        name: monthName,
        users: monthUsers,
      });
    }
    
    return months;
  };

  const fetchStats = async () => {
    try {
      setLoading(true);

      const [
        productsRes,
        usersRes,
        ordersRes,
        revenueRes,
      ] = await Promise.all([
        axios.get<{ products: any[]; pagination?: { totalProducts: number } }>(`${API_PRODUCTS_URL}?limit=10000&page=1`),
        axios.get<User[]>(API_USERS_URL, getAuthConfig()),
        axios.get<Order[]>(API_ORDERS_URL, getAuthConfig()),
        axios.get<{ total: number; cod: number }>(`${API_REVENUE_URL}/all`, getAuthConfig()),
      ]);

      // Count sale products from the products array
      const allProducts = productsRes.data.products || [];
      const saleProductsCount = allProducts.filter((product: any) => 
        product.isOnSale === true && product.discountPercentage > 0
      ).length;

      const users = usersRes.data || [];
      const activeUsers = users.filter((user: User) => !user.isBlocked).length;
      const blockedUsers = users.filter((user: User) => user.isBlocked).length;

      const orders = ordersRes.data || [];
      const pendingOrders = orders.filter((order: Order) => order.orderStatus === "Processing").length;
      const completedOrders = orders.filter((order: Order) => order.orderStatus === "Completed").length;
      const cancelledOrders = orders.filter((order: Order) => order.orderStatus === "Cancelled").length;

      const recentOrders: RecentOrder[] = orders
        .sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map((order: Order) => ({
          id: order._id,
          customer: order.orderby ? `${order.orderby.firstname} ${order.orderby.lastname}` : "Unknown",
          amount: order.paymentIntent.amount,
          status: order.orderStatus,
          date: new Date(order.createdAt).toLocaleDateString(),
          paymentMethod: order.paymentIntent.method || "Unknown",
        }));

      const orderStatusData: ChartData[] = [
        { name: "Processing", value: pendingOrders, color: "#0088FE" },
        { name: "Completed", value: completedOrders, color: "#00C49F" },
        { name: "Cancelled", value: cancelledOrders, color: "#FF8042" },
      ];

      const userGrowth = calculateUserGrowth(users);

      setStats({
        totalProducts: productsRes.data.pagination?.totalProducts || allProducts.length,
        totalSaleProducts: saleProductsCount,
        totalUsers: users.length,
        activeUsers,
        blockedUsers,
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalRevenue: revenueRes.data.total || 0,
        codRevenue: revenueRes.data.cod || 0,
        recentOrders,
        userGrowth,
        orderStatusData,
      });
    } catch (error: any) {
      console.error("Failed to fetch stats:", error);
      toast.error(error.response?.data?.message || "Failed to load dashboard data");
      if (error.response?.status === 401) {
        navigate("/sign-in");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "admin") {
      navigate("/sign-in");
    } else {
      fetchStats();
    }
  }, [navigate]);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  const quickLinks: QuickLink[] = [
    { title: "Manage Products", icon: Package, link: "/admin/products" },
    { title: "Manage Orders", icon: ShoppingCart, link: "/admin/orders" },
    { title: "User Management", icon: Users, link: "/admin/users" },
    { title: "Contact Messages", icon: Mail, link: "/admin/contact-messages" },
  ];

  const renderStatusBadge = (status: string) => {
    const statusClasses: Record<string, string> = {
      Processing: "bg-blue-100 text-blue-700 border border-blue-200",
      Completed: "bg-green-100 text-green-700 border border-green-200",
      Cancelled: "bg-red-100 text-red-700 border border-red-200",
      default: "bg-gray-100 text-gray-700 border border-gray-200",
    };

    return (
      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusClasses[status] || statusClasses.default}`}>
        {status}
      </span>
    );
  };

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
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
              <p className="text-gray-600">Welcome back! Here's what's happening with your store today.</p>
            </div>
          </div>
        </motion.div>

        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-96"
          >
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Loading dashboard data...</p>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Stats Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            >
              {/* Products Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
                    <Package size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                    <p className="text-sm text-gray-500 mt-1">Products</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center text-sm">
                    <Tag size={16} className="text-blue-600 mr-2" />
                    <span className="text-gray-600">{stats.totalSaleProducts} on sale</span>
                  </div>
                </div>
              </div>

              {/* Users Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg">
                    <Users size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                    <p className="text-sm text-gray-500 mt-1">Users</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-between">
                  <div className="flex items-center text-sm">
                    <UserCheck size={16} className="text-blue-600 mr-2" />
                    <span className="text-gray-600">{stats.activeUsers} active</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Lock size={16} className="text-red-500 mr-2" />
                    <span className="text-gray-600">{stats.blockedUsers} blocked</span>
                  </div>
                </div>
              </div>

              {/* Orders Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg">
                    <ShoppingCart size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                    <p className="text-sm text-gray-500 mt-1">Orders</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-between">
                  <div className="flex items-center text-sm">
                    <Truck size={16} className="text-blue-600 mr-2" />
                    <span className="text-gray-600">{stats.pendingOrders} processing</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle size={16} className="text-blue-600 mr-2" />
                    <span className="text-gray-600">{stats.completedOrders} completed</span>
                  </div>
                </div>
              </div>

              {/* Revenue Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg">
                    <CreditCard size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-gray-900">Rs {stats.totalRevenue.toLocaleString()}</p>
                    <p className="text-sm text-gray-500 mt-1">Revenue</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Charts Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
            >
              {/* User Growth Chart */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">User Growth</h3>
                    <p className="text-sm text-gray-500">Last 6 months</p>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50">
                    <TrendingUp size={20} className="text-blue-600" />
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.userGrowth}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                        axisLine={{ stroke: '#e5e7eb' }}
                      />
                      <YAxis 
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                        axisLine={{ stroke: '#e5e7eb' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Bar dataKey="users" fill="#3b82f6" name="New Users" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Order Status Pie Chart */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">Order Status</h3>
                    <p className="text-sm text-gray-500">Distribution overview</p>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50">
                    <PieChart size={20} className="text-blue-600" />
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={stats.orderStatusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#3b82f6"
                        dataKey="value"
                        label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {stats.orderStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ paddingTop: '20px' }}
                        iconType="circle"
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </motion.div>

            {/* Recent Orders & Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Recent Orders Table */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 lg:col-span-2 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                        <ShoppingCart size={20} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Recent Orders</h3>
                        <p className="text-sm text-gray-500">Latest order activity</p>
                      </div>
                    </div>
                    <Link 
                      to="/admin/orders" 
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
                    >
                      View all
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Order ID
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {stats.recentOrders.length > 0 ? (
                        stats.recentOrders.map((order, index) => (
                          <motion.tr 
                            key={order.id} 
                            className="hover:bg-blue-50 transition-colors"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * 0.05 }}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm font-semibold text-gray-900">#{order.id.slice(-6)}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm text-gray-700">{order.customer}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm font-medium text-gray-900">Rs. {order.amount.toLocaleString()}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {renderStatusBadge(order.status)}
                            </td>
                          </motion.tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center">
                            <div className="flex flex-col items-center">
                              <ShoppingCart size={48} className="text-gray-300 mb-3" />
                              <p className="text-gray-500">No recent orders found</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent">
                  <div className="flex items-center">
                    <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                      <Package size={20} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
                      <p className="text-sm text-gray-500">Manage your store</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  {quickLinks.map((link, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      whileHover={{ x: 4 }}
                    >
                      <Link
                        to={link.link}
                        className="flex items-center justify-between p-4 rounded-lg hover:bg-blue-50 transition-all duration-200 group border border-transparent hover:border-blue-200"
                      >
                        <div className="flex items-center">
                          <div className="p-2.5 rounded-lg bg-blue-100 text-blue-600 mr-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <link.icon size={18} />
                          </div>
                          <span className="font-medium text-gray-700 group-hover:text-blue-600 transition-colors">{link.title}</span>
                        </div>
                        <div className="flex items-center">
                          {link.badge && (
                            <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full mr-2">
                              {link.badge}
                            </span>
                          )}
                          <ChevronRight size={18} className="text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;



