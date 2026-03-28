const express = require('express');
const { getNews, askNews } = require('../controllers/news.controller');
const { asyncHandler } = require('../middleware/error.middleware');
const { optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// GET /api/getNews?interests=ai,markets&persona=investor&userId=abc123
router.get('/getNews', optionalAuth, asyncHandler(getNews));

// POST /api/askNews  { question, persona, userId }
router.post('/askNews', optionalAuth, asyncHandler(askNews));

module.exports = router;
