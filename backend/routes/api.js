const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const leadsController = require('../controllers/leadsController');
const userController = require('../controllers/userController');
const adminController = require('../controllers/adminController');
const campaignController = require('../controllers/campaignController');
const creditController = require('../controllers/creditController');

const authenticateToken = require('../middleware/authMiddleware');

// --- Auth Routes ---
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// --- Leads Routes (Protected) ---
router.get('/leads', authenticateToken, leadsController.getAllLeads);
router.get('/leads/archived', authenticateToken, leadsController.getArchivedLeads);
router.get('/leads/:id', authenticateToken, leadsController.getLeadById); 
router.patch('/leads/:id', authenticateToken, leadsController.updateLead);
router.patch('/leads/:id/archive', authenticateToken, leadsController.archiveLead);
router.delete('/leads/:id', authenticateToken, leadsController.deleteLead);
router.post('/leads/assign', authenticateToken, leadsController.assignLeads);
router.post('/leads/auto-distribute', authenticateToken, leadsController.autoDistributeLeads);
router.post('/leads/import', authenticateToken, leadsController.importLeads);

// --- User Management ---
router.get('/users', authenticateToken, userController.getAllUsers);
router.post('/users', authenticateToken, userController.createUser);
router.patch('/users/:id', authenticateToken, userController.updateUser);
router.delete('/users/:id', authenticateToken, userController.deleteUser);

// --- Admin Dashboard Routes ---
router.get('/admin/stats', authenticateToken, adminController.getDashboardStats);
router.get('/admin/performance', authenticateToken, adminController.getTeamPerformance);
router.get('/admin/audit-logs', authenticateToken, adminController.getAuditLogs);

// --- Announcements Routes ---
router.get('/announcements', authenticateToken, adminController.getAnnouncements); 
router.get('/admin/announcements', authenticateToken, adminController.getAnnouncements); 
router.post('/admin/announcements', authenticateToken, adminController.createAnnouncement);
router.patch('/admin/announcements/:id', authenticateToken, adminController.updateAnnouncement);
router.delete('/admin/announcements/:id', authenticateToken, adminController.deleteAnnouncement);

// --- Credit Routes ---
router.post('/credits', authenticateToken, creditController.createCredit);
router.get('/credits', authenticateToken, creditController.getCredits);
router.patch('/credits/:id/status', authenticateToken, creditController.updateCreditStatus);

// --- Campaign Routes ---
router.post('/admin/broadcast', authenticateToken, campaignController.sendBroadcast);
router.get('/admin/broadcast-history', authenticateToken, campaignController.getCampaignHistory);

module.exports = router;