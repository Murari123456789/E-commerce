import React, { useState, FormEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CheckoutProgress from "../components/CheckoutProgress";
import { useCart } from "../Context/cartContext";
import axios from "axios";
import { toast } from "react-toastify";

interface FormData {
  name: string;
  email: string;
  address: string;
  city: string;
  phone: string;
}

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { cartTotal, totalAfterDiscount, emptyCart } = useCart();
  const [step, setStep] = useState<number>(0);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    address: "",
    city: "",
    phone: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [processingPayment, setProcessingPayment] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 2) {
      setStep(step + 1);
    } else {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("Please log in to place an order");
        }

        const requiredFields: (keyof FormData)[] = ['name', 'email', 'address', 'city', 'phone'];
        const missingFields = requiredFields.filter(field => !formData[field]);
        if (missingFields.length > 0) {
          throw new Error(`Please fill in all required fields: ${missingFields.join(', ')}`);
        }

        setProcessingPayment(true);
        const response = await axios.post<{ order: { _id: string } }>(
          "http://localhost:5001/api/user/cart/cash-order",
          {
            COD: true,
            shippingInfo: formData,
            paymentMethod: "cash on delivery"
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data && response.data.order && response.data.order._id) {
          await emptyCart();
          toast.success("Order placed successfully!");
          navigate("/");
        } else {
          throw new Error("Invalid order response from server");
        }
      } catch (error: any) {
        console.error("Error creating order:", error);
        const errorMessage = error.response?.data?.message || error.message || "Failed to place order";
        toast.error(errorMessage);
      } finally {
        setProcessingPayment(false);
      }
    }
  };


  const pageVariants = {
    initial: { opacity: 0, x: "-100%" },
    in: { opacity: 1, x: 0 },
    out: { opacity: 0, x: "100%" },
  };

  const pageTransition = {
    type: "tween" as const,
    ease: "anticipate",
    duration: 0.5,
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <motion.div
            key="shipping"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Shipping Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  minLength={3}
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200 text-base"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  required
                  pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200 text-base"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
                  Delivery Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your complete delivery address"
                  required
                  minLength={5}
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200 text-base"
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-sm font-semibold text-gray-700 mb-2">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter your city"
                  required
                  minLength={2}
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200 text-base"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                  pattern="[0-9]{10}"
                  title="Please enter a valid 10-digit phone number"
                  className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200 text-base"
                />
                <p className="text-xs text-gray-500 mt-2">Format: 10-digit number without spaces or dashes</p>
              </div>
            </div>
          </motion.div>
        );
      case 1:
        return (
          <motion.div
            key="payment"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Payment Method</h2>
            <div className="space-y-4">
              <div className="flex items-center p-5 border-2 border-blue-500 rounded-lg bg-blue-50">
                <div className="p-2 rounded-lg bg-blue-100 mr-3">
                  <CreditCard className="text-blue-600" size={20} />
                </div>
                <span className="font-semibold text-gray-900">Cash on Delivery</span>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Pay with cash when your order is delivered to your doorstep.
              </p>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div
            key="review"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Review Your Order</h2>
            <div className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
              <h3 className="font-bold mb-3 text-gray-900">Shipping Information</h3>
              <div className="space-y-1 text-gray-700">
                <p>{formData.name}</p>
                <p>{formData.email}</p>
                <p>{formData.address}</p>
                <p>{formData.city}</p>
                <p>{formData.phone}</p>
              </div>
            </div>
            <div className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
              <h3 className="font-bold mb-3 text-gray-900">Payment Method</h3>
              <p className="text-gray-700 font-medium">
                Cash on Delivery
              </p>
            </div>
            <div className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
              <h3 className="font-bold mb-4 text-gray-900">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-700">Subtotal:</span>
                  <span className="font-semibold text-gray-900">Rs {cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Delivery Charge:</span>
                  <span className="font-semibold text-gray-900">Rs 150</span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t border-gray-300">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-blue-600">
                    Rs {((totalAfterDiscount || cartTotal) + 150).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-24 sm:pt-28 md:pt-32 lg:pt-36">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-8">
        <h1 className="text-4xl sm:text-5xl font-bold mb-6 text-gray-900">Checkout</h1>
        <div className="mb-8">
          <CheckoutProgress currentStep={step} />
        </div>
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl border-l-4 border-red-500 shadow-sm mb-6 max-w-3xl mx-auto">
            {error}
          </div>
        )}
        <motion.form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-lg p-6 md:p-8 max-w-3xl mx-auto border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
        <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
        <div className="mt-8 flex justify-between pt-6 border-t border-gray-200">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
              disabled={processingPayment}
            >
              Back
            </button>
          )}
          <motion.button
            type="submit"
            className="bg-blue-600 text-white px-8 py-3.5 rounded-lg flex items-center hover:bg-blue-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg ml-auto disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!localStorage.getItem("token") || processingPayment}
          >
            {processingPayment ? (
              "Processing..."
            ) : (
              <>
                {step < 2 ? "Continue" : "Place Order"}
                <Lock className="ml-2" size={18} />
              </>
            )}
          </motion.button>
        </div>
      </motion.form>
      </div>
    </div>
  );
};

export default Checkout;

