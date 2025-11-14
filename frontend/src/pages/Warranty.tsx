import React from "react";
import { motion } from "framer-motion";
import { Shield, Check, AlertCircle } from "lucide-react";

const warrantyFeatures = [
  "Extended coverage for up to 3 years",
  "Accidental damage protection",
  "Free repairs or replacements",
  "24/7 customer support",
  "Transferable warranty",
  "No deductibles or hidden fees",
];

const Warranty: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen pt-40 lg:pt-32">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-16">
        <motion.h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold mb-12 md:mb-16 text-center text-gray-900 tracking-tight"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          Extended Warranty
        </motion.h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <motion.div
            className="bg-white rounded-xl shadow-lg p-6 md:p-8 border border-gray-200"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-2xl font-bold mb-6 flex items-center text-gray-900">
              <div className="p-2 rounded-lg bg-blue-100 mr-3">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              Warranty Features
            </h2>
            <ul className="space-y-4">
              {warrantyFeatures.map((feature, index) => (
                <motion.li
                  key={index}
                  className="flex items-center text-gray-700 p-3 bg-gray-50 rounded-lg"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className="p-1 rounded-full bg-blue-100 mr-3">
                    <Check className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium">{feature}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
          <motion.div
            className="bg-white rounded-xl shadow-lg p-6 md:p-8 border border-gray-200"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Why Choose Our Warranty?</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Our extended warranty program provides peace of mind and protection
              for your valuable purchases. With comprehensive coverage and
              exceptional customer service, you can enjoy your products
              worry-free.
            </p>
            <h3 className="text-xl font-bold mb-4 text-gray-900">How It Works</h3>
            <ol className="list-decimal list-inside space-y-3 text-gray-600 pl-2">
              <li className="pl-2">Purchase the extended warranty with your product</li>
              <li className="pl-2">Register your warranty online or in-store</li>
              <li className="pl-2">If an issue arises, contact our support team</li>
              <li className="pl-2">We'll repair or replace your product at no additional cost</li>
            </ol>
            <div className="mt-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-700 font-medium">
                    Remember to activate your warranty within 30 days of purchase
                    for immediate coverage!
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Warranty;

