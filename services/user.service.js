// service/user.service.js
const User = require("../models/user.model");
let saveUser = async (data) => {
  try {
    let resData = await new User(data);
    let res = await resData.save();
    return { success: true, data: res };
  } catch (error) {
    console.log("Error saving user", { error: error.message });
    return { success: false, error: error.message };
  }
};

// find user
let getUserByOne = async (query) => {
  try {
    let resData = await User.findOne(query);
    return resData ? { success: true, data: resData } : { success: false, error: "User not found" };
  } catch (error) {
    console.log("Error finding user", { error: error.message });
    return { success: false, error: error.message };
  }
};

let getUserById = async (id) => {
  try {
    let resData = await User.findById({ _id: id });
    return resData ? { success: true, data: resData } : { success: false, error: "User not found" };
  } catch (error) {
    console.log("Error finding user", { error: error.message });
    return { success: false, error: error.message };
  }
};

// get all user by admin and service provider
let getAllUser = async (query = {}) => {
  try {
    let resData = await User.find(query).lean();
    return { success: true, data: resData };
  } catch (error) {
    console.log("Error finding users", { error: error.message });
    return { success: false, error: error.message };
  }
};

// user Update
let updateUser = async (id, updateData) => {
    let allowedFields = ["name", "email", "phone", "password", "isDisable"];
    let updateFields = Object.keys(updateData);
    let isValidUpdate = updateFields.every((field) => allowedFields.includes(field));
    if (!isValidUpdate) {
      return { success: false, error: "Invalid update fields for user update!" };
    }
  try {
    let resData = await User.findByIdAndUpdate({ _id: id }, updateData, {
      new: true,
    });
    return resData ? { success: true, data: resData } : { success: false ,error: "User not found for update"};
  } catch (error) {
    console.log("Error updating user", { error: error.message });
    return { success: false, error: error.message };
  }
};

module.exports = { saveUser, getAllUser, getUserByOne, getUserById ,updateUser};
