const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const {
  createUserValidator,
  createStoreValidator,
  listUsersValidator,
  listStoresValidator,
  getUserDetailValidator,
} = require('../validators/admin.validator');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', adminController.getDashboard);

router.post('/users', createUserValidator, validateRequest, adminController.createUser);
router.get('/users', listUsersValidator, validateRequest, adminController.listUsers);
router.get('/users/:id', getUserDetailValidator, validateRequest, adminController.getUserDetail);

router.post('/stores', createStoreValidator, validateRequest, adminController.createStore);
router.get('/stores', listStoresValidator, validateRequest, adminController.listStores);

module.exports = router;
