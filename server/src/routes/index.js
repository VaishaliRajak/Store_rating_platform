const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
const storeRoutes = require('./store.routes');
const ownerRoutes = require('./owner.routes');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

router.get('/health', (_req, res) => {
  sendSuccess(res, {
    statusCode: 200,
    message: 'Store Rating Platform API is running.',
    data: { status: 'ok' },
  });
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/stores', storeRoutes);
router.use('/owner', ownerRoutes);

module.exports = router;
