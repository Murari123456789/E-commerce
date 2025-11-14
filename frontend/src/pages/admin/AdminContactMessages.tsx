import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  MessageSquare,
  Loader2,
  X,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
// FIX: The component path was missing. Assuming AdminSidebar is in a components folder.
// Since the path was 'components/AdminNav', I am assuming a typical structure where 
// AdminContactMessages is likely inside 'pages/Admin/AdminContactMessages.jsx'.
// I am keeping the original import path but ensuring AdminSidebar is the export name
// which matches the new file I'm creating.
import AdminSidebar from "../../components/AdminNav";

// Color constants
const PRIMARY_COLOR = "text-blue-600";
const PRIMARY_BG = "bg-blue-600";

interface Contact {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: "unread" | "read" | "replied";
  repliedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const AdminContactMessages: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [contactToDelete, setContactToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const API_URL = "http://localhost:5001/api/contact";

  const getAuthConfig = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchContacts = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(API_URL, getAuthConfig());
      setContacts(response.data.contacts || []);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to fetch contact messages";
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
      fetchContacts();
    }
  }, [navigate, location.pathname]);

  const handleViewContact = async (contact: Contact): Promise<void> => {
    setSelectedContact(contact);
    setIsViewModalOpen(true);

    // Mark as read if unread
    if (contact.status === "unread") {
      try {
        await axios.put(
          `${API_URL}/${contact._id}/status`,
          { status: "read" },
          getAuthConfig()
        );
        // Optimistically update status in UI
        setContacts(
          contacts.map((c) =>
            c._id === contact._id ? { ...c, status: "read" as const } : c
          )
        );
      } catch (err: any) {
        console.error("Failed to update status:", err);
      }
    }
  };

  const handleUpdateStatus = async (contactId: string, status: "read" | "replied"): Promise<void> => {
    try {
      await axios.put(
        `${API_URL}/${contactId}/status`,
        { status },
        getAuthConfig()
      );
      setContacts(
        contacts.map((c) =>
          c._id === contactId ? { ...c, status, repliedAt: status === "replied" ? new Date().toISOString() : c.repliedAt } : c
        )
      );
      if (selectedContact && selectedContact._id === contactId) {
        setSelectedContact({
          ...selectedContact,
          status,
          repliedAt: status === "replied" ? new Date().toISOString() : selectedContact.repliedAt,
        });
      }
      toast.success(`Message marked as ${status}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleDeleteContact = async (): Promise<void> => {
    if (!contactToDelete) return;

    try {
      await axios.delete(`${API_URL}/${contactToDelete}`, getAuthConfig());
      setContacts(contacts.filter((c) => c._id !== contactToDelete));
      setIsDeleteModalOpen(false);
      setContactToDelete(null);
      if (selectedContact && selectedContact._id === contactToDelete) {
        setIsViewModalOpen(false);
        setSelectedContact(null);
      }
      toast.success("Contact message deleted successfully");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete message");
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      unread: { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-200", icon: Clock, label: "Unread" },
      read: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200", icon: Eye, label: "Read" },
      replied: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200", icon: CheckCircle, label: "Replied" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.read;
    const Icon = config.icon;

    return (
      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${config.bg} ${config.text} ${config.border}`}>
        <Icon size={14} />
        {config.label}
      </span>
    );
  };

  const unreadCount = contacts.filter((c) => c.status === "unread").length;

  if (loading && !contacts.length) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-4 md:p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading contact messages...</p>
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Contact Messages</h1>
              <p className="text-gray-600">
                View and manage customer inquiries and messages.
              </p>
            </div>
            {unreadCount > 0 && (
              <div className="mt-4 sm:mt-0 px-4 py-2.5 bg-blue-100 text-blue-700 rounded-lg flex items-center gap-2 border border-blue-200 shadow-sm">
                <Mail size={20} />
                <span className="font-semibold">{unreadCount} unread</span>
              </div>
            )}
          </div>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border-l-4 border-red-500 shadow-sm"
          >
            {error}
          </motion.div>
        )}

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
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Messages Inbox</h2>
                  <p className="text-sm text-gray-500">Manage all customer inquiries</p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold rounded-lg border border-blue-200">
                {contacts.length} {contacts.length === 1 ? "message" : "messages"}
              </span>
            </div>
          </div>

          {contacts.length === 0 ? (
            <div className="text-center py-16">
              <div className="flex flex-col items-center gap-3">
                <div className="p-4 rounded-full bg-blue-100">
                  <Mail size={40} className="text-blue-600" />
                </div>
                <p className="text-gray-700 font-medium">No contact messages yet.</p>
                <p className="text-sm text-gray-500">Everything is up-to-date!</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              <AnimatePresence>
                {contacts.map((contact, index) => (
                  <motion.div
                    key={contact._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`p-5 hover:bg-blue-50 transition-all cursor-pointer ${
                      contact.status === "unread" ? "bg-yellow-50/50 hover:bg-yellow-100" : ""
                    }`}
                    onClick={() => handleViewContact(contact)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-gray-900">{contact.name}</h3>
                          {getStatusBadge(contact.status)}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{contact.email}</p>
                        <p className="text-sm text-gray-700 line-clamp-2 mb-3">{contact.message}</p>
                        <p className="text-xs text-gray-500">
                          Received: {new Date(contact.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewContact(contact);
                          }}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-all"
                          title="View Message"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setContactToDelete(contact._id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-all"
                          title="Delete Message"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* View Message Modal */}
        <AnimatePresence>
          {isViewModalOpen && selectedContact && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsViewModalOpen(false)}
            >
              <motion.div
                className="bg-white rounded-xl shadow-xl p-6 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto border border-gray-200"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>

                <div className="mb-6">
                  <div className="px-4 py-3 mb-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-transparent rounded-t-xl -mx-6 -mt-6">
                    <div className="flex items-center">
                      <div className="p-2 rounded-lg bg-blue-600 text-white mr-3">
                        <Mail size={20} />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Inquiry Details</h2>
                        <p className="text-sm text-gray-500">View and manage message details</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <label className="block text-gray-700 mb-2 font-semibold text-sm">Name</label>
                      <p className="text-gray-900 font-semibold text-base">{selectedContact.name}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <label className="block text-gray-700 mb-2 font-semibold text-sm">Email</label>
                      <a
                        href={`mailto:${selectedContact.email}`}
                        className="text-blue-600 hover:text-blue-700 font-medium underline transition-colors"
                      >
                        {selectedContact.email}
                      </a>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <label className="block text-gray-700 mb-2 font-semibold text-sm">Message</label>
                      <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{selectedContact.message}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <label className="block text-gray-700 mb-2 font-semibold text-sm">Received</label>
                            <p className="text-gray-600 text-sm">
                                {new Date(selectedContact.createdAt).toLocaleString()}
                            </p>
                        </div>
                        {selectedContact.repliedAt && (
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <label className="block text-gray-700 mb-2 font-semibold text-sm">Replied At</label>
                                <p className="text-gray-600 text-sm">
                                    {new Date(selectedContact.repliedAt).toLocaleString()}
                                </p>
                            </div>
                        )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-6 border-t border-gray-200 mt-6">
                  {selectedContact.status === "unread" && (
                    <button
                      onClick={() => handleUpdateStatus(selectedContact._id, "read")}
                      className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 font-medium shadow-md hover:shadow-lg"
                    >
                      <Eye size={18} />
                      Mark as Read
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setContactToDelete(selectedContact._id);
                      setIsViewModalOpen(false);
                      setIsDeleteModalOpen(true);
                    }}
                    className="bg-red-500 text-white px-6 py-2.5 rounded-lg hover:bg-red-600 transition-all duration-200 flex items-center gap-2 font-medium shadow-md hover:shadow-lg"
                  >
                    <Trash2 size={18} />
                    Delete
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
              className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-200"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="p-2 rounded-lg bg-red-100">
                    <Trash2 size={24} className="text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Confirm Deletion</h2>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to delete this contact message? This action cannot be undone and will permanently remove the message from the system.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setIsDeleteModalOpen(false);
                      setContactToDelete(null);
                    }}
                    className="bg-gray-500 text-white px-6 py-2.5 rounded-lg hover:bg-gray-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteContact}
                    className="bg-red-500 text-white px-6 py-2.5 rounded-lg hover:bg-red-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg flex items-center"
                  >
                    {loading && <Loader2 className="animate-spin mr-2" size={18} />}
                    Yes, Delete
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

export default AdminContactMessages;