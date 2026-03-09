const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Route setup for Packages and Offers
// Note: Only admins can manage packages (enforced by auth or controller if needed)
router.route('/')
    .post(packageController.createPackage)
    .get(packageController.getAllPackages);

router.route('/:id')
    .delete(packageController.deletePackage);

router.route('/:id/status')
    .put(packageController.toggleStatus);

module.exports = router;
