// // Routes /loginRoutes

// const express = require('express');
// const router = express.Router();

// const { login } = require('../controllers/authController/authController'); 
// const { setServer} = require('../controllers/authController/authController'); 

// router.post('/login', login);
// router.get("/server-info", setServer);

// module.exports = router;


// Routes /loginRoutes
const express = require("express");
const router = express.Router();

const {
  login,
  getUserFromToken,
} = require("../controllers/authController/authController");
const { setServer} = require('../controllers/authController/authController'); 


const authMiddleware = require("../Middleware/authMiddleware");


// Public Route
router.post("/login", login);


// Protected Route
router.get(
  "/current-user",
  authMiddleware,
  getUserFromToken
);
router.get("/server-info", setServer);


module.exports = router;
