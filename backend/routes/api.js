const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const leadsController = require('../controllers/leadsController');
const authenticateToken = require('../middleware/authMiddleware');

// --- Auth Routes ---
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// --- Leads Routes (Protected) ---
router.get('/leads', authenticateToken, leadsController.getAllLeads);
router.get('/leads/archived', authenticateToken, leadsController.getArchivedLeads);
// Route untuk detail nasabah
router.get('/leads/:id', authenticateToken, leadsController.getLeadById); 

router.patch('/leads/:id', authenticateToken, leadsController.updateLead);
router.patch('/leads/:id/archive', authenticateToken, leadsController.archiveLead);
router.delete('/leads/:id', authenticateToken, leadsController.deleteLead);

module.exports = router;