const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        count: Number,
        price: Number,
      },
    ],
    paymentIntent: {
      id: String,
      method: String,
      amount: Number,
      status: {
        type: String,
        default: "Pending",
        enum: ["Pending", "Completed", "Failed", "Cash on Delivery"],
      },
      created: Number,
      currency: String,
      transactionCode: String, // For transaction code (if needed)
    },
    orderStatus: {
      type: String,
      default: "Processing",
      enum: [
        "Processing",
        "Completed",
        "Cancelled",
      ],
    },
    orderby: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    totalAfterDiscount: {
      type: Number,
      default: null,
    },
    shippingInfo: {
      name: { type: String },
      email: { type: String },
      address: { type: String },
      city: { type: String },
      phone: { type: String },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", orderSchema);