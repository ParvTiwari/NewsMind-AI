const express = require('express');
const { getUserProfile, saveUserProfile } = require('../controllers/user.controller');
const { asyncHandler } = require('../middleware/error.middleware');
const { optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// GET /api/profile/:userId
router.get('/profile/:userId', optionalAuth, asyncHandler(getUserProfile));

// POST /api/profile  { userId, persona, interests, roleType, name, email }
router.post('/profile', optionalAuth, asyncHandler(saveUserProfile));

module.exports = router;
