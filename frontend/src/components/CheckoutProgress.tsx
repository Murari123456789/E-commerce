import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface CheckoutProgressProps {
  currentStep: number;
}

const CheckoutProgress: React.FC<CheckoutProgressProps> = ({ currentStep }) => {
  const steps = ["Shipping", "Payment", "Review", "Confirmation"];

  const stepVariants = {
    initial: { scale: 0.5, opacity: 0 },
    animate: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: i * 0.1,
      },
    }),
  };

  const lineVariants = {
    hidden: { scaleX: 0 },
    visible: {
      scaleX: 1,
      transition: {
        type: "tween",
        ease: "easeInOut",
        duration: 0.5,
      },
    },
  };

  const getProgressPercentage = () => {
    if (currentStep >= steps.length - 1) return 100;
    if (currentStep < 0) return 0;
    return (currentStep / (steps.length - 1)) * 100;
  };

  return (
    <div className="flex justify-between relative mt-16 md:mt-24 w-full max-w-4xl mx-auto">
      <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded-full"></div>
      
      <motion.div
        className="bg-blue-600 absolute top-5 left-0 h-1 rounded-full origin-left"
        initial="hidden"
        animate="visible"
        variants={lineVariants}
        style={{ width: `${getProgressPercentage()}%` }}
      />
      
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;

        return (
          <div key={step} className="flex flex-col items-center relative z-10 w-1/4">
            <motion.div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-colors duration-300 ${
                isCompleted
                  ? "border-white bg-blue-600 text-white"
                  : isActive
                  ? "border-blue-600 bg-white text-blue-600"
                  : "border-gray-200 bg-white text-gray-400"
              }`}
              custom={index}
              variants={stepVariants}
              initial="initial"
              animate="animate"
            >
              {isCompleted ? <Check size={20} /> : <span className="font-semibold">{index + 1}</span>}
            </motion.div>
            
            <motion.span
              className={`mt-4 text-sm md:text-base text-center font-medium transition-colors duration-300 ${
                isCompleted
                  ? "text-blue-600"
                  : isActive
                  ? "text-blue-600 font-semibold"
                  : "text-gray-400"
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.1 + 0.2 }}
            >
              {step}
            </motion.span>
          </div>
        );
      })}
    </div>
  );
};

export default CheckoutProgress;