const express = require('express');
const ownerController = require('../controllers/owner.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const { listQueryRules } = require('../validators/common.validator');

const router = express.Router();

router.use(authenticate, authorize('STORE_OWNER'));

router.get('/dashboard', listQueryRules(), validateRequest, ownerController.getDashboard);

module.exports = router;
