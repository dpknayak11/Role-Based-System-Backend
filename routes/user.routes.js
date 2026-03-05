// routes/user.routes.js
const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { authorizeRoles, isAuth } = require("../middleware/auth.middleware");

let validationUserRole = ["admin", "service_provider"];

router.post("/create",isAuth, authorizeRoles(...validationUserRole), userController.createUser);

router.post("/login", userController.loginUser);

router.get("/profile", isAuth, userController.getProfile);

router.get("/all", isAuth, authorizeRoles(...validationUserRole), userController.getAllUser);

router.post("/disable", isAuth, authorizeRoles(...validationUserRole), userController.disableUser);

module.exports = router;
