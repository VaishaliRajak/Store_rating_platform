const express = require('express');
const storeController = require('../controllers/store.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const { listStoresValidator, submitRatingValidator } = require('../validators/store.validator');

const router = express.Router();

router.use(authenticate, authorize('USER'));

router.get('/', listStoresValidator, validateRequest, storeController.listStores);
router.post('/:id/ratings', submitRatingValidator, validateRequest, storeController.submitRating);
router.put('/:id/ratings', submitRatingValidator, validateRequest, storeController.updateRating);

module.exports = router;
