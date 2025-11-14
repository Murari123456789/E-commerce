const express = require("express");
const {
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
  createOrder,
  updateOrder,
  deleteOrder,
  getAllOrders,
  removeFromCart,
  addToWishlist,
  removeFromWishlist,
  getUserOrders,
} = require("../controller/userController");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// Auth Routes
router.post("/register", createUser);
router.post("/login", loginUser);
router.post("/admin-login", loginAdmin);
router.get("/refresh", handleRefreshToken);
router.get("/logout", logout);

// Password Management Routes
router.post("/forgot-password-token", forgotPasswordToken);
router.put("/reset-password", resetPassword);
router.put("/password", authMiddleware, updatePassword);

// User Management Routes
router.get("/all-users", authMiddleware, isAdmin, getallUser);
router.get("/get-user/:id", authMiddleware, getaUser);
router.put("/edit-user", authMiddleware, updatedUser);
router.delete("/delete-user/:id", authMiddleware, isAdmin, deleteaUser);
router.put("/save-address", authMiddleware, saveAddress);
router.put("/block-user/:id", authMiddleware, isAdmin, blockUser);
router.put("/unblock-user/:id", authMiddleware, isAdmin, unblockUser);

// Cart Routes
router.post("/cart", authMiddleware, userCart);
router.get("/user-cart", authMiddleware, getUserCarts);
router.delete("/cart/empty", authMiddleware, emptyCart);
router.post("/cart/cash-order", authMiddleware, createOrder);
router.put("/cart/:productId", authMiddleware, userCart);
router.delete("/cart/:productId", authMiddleware, removeFromCart);

// Order Routes
router.get("/orders", authMiddleware, isAdmin, getAllOrders);
router.get("/get-orders", authMiddleware, getUserOrders);
router.put("/order/:id", authMiddleware, isAdmin, updateOrder);
router.delete("/order/:id", authMiddleware, isAdmin, deleteOrder);



// Wishlist Routes
router.get("/wishlist", authMiddleware, getWishlist);
router.put("/wishlist", authMiddleware, addToWishlist);
router.delete("/wishlist/:productId", authMiddleware, removeFromWishlist);


module.exports = router;