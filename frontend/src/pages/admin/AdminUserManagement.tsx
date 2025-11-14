import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Edit2,
  Trash2,
  UserPlus,
  Users,
  Search,
  X,
  Save,
  UserCheck,
  Lock,
  Unlock,
  Loader2,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import AdminSidebar from "../../components/AdminNav";

interface User {
  _id: string;
  firstname: string;
  lastname: string;
  email: string;
  role?: string;
  mobile?: string;
  address?: string;
  isBlocked?: boolean;
  [key: string]: any;
}

interface UserFormState {
  id: string;
  name: string;
  email: string;
  role: string;
  mobile: string;
  address: string;
}

const initialUserState: UserFormState = {
  id: "",
  name: "",
  email: "",
  role: "User",
  mobile: "",
  address: "",
};

const AdminUserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState<UserFormState>(initialUserState);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState<boolean>(false);
  const [isUnblockModalOpen, setIsUnblockModalOpen] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [userToBlock, setUserToBlock] = useState<string | null>(null);
  const [userToUnblock, setUserToUnblock] = useState<string | null>(null);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const navigate = useNavigate();
  const location = useLocation();

  const API_URL = "http://localhost:5001/api/user";

  const getAuthConfig = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchUsers = async (): Promise<void> => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(`${API_URL}/all-users`, getAuthConfig());
      setUsers(response.data);
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || "Failed to fetch users. Please try again.";
      setError(errorMsg);
      if (err.response?.status === 401) {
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
      fetchUsers();
    }
  }, [navigate, location.pathname]);

  const handleAddUser = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!newUser.name || !newUser.email || !newUser.role) {
      setError("Name, email, and role are required!");
      return;
    }

    try {
      setLoading(true);
      const userData = {
        firstname: newUser.name.split(" ")[0],
        lastname: newUser.name.split(" ").slice(1).join(" ") || "",
        email: newUser.email,
        mobile: newUser.mobile || "",
        address: newUser.address || "",
        password: "password123",
        role: newUser.role,
      };
      await axios.post(`${API_URL}/register`, userData, getAuthConfig());
      setNewUser(initialUserState);
      setSuccess("User added successfully! Temporary password: password123");
      setError("");
      fetchUsers();
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add user.");
      toast.error(err.response?.data?.message || "Failed to add user.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User): void => {
    const editUser = {
      id: user._id,
      name: `${user.firstname} ${user.lastname}`.trim(),
      email: user.email,
      role: user.role || "User",
      mobile: user.mobile || "",
      address: user.address || "",
    };
    setSelectedUser(user);
    setNewUser(editUser);
    setIsEditing(true);
    setError("");
  };

  const handleUpdateUser = async (): Promise<void> => {
    if (!newUser.name || !newUser.email) {
      setError("Name and email are required!");
      return;
    }

    try {
      setLoading(true);
      const userData = {
        _id: newUser.id,
        firstname: newUser.name.split(" ")[0],
        lastname: newUser.name.split(" ").slice(1).join(" ") || "",
        email: newUser.email,
        mobile: newUser.mobile || "",
        address: newUser.address || "",
        role: newUser.role || "User",
      };
      await axios.put(`${API_URL}/edit-user`, userData, getAuthConfig());
      setIsEditing(false);
      setNewUser(initialUserState);
      setSelectedUser(null);
      setSuccess("User updated successfully!");
      setError("");
      fetchUsers();
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update user.");
      toast.error(err.response?.data?.message || "Failed to update user.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (): Promise<void> => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/delete-user/${userToDelete}`, getAuthConfig());
      setSuccess("User deleted successfully!");
      setError("");
      fetchUsers();
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete user.");
      toast.error(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (): Promise<void> => {
    try {
      setLoading(true);
      await axios.put(`${API_URL}/block-user/${userToBlock}`, {}, getAuthConfig());
      setSuccess("User blocked successfully!");
      setError("");
      fetchUsers();
      setIsBlockModalOpen(false);
      setUserToBlock(null);
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to block user.");
      toast.error(err.response?.data?.message || "Failed to block user.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnblockUser = async (): Promise<void> => {
    try {
      setLoading(true);
      await axios.put(`${API_URL}/unblock-user/${userToUnblock}`, {}, getAuthConfig());
      setSuccess("User unblocked successfully!");
      setError("");
      fetchUsers();
      setIsUnblockModalOpen(false);
      setUserToUnblock(null);
      setTimeout(() => setSuccess(""), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to unblock user.");
      toast.error(err.response?.data?.message || "Failed to unblock user.");
    } finally {
      setLoading(false);
    }
  };


  const filteredUsers = users.filter((user: User) => {
    const fullName = `${user.firstname} ${user.lastname}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.mobile && user.mobile.includes(searchTerm))
    );
  });

  if (loading && !users.length) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-4 md:p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading users...</p>
          </div>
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
              <h1 className="text-4xl font-bold text-gray-900 mb-2">User Management</h1>
              <p className="text-gray-600">Add, edit, or manage user roles and statuses.</p>
            </div>
          </div>
        </motion.div>

        {/* Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border-l-4 border-red-500 shadow-sm"
          >
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-blue-50 text-blue-700 rounded-xl border-l-4 border-blue-500 shadow-sm"
          >
            {success}
          </motion.div>
        )}

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search users by name, email, or mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white shadow-sm"
              disabled={loading}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </motion.div>

        {/* Add User Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200"
        >
          <div className="px-4 py-3 mb-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent rounded-t-xl -mx-6 -mt-6">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                <UserPlus size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Add New User</h2>
                <p className="text-sm text-gray-500">Create a new user account</p>
              </div>
            </div>
          </div>
          <form onSubmit={handleAddUser}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="e.g., John Doe"
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="e.g., john@example.com"
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Mobile Number</label>
                <input
                  type="tel"
                  value={newUser.mobile}
                  onChange={(e) => setNewUser({ ...newUser, mobile: e.target.value })}
                  placeholder="e.g., 123-456-7890"
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Address</label>
                <input
                  type="text"
                  value={newUser.address}
                  onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                  placeholder="e.g., 123 Main St"
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                  required
                  disabled={loading}
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="mt-8 flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center font-medium shadow-md hover:shadow-lg disabled:shadow-none"
              >
                {loading ? (
                  <Loader2 className="animate-spin mr-2" size={20} />
                ) : (
                  <UserPlus size={20} className="mr-2" />
                )}
                Add User
              </button>
            </div>
          </form>
        </motion.div>

        {/* Users Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                  <Users size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">User List</h2>
                  <p className="text-sm text-gray-500">Manage user accounts and permissions</p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold rounded-lg border border-blue-200">
                {filteredUsers.length} {filteredUsers.length === 1 ? "user" : "users"}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Mobile</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
            <tbody>
              <AnimatePresence>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => (
                    <motion.tr
                      key={user._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="border-b border-gray-200 last:border-b-0 hover:bg-blue-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-900">{`${user.firstname} ${user.lastname}`}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700">{user.email}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700">{user.mobile || "N/A"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                            user.role === "Admin"
                              ? "bg-purple-100 text-purple-700 border-purple-200"
                              : "bg-blue-100 text-blue-700 border-blue-200"
                          }`}
                        >
                          {user.role || "User"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                            user.isBlocked
                              ? "bg-red-100 text-red-700 border-red-200"
                              : "bg-blue-100 text-blue-700 border-blue-200"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-all"
                            title="Edit User"
                            disabled={loading}
                          >
                            <Edit2 size={18} />
                          </button>
                          {user.isBlocked ? (
                            <button
                              onClick={() => {
                                setUserToUnblock(user._id);
                                setIsUnblockModalOpen(true);
                              }}
                              className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 hover:text-blue-600 transition-all"
                              title="Unblock User"
                              disabled={loading}
                            >
                              <Unlock size={18} />
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setUserToBlock(user._id);
                                setIsBlockModalOpen(true);
                              }}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-all"
                              title="Block User"
                              disabled={loading}
                            >
                              <Lock size={18} />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setUserToDelete(user._id);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-all"
                            title="Delete User"
                            disabled={loading}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gray-200"
                  >
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        {searchTerm ? (
                          <>
                            <div className="p-4 rounded-full bg-blue-100 mb-4">
                              <Search size={40} className="text-blue-600" />
                            </div>
                            <p className="text-gray-700 font-medium mb-1">No users found matching "{searchTerm}"</p>
                            <button
                              onClick={() => setSearchTerm("")}
                              className="mt-3 text-blue-600 hover:text-blue-700 font-medium transition-colors"
                            >
                              Clear search
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="p-4 rounded-full bg-blue-100 mb-4">
                              <Users size={40} className="text-blue-600" />
                            </div>
                            <p className="text-gray-700 font-medium mb-1">No users found</p>
                            <p className="text-sm text-gray-500 mt-1">Add a user using the form above</p>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
          </div>
        </motion.div>

        {/* Edit User Modal */}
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
                  onClick={() => {
                    setIsEditing(false);
                    setNewUser(initialUserState);
                    setSelectedUser(null);
                  }}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>
                <div className="px-4 py-3 mb-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent rounded-t-xl -mx-6 -mt-6">
                  <div className="flex items-center">
                    <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                      <UserCheck size={20} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Edit User</h2>
                      <p className="text-sm text-gray-500">Update user information and role</p>
                    </div>
                  </div>
                </div>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm border-l-4 border-red-500">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Full Name</label>
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      placeholder="e.g., John Doe"
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Email</label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="e.g., john@example.com"
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Mobile Number</label>
                    <input
                      type="tel"
                      value={newUser.mobile}
                      onChange={(e) => setNewUser({ ...newUser, mobile: e.target.value })}
                      placeholder="e.g., 123-456-7890"
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Address</label>
                    <input
                      type="text"
                      value={newUser.address}
                      onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                      placeholder="e.g., 123 Main St"
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 font-semibold">Role</label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                      className="w-full p-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 disabled:opacity-50 bg-white transition-colors"
                      required
                      disabled={loading}
                    >
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="mt-8 flex gap-4 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleUpdateUser}
                    disabled={loading}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center font-medium shadow-md hover:shadow-lg disabled:shadow-none"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin mr-2" size={18} />
                    ) : (
                      <Save size={18} className="mr-2" />
                    )}
                    Update User
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setNewUser(initialUserState);
                      setSelectedUser(null);
                    }}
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
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="p-2 rounded-lg bg-red-100">
                    <Trash2 size={24} className="text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Confirm Deletion</h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to delete this user? This action cannot be undone and will permanently remove the user from the system.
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
                    onClick={handleDeleteUser}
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

        {/* Block Confirmation Modal */}
        <AnimatePresence>
          {isBlockModalOpen && (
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
                <button
                  onClick={() => setIsBlockModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="p-2 rounded-lg bg-red-100">
                    <Lock size={24} className="text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Confirm Block</h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to block this user? They will lose access to the system and won't be able to log in.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setIsBlockModalOpen(false)}
                    disabled={loading}
                    className="bg-gray-500 text-white px-6 py-2.5 rounded-lg hover:bg-gray-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBlockUser}
                    disabled={loading}
                    className="bg-red-500 text-white px-6 py-2.5 rounded-lg hover:bg-red-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg flex items-center"
                  >
                    {loading && <Loader2 className="animate-spin mr-2" size={18} />}
                    Block
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unblock Confirmation Modal */}
        <AnimatePresence>
          {isUnblockModalOpen && (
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
                <button
                  onClick={() => setIsUnblockModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="p-2 rounded-lg bg-blue-100">
                    <Unlock size={24} className="text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Confirm Unblock</h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to unblock this user? They will regain access to the system and be able to log in again.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setIsUnblockModalOpen(false)}
                    disabled={loading}
                    className="bg-gray-500 text-white px-6 py-2.5 rounded-lg hover:bg-gray-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUnblockUser}
                    disabled={loading}
                    className="bg-blue-500 text-white px-6 py-2.5 rounded-lg hover:bg-blue-600 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg flex items-center"
                  >
                    {loading && <Loader2 className="animate-spin mr-2" size={18} />}
                    Unblock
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

export default AdminUserManagement;