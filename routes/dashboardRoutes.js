const express = require('express');
const {
  getSummary,
  getTotalsByCategory,
  getTrends,
  getRecentTransactions,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Every dashboard endpoint requires a valid logged-in user.
router.use(protect);

router.get('/summary', getSummary);
router.get('/by-category', getTotalsByCategory);
router.get('/trends', getTrends);
router.get('/recent', getRecentTransactions);

module.exports = router;
