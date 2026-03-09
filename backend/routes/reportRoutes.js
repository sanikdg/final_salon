const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getDailyReport,
  getEmployeeSummary,
  getTodaySummary,
  getEmployeeCustomers,
  getEmployeeCustomerDetails
} = require('../controllers/reportController');

// All routes require authentication
router.use(auth);

router.get('/daily', getDailyReport);
router.get('/today-summary', getTodaySummary);
router.get('/employee-summary', getEmployeeSummary);
router.get('/employee/customers', getEmployeeCustomers);
router.get('/employee/customer-details', getEmployeeCustomerDetails);

module.exports = router;

