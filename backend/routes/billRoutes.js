const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAllBills,
  getBillById,
  createBill,
  updateBill,
  deleteBill
} = require('../controllers/billController');

// All routes require authentication
router.use(auth);

router.get('/', getAllBills);
router.get('/:id', getBillById);
router.post('/', createBill);
router.put('/:id', updateBill);
router.delete('/:id', deleteBill);

module.exports = router;
