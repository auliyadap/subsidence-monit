const express = require("express");
const router = express.Router();

router.use(express.json());
router.use(express.urlencoded({ extended: true }));

const users = require("../controllers/users.controller");

// LIST USERS (pagination + search)
router.get("/users", users.listUsers);

// CREATE USER
router.post("/users", users.createUser);

// UPDATE USER
router.put("/users/:id", users.updateUser);

// DELETE (SOFT DELETE)
router.delete("/users/:id", users.softDeleteUser);

// SET STATUS
router.patch("/users/:id/status", users.setStatus);

// RESET PASSWORD
router.patch("/users/:id/reset-password", users.resetPassword);

module.exports = router;
