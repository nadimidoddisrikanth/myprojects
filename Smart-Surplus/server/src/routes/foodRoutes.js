const express = require('express');
const router = express.Router();
const FoodController = require('../controllers/foodController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/categories', FoodController.getCategories);
router.get('/', FoodController.getListings);
router.get('/:id', FoodController.getListingById);

// Restaurant listing management
router.post(
  '/',
  authenticateToken,
  authorizeRoles('RESTAURANT', 'ADMIN'),
  upload.single('image'),
  FoodController.createListing
);

router.put(
  '/:id',
  authenticateToken,
  authorizeRoles('RESTAURANT', 'ADMIN'),
  upload.single('image'),
  FoodController.updateListing
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles('RESTAURANT', 'ADMIN'),
  FoodController.deleteListing
);

// Safety report
router.post(
  '/:id/report',
  authenticateToken,
  FoodController.reportUnsafeFood
);

module.exports = router;
