const Contact = require("../models/contactModel");
const asyncHandler = require("express-async-handler");

// Create a new contact message (requires authentication)
const createContact = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  // If user is authenticated, use their info and store userId
  const userId = req.user ? req.user._id : null;
  const finalName = req.user ? `${req.user.firstname} ${req.user.lastname}` : name;
  const finalEmail = req.user ? req.user.email : email;

  try {
    const contact = await Contact.create({
      name: finalName,
      email: finalEmail,
      message,
      userId: userId,
      status: "unread",
    });

    res.status(201).json({
      message: "Contact message submitted successfully",
      contact,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to submit contact message",
      error: error.message,
    });
  }
});

// Get all contact messages (admin only)
const getAllContacts = asyncHandler(async (req, res) => {
  try {
    const contacts = await Contact.find()
      .populate("userId", "firstname lastname email mobile")
      .sort({ createdAt: -1 });
    res.json({
      message: "Contact messages retrieved successfully",
      contacts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve contact messages",
      error: error.message,
    });
  }
});

// Get a single contact message by ID (admin only)
const getContactById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const contact = await Contact.findById(id).populate("userId", "firstname lastname email mobile");
    if (!contact) {
      return res.status(404).json({
        message: "Contact message not found",
      });
    }
    res.json({
      message: "Contact message retrieved successfully",
      contact,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve contact message",
      error: error.message,
    });
  }
});

// Update contact message status (admin only)
const updateContactStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !["unread", "read", "replied"].includes(status)) {
    return res.status(400).json({
      message: "Valid status is required (unread, read, or replied)",
    });
  }

  try {
    const updateData = { status };
    if (status === "replied") {
      updateData.repliedAt = new Date();
    }

    const contact = await Contact.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({
        message: "Contact message not found",
      });
    }

    res.json({
      message: "Contact message status updated successfully",
      contact,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update contact message status",
      error: error.message,
    });
  }
});

// Delete a contact message (admin only)
const deleteContact = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const contact = await Contact.findByIdAndDelete(id);
    if (!contact) {
      return res.status(404).json({
        message: "Contact message not found",
      });
    }
    res.json({
      message: "Contact message deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete contact message",
      error: error.message,
    });
  }
});

module.exports = {
  createContact,
  getAllContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
};

