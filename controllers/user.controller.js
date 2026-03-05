// controllers/user.controller.js

const joi = require("joi");
const userService = require("../services/user.service");
const bcrypt = require("bcryptjs");
const { generateToken } = require("../middleware/auth.middleware");

// compare password for login
const comparePassword = async (password, hashedPassword) => {
  return (await bcrypt.compare(password, hashedPassword)) ? true : false;
};

let createUser = async (req, res) => {
  try {
    // Joi Validation
    const schema = joi.object({
      name: joi.string().required(),
      email: joi.string().email().required(),
      password: joi.string().min(6).required(),
      phone: joi.string().allow("", null),
    });

    const { error } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({
        error: true,
        message: error.details[0].message,
      });
    }
    const createdBy = req.user;

    // Check existing user
    const existingUser = await userService.getUserByOne({
      email: req.body.email,
    });

    if (existingUser?.success && existingUser?.data) {
      return res.status(400).json({
        error: true,
        message: existingUser.error || "Email already exists!",
      });
    }
    // Role logic
    const role = createdBy.role === "admin" ? "service_provider" : "user";

    const userData = {
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      phone: req.body.phone || "",
      role,
      createdBy: createdBy._id,
    };

    // Save user
    const resData = await userService.saveUser(userData);

    if (!resData.success) {
      return res.status(400).json({
        error: true,
        message: resData?.error || "Error creating user",
      });
    }

    return res.status(201).json({
      error: false,
      message: "User created successfully",
      data: resData.data,
    });
  } catch (error) {
    console.error("Error creating user:", error.message);

    return res.status(500).json({
      error: true,
      message: error.message || "Internal server error",
    });
  }
};

// login user
let loginUser = async (req, res) => {
  // Joi Validation
  const schema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(6).required(),
  });
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: true,
      message: error.details[0].message,
    });
  }
  const { email, password } = req.body;
  try {
    const userData = await userService.getUserByOne({ email: email });
    if (!userData.success || !userData.data) {
      return res.status(400).json({
        error: true,
        message: userData.error || "Invalid email or password",
      });
    }

    if (userData.data.isDisable) {
      let disableByInfo =
        userData.data.role === "admin" ? "by Admin" : "by Service Provider";
      return res.status(400).json({
        error: true,
        message: `User is disabled ${disableByInfo}. Please contact ${disableByInfo}.`,
      });
    }

    const isMatch = await comparePassword(password, userData.data.password);

    if (!isMatch) {
      return res.status(400).json({
        error: true,
        message: "Invalid password",
      });
    }
    const token = await generateToken(userData.data);
    return res.status(200).json({
      error: false,
      message: "Login successful",
      data: {
        token,
        user: userData.data,
      },
    });
  } catch (error) {
    console.error("Error logging in user:", error.message);
    return res.status(500).json({
      error: true,
      message: error.message || "Internal server error",
    });
  }
};
// Get user profile
let getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const userData = await userService.getUserById(userId);
    if (!userData.success || !userData.data) {
      return res.status(404).json({
        error: true,
        message: userData?.error || "User not found",
      });
    }
    return res.status(200).json({
      error: false,
      message: "User details fetched successfully",
      data: userData.data,
    });
  } catch (error) {
    console.error("Error fetching user details:", error.message);
    return res.status(500).json({
      error: true,
      message: error.message || "Internal server error",
    });
  }
};

// Get all users (Admin and Service Provider only)
const getAllUser = async (req, res) => {
  try {
    const { _id: userId, role } = req.user;
    let users;
    // Service provider → only their created users
    if (role === "service_provider") {
      users = await userService.getAllUser({
        createdBy: userId,
        _id: { $ne: userId }, // exclude self
      });
    }

    // Admin → all users except self
    if (role === "admin") {
      users = await userService.getAllUser({
        _id: { $ne: userId }, // exclude self
      });
    }

    return res.status(200).json({
      error: false,
      message: "Users fetched successfully",
      data: users?.data || [],
    });
  } catch (error) {
    console.error("Error fetching users:", error.message);

    return res.status(500).json({
      error: true,
      message: error?.message || "Internal server error",
    });
  }
};

// disable user (Admin and Service Provider only createdBy)
const disableUser = async (req, res) => {
  const schema = joi.object({
    id: joi.string().required(),
  });

  const { error } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      error: true,
      message: error.details[0].message,
    });
  }

  try {
    const { _id: createdBy, role } = req.user;
    const targetUserId = req.body.id;

    let query = { _id: targetUserId };

    // service provider can only disable their created users
    if (role !== "admin") {
      query.createdBy = createdBy;
    }

    const targetUserData = await userService.getUserByOne(query);

    if (!targetUserData.success || !targetUserData.data) {
      return res.status(404).json({
        error: true,
        message: targetUserData?.error || "User not found",
      });
    }

    const resData = await userService.updateUser(targetUserId, {
      isDisable: !targetUserData.data.isDisable,
    });

    if (!resData.success) {
      return res.status(400).json({
        error: true,
        message: resData?.error || "Error updating user status",
      });
    }

    return res.status(200).json({
      error: false,
      message: "User status updated successfully",
      data: resData.data,
    });

  } catch (error) {
    console.error("Error disabling user:", error.message);

    return res.status(500).json({
      error: true,
      message: error?.message || "Internal server error",
    });
  }
};

module.exports = {
  createUser,
  loginUser,
  getProfile,
  getAllUser,
  disableUser,
};
