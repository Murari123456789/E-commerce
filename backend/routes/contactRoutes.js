const express = require("express");
const {
  createContact,
  getAllContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
} = require("../controller/contactController");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// Contact submission route - requires authentication
router.post("/", authMiddleware, createContact);

// Admin routes - require authentication and admin role
router.get("/", authMiddleware, isAdmin, getAllContacts);
router.get("/:id", authMiddleware, isAdmin, getContactById);
router.put("/:id/status", authMiddleware, isAdmin, updateContactStatus);
router.delete("/:id", authMiddleware, isAdmin, deleteContact);

module.exports = router;

