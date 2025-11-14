const User = require("../models/userModel");
const Product = require("../models/productModel");
const Cart = require("../models/cartModel");
const Order = require("../models/orderModel");
const uniqid = require("uniqid");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMangodbid");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const sendEmail = require("./emailController");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

const generateRefreshToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "3d" });
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const createUser = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const findUser = await User.findOne({ email });
  if (findUser) {
    return res.status(400).json({ message: "User Already Exists" });
  }
  const newUser = await User.create(req.body);
  res.status(201).json(newUser);
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const findUser = await User.findOne({ email: email.toLowerCase() });
  if (!findUser) {
    return res.status(400).json({ message: "User not found. Please sign up" });
  }

  const isMatch = await findUser.isPasswordMatched(password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const refreshToken = generateRefreshToken(findUser._id, findUser.role);
  await User.findByIdAndUpdate(findUser._id, { refreshToken }, { new: true });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 72 * 60 * 60 * 1000,
  });

  res.json({
    _id: findUser._id,
    firstname: findUser.firstname,
    lastname: findUser.lastname,
    email: findUser.email,
    mobile: findUser.mobile,
    role: findUser.role,
    token: generateToken(findUser._id, findUser.role),
  });
});

const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const findAdmin = await User.findOne({ email, role: "admin" });
  if (!findAdmin) {
    return res.status(401).json({ message: "Admin not found" });
  }

  const isMatch = await findAdmin.isPasswordMatched(password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  const refreshToken = generateRefreshToken(findAdmin._id, "admin");
  await User.findByIdAndUpdate(findAdmin._id, { refreshToken }, { new: true });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 72 * 60 * 60 * 1000,
  });

  res.json({
    _id: findAdmin._id,
    firstname: findAdmin.firstname,
    lastname: findAdmin.lastname,
    email: findAdmin.email,
    role: "admin",
    token: generateToken(findAdmin._id, "admin"),
  });
});

const handleRefreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token in cookies" });
  }

  const user = await User.findOne({ refreshToken });
  if (!user) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  jwt.verify(refreshToken, process.env.JWT_SECRET, (err, decoded) => {
    if (err || user._id.toString() !== decoded.id) {
      return res.status(401).json({ message: "Refresh token verification failed" });
    }
    const accessToken = generateToken(user._id, user.role);
    res.json({ accessToken });
  });
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    return res.sendStatus(204);
  }

  const user = await User.findOne({ refreshToken });
  if (user) {
    await User.findByIdAndUpdate(user._id, { refreshToken: "" }, { new: true });
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  res.sendStatus(204);
});

const updatedUser = asyncHandler(async (req, res) => {
  const { _id, firstname, lastname, email, mobile, address } = req.body;

  if (!_id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      _id,
      { firstname, lastname, email, mobile, address },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User updated successfully", user: updatedUser });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Server error while updating user" });
  }
});

const saveAddress = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  validateMongoDbId(_id);
  const updatedUser = await User.findByIdAndUpdate(
    _id,
    { address: req?.body?.address },
    { new: true }
  );
  res.json(updatedUser);
});

const getallUser = asyncHandler(async (req, res) => {
  const getUsers = await User.find().populate("wishlist");
  res.json(getUsers);
});

const getaUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  const getaUser = await User.findById(id);
  res.json({ getaUser });
});

const deleteaUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  const deleteaUser = await User.findByIdAndDelete(id);
  res.json({ deleteaUser });
});

const blockUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  const blockusr = await User.findByIdAndUpdate(id, { isBlocked: true }, { new: true });
  res.json(blockusr);
});

const unblockUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  const unblock = await User.findByIdAndUpdate(id, { isBlocked: false }, { new: true });
  res.json({ message: "User Unblocked", unblock });
});

const updatePassword = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  const { currentPassword, newPassword } = req.body;
  validateMongoDbId(_id);

  const user = await User.findById(_id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const isMatch = await user.isPasswordMatched(currentPassword);
  if (!isMatch) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }

  if (newPassword) {
    user.password = newPassword;
    const updatedUser = await user.save();
    res.json({ message: "Password updated successfully", user: updatedUser });
  } else {
    res.json({ message: "No new password provided", user });
  }
});

const forgotPasswordToken = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find user by email (case-insensitive) - works for all users
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.status(200).json({ 
        success: true,
        message: "If an account exists with this email, an OTP has been sent to your registered email address." 
      });
    }

    // Generate OTP
    const otp = generateOTP();
    user.passwordResetToken = otp;
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Prepare email content
    const resetMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Password Reset OTP</h2>
        <p>Hello ${user.firstname},</p>
        <p>You have requested to reset your password for your Core Store account.</p>
        <p>Use the following OTP to reset your password. It is valid for 10 minutes:</p>
        <div style="background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <h3 style="font-size: 32px; color: #2563eb; font-weight: bold; letter-spacing: 4px; margin: 0;">${otp}</h3>
        </div>
        <p style="color: #6b7280; font-size: 14px;">If you did not request this password reset, please ignore this email. Your password will remain unchanged.</p>
        <p style="margin-top: 30px;">Regards,<br><strong>Core Store Team</strong></p>
      </div>
    `;
    
    // Send email to the registered email address (not the entered one)
    const emailData = {
      to: user.email, // Use registered email from database
      subject: "Password Reset OTP - Core Store",
      text: `Hello ${user.firstname},\n\nYour password reset OTP is: ${otp}\n\nThis OTP is valid for 10 minutes.\n\nIf you did not request this, please ignore this email.\n\nRegards,\nCore Store Team`,
      html: resetMessage,
    };

    // Send email
    try {
      await sendEmail(emailData);
      res.json({ 
        success: true,
        message: "If an account exists with this email, an OTP has been sent to your registered email address." 
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      
      // Return a more helpful error message
      if (emailError.message && emailError.message.includes("Gmail authentication")) {
        res.status(500).json({ 
          message: "Email service is not configured. Please contact administrator." 
        });
      } else {
        res.status(500).json({ 
          message: "Failed to send OTP email. Please try again later or contact support." 
        });
      }
    }
  } catch (error) {
    console.error("Error in forgotPasswordToken:", error);
    res.status(500).json({ 
      message: error.message || "Failed to process request. Please try again later." 
    });
  }
});

const resetPassword = asyncHandler(async (req, res) => {
  try {
    const { otp, newPassword } = req.body;
    
    if (!otp || !newPassword) {
      return res.status(400).json({ message: "OTP and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Find user by OTP and check if it's not expired
    const user = await User.findOne({
      passwordResetToken: otp,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new OTP." });
    }

    // Update password (will be hashed by pre-save hook)
    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = Date.now();
    await user.save();

    res.json({ 
      success: true,
      message: "Password reset successfully. You can now login with your new password." 
    });
  } catch (error) {
    console.error("Error in resetPassword:", error);
    res.status(500).json({ 
      message: error.message || "Failed to reset password. Please try again." 
    });
  }
});

const userCart = asyncHandler(async (req, res) => {
  try {
    const { _id } = req.user;
    validateMongoDbId(_id);

    // For PUT requests (update quantity)
    if (req.method === 'PUT') {
      const { productId } = req.params;
      const { quantity } = req.body;
      
      validateMongoDbId(productId);
      
      if (!quantity || quantity < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      if (product.quantity < quantity) {
        return res.status(400).json({ message: "Not enough stock available" });
      }

      // Find cart or create if it doesn't exist
      let cart = await Cart.findOne({ orderby: _id });
      if (!cart) {
        cart = await Cart.create({
          products: [],
          cartTotal: 0,
          orderby: _id,
        });
      }

      // Find product in cart
      const itemIndex = cart.products.findIndex(
        item => item.product.toString() === productId
      );

      if (itemIndex === -1) {
        return res.status(404).json({ message: "Product not found in cart" });
      }

      // Update product quantity
      cart.products[itemIndex].count = quantity;

      // Calculate cart total
      cart.cartTotal = cart.products.reduce(
        (total, item) => total + (item.price * item.count),
        0
      );

      // Save cart
      await cart.save();

      // Return updated cart
      const updatedCart = await Cart.findById(cart._id).populate("products.product");
      
      return res.json({
        message: "Cart updated successfully",
        products: updatedCart.products,
        cartTotal: updatedCart.cartTotal,
        totalAfterDiscount: updatedCart.totalAfterDiscount
      });
    }

    // For POST requests (add to cart)
    const { productId, quantity = 1 } = req.body;
    
    validateMongoDbId(productId);
    
    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check stock
    if (product.quantity < quantity) {
      return res.status(400).json({ message: "Not enough stock available" });
    }

    // Find cart or create if it doesn't exist
    let cart = await Cart.findOne({ orderby: _id });
    if (!cart) {
      cart = await Cart.create({
        products: [],
        cartTotal: 0,
        orderby: _id,
      });
    }

    // Check if product already exists in cart
    const existingProductIndex = cart.products.findIndex(
      item => item.product.toString() === productId
    );

    if (existingProductIndex > -1) {
      // Update existing product quantity
      cart.products[existingProductIndex].count = quantity;
    } else {
      // Add new product to cart
      cart.products.push({
        product: productId,
        count: quantity,
        price: product.price,
      });
    }

    // Calculate cart total
    cart.cartTotal = cart.products.reduce(
      (total, item) => total + (item.price * item.count),
      0
    );

    // Save cart
    await cart.save();

    // Return updated cart
    const updatedCart = await Cart.findById(cart._id).populate("products.product");
    
    return res.json({
      message: "Product added to cart successfully",
      products: updatedCart.products,
      cartTotal: updatedCart.cartTotal,
      totalAfterDiscount: updatedCart.totalAfterDiscount
    });
  } catch (error) {
    console.error('Cart operation error:', error);
    res.status(500).json({ message: "Failed to process cart operation", error: error.message });
  }
});

const removeFromCart = asyncHandler(async (req, res) => {
  try {
    const { _id } = req.user;
    const { productId } = req.params;

    validateMongoDbId(_id);
    validateMongoDbId(productId);

    // Find cart
    let cart = await Cart.findOne({ orderby: _id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Find product in cart
    const productIndex = cart.products.findIndex(
      item => item.product.toString() === productId
    );

    if (productIndex === -1) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    // Remove product
    cart.products.splice(productIndex, 1);

    // Calculate cart total
    cart.cartTotal = cart.products.reduce(
      (total, item) => total + (item.price * item.count),
      0
    );

    // Save cart
    await cart.save();

    // Return updated cart
    const updatedCart = await Cart.findById(cart._id).populate("products.product");
    
    return res.json({
      message: "Product removed from cart successfully",
      products: updatedCart.products,
      cartTotal: updatedCart.cartTotal,
      totalAfterDiscount: updatedCart.totalAfterDiscount
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: "Failed to remove product from cart", error: error.message });
  }
});

const emptyCart = asyncHandler(async (req, res) => {
  try {
    const { _id } = req.user;
    validateMongoDbId(_id);

    // Find cart
    let cart = await Cart.findOne({ orderby: _id });
    if (!cart) {
      return res.status(200).json({
        message: "Cart is already empty",
        products: [],
        cartTotal: 0,
        totalAfterDiscount: 0
      });
    }

    // Empty cart
    cart.products = [];
    cart.cartTotal = 0;
    cart.totalAfterDiscount = 0;

    // Save cart
    await cart.save();

    res.json({
      message: "Cart emptied successfully",
      products: [],
      cartTotal: 0,
      totalAfterDiscount: 0
    });
  } catch (error) {
    console.error('Empty cart error:', error);
    res.status(500).json({ message: "Failed to empty cart", error: error.message });
  }
});

const getUserCarts = asyncHandler(async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const userId = req.user._id;
    validateMongoDbId(userId);

    const cart = await Cart.findOne({ orderby: userId }).populate(
      "products.product"
    );

    if (!cart || !cart.products.length) {
      return res.json({
        products: [],
        cartTotal: 0,
        totalAfterDiscount: 0,
        message: "Cart is empty",
      });
    }

    const products = cart.products.map((item) => ({
      _id: item._id,
      product: item.product,
      count: item.count,
      price: item.price,
    }));

    res.json({
      products,
      cartTotal: cart.cartTotal,
      totalAfterDiscount: cart.totalAfterDiscount || cart.cartTotal,
    });
  } catch (error) {
    console.error("GetUserCart Error:", error);
    res.status(500).json({
      message: "Failed to fetch cart",
      error: error.message,
    });
  }
});

const getUserOrders = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  validateMongoDbId(_id);

  try {
    const orders = await Order.find({ orderby: _id })
      .populate("products.product")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
});

const createOrder = asyncHandler(async (req, res) => {
  const {
    COD,
    shippingInfo,
    paymentMethod,
  } = req.body;
  const { _id } = req.user;
  validateMongoDbId(_id);

  if (!COD) {
    return res.status(400).json({ message: "Only Cash on Delivery is supported" });
  }

  // Validate shipping info
  if (
    !shippingInfo ||
    !shippingInfo.name ||
    !shippingInfo.email ||
    !shippingInfo.address ||
    !shippingInfo.city ||
    !shippingInfo.phone
  ) {
    return res.status(400).json({ message: "Complete shipping information is required" });
  }

  const user = await User.findById(_id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  let userCart = await Cart.findOne({ orderby: user._id }).populate(
    "products.product"
  );
  if (!userCart || !userCart.products.length) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  // Check stock
  for (const item of userCart.products) {
    if (item.product.quantity < item.count) {
      return res.status(400).json({ message: `Insufficient stock for ${item.product.title}` });
    }
  }

  let finalAmount = userCart.cartTotal;
  const deliveryCharge = 150;

  // Add delivery charge
  finalAmount = parseFloat(finalAmount) + deliveryCharge;

  let newOrder;
  if (COD) {
    const paymentIntent = {
      id: uniqid(),
      method: "COD",
      amount: finalAmount,
      status: "Cash on Delivery",
      created: Date.now(),
      currency: "NPR",
    };

    newOrder = await new Order({
      products: userCart.products,
      paymentIntent,
      orderStatus: "Processing",
      orderby: user._id,
      totalAfterDiscount: finalAmount - deliveryCharge, // Store the amount before delivery charge
      totalWithDelivery: finalAmount,
      shippingInfo,
      deliveryCharge
    }).save();

    // Update stock for COD orders
    const updates = userCart.products.map((item) => ({
      updateOne: {
        filter: { _id: item.product._id },
        update: { $inc: { quantity: -item.count, sold: +item.count } },
      },
    }));
    await Product.bulkWrite(updates);

    await Cart.findOneAndDelete({ orderby: user._id });

    res.json({
      message: "Order placed successfully",
      order: newOrder,
      success: true
    });
  }
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("orderby", "email firstname lastname")
    .populate("products.product", "title price images")
    .sort({ createdAt: -1 }); // Sort by newest first
  res.json(orders);
});

const updateOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  const { orderStatus } = req.body;
  const order = await Order.findByIdAndUpdate(
    id,
    { orderStatus },
    { new: true, runValidators: true }
  );
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  res.json(order);
});

const deleteOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  const order = await Order.findByIdAndDelete(id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  res.json({ message: "Order deleted successfully" });
});

const getWishlist = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  validateMongoDbId(_id);

  try {
    const user = await User.findById(_id).populate("wishlist");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      wishlist: user.wishlist || [],
      message: "Wishlist retrieved successfully",
    });
  } catch (error) {
    console.error("GetWishlist Error:", error);
    res.status(500).json({
      message: "Server error fetching wishlist",
      error: error.message,
    });
  }
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const { _id } = req.user;
  validateMongoDbId(_id);
  try {
    const user = await User.findById(_id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!user.wishlist.includes(productId)) {
      user.wishlist.push(productId);
      await user.save();
    }
    await user.populate("wishlist");
    res.json({ wishlist: user.wishlist, message: "Added to wishlist" });
  } catch (error) {
    res.status(500).json({
      message: "Server error adding to wishlist",
      error: error.message,
    });
  }
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { _id } = req.user;
  validateMongoDbId(_id);
  validateMongoDbId(productId);
  try {
    const user = await User.findById(_id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    await user.save();
    await user.populate("wishlist");
    res.json({ wishlist: user.wishlist, message: "Removed from wishlist" });
  } catch (error) {
    res.status(500).json({
      message: "Server error removing from wishlist",
      error: error.message,
    });
  }
});

module.exports = {
  createUser,
  loginUser,
  getallUser,
  getaUser,
  deleteaUser,
  updatedUser,
  blockUser,
  unblockUser,
  handleRefreshToken,
  logout,
  updatePassword,
  forgotPasswordToken,
  resetPassword,
  loginAdmin,
  getWishlist,
  saveAddress,
  userCart,
  getUserCarts,
  emptyCart,
  removeFromCart,
  createOrder,
  getAllOrders,
  updateOrder,
  deleteOrder,
  addToWishlist,
  removeFromWishlist,
  getUserOrders,
};