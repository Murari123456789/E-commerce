import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MessageSquare, Loader2, CheckCircle } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Contact: React.FC = () => {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [fetchingUser, setFetchingUser] = useState<boolean>(true);
  const navigate = useNavigate();

  const API_URL = "http://localhost:5001/api/contact";

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");

        if (!token || !userId) {
          navigate("/sign-in");
          return;
        }

        const response = await axios.get<{ getaUser: { firstname: string; lastname: string; email: string } }>(
          `http://localhost:5001/api/user/get-user/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const userData = response.data.getaUser;
        setName(`${userData.firstname} ${userData.lastname}`);
        setEmail(userData.email);
      } catch (err: any) {
        if (err.response?.status === 401) {
          localStorage.clear();
          navigate("/sign-in");
        } else {
          toast.error("Failed to fetch user data");
        }
      } finally {
        setFetchingUser(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const response = await axios.post(
        API_URL,
        {
          name,
          email,
          message,
        },
        config
      );

      if (response.data) {
        toast.success("Message sent successfully! We'll get back to you soon.");
        setSubmitted(true);
        setMessage("");
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingUser) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-8 md:py-12">
        <motion.h1
          className="text-4xl sm:text-5xl font-bold mb-8 md:mb-12 text-center text-gray-900"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          Contact Us
        </motion.h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <motion.div
            className="bg-white rounded-xl shadow-lg p-6 md:p-8 border border-gray-200"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Get in Touch</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                id="name"
                className="w-full px-4 py-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-all duration-200 text-base"
                value={name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                required
                readOnly
              />
            </div>
            <div className="mb-5">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                className="w-full px-4 py-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-all duration-200 text-base"
                value={email}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                required
                readOnly
              />
            </div>
            <div className="mb-6">
              <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                Message
              </label>
              <textarea
                id="message"
                rows={4}
                className="w-full px-4 py-3.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200 resize-none text-base"
                value={message}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)}
                required
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={loading || submitted}
              className="w-full bg-blue-600 text-white px-6 py-3.5 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold shadow-md hover:shadow-lg disabled:shadow-none"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Sending...
                </>
              ) : submitted ? (
                <>
                  <CheckCircle size={20} />
                  Message Sent!
                </>
              ) : (
                "Send Message"
              )}
            </button>
          </form>
        </motion.div>
        <motion.div
          className="bg-white rounded-xl shadow-lg p-6 md:p-8 border border-gray-200"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Contact Information</h2>
          <div className="space-y-5">
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 rounded-lg bg-blue-100 mr-3">
                <Mail className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-gray-700">corestore2025@gmail.com</span>
            </div>
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 rounded-lg bg-blue-100 mr-3">
                <Phone className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-gray-700">(+977) 9742858522</span>
            </div>
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 rounded-lg bg-blue-100 mr-3">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-gray-700">Live chat available 24/7</span>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-xl font-bold mb-4 text-gray-900">Business Hours</h3>
            <div className="space-y-2 text-gray-600">
              <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
              <p>Saturday: 10:00 AM - 4:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

