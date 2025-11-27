const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authMiddleware');

// Endpoint untuk get current user info
router.get('/me', authenticateToken, (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
    name: req.user.name,
    role: req.user.role
  });
});

module.exports = router;