const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authRateLimiter } = require('../middleware/rateLimit.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const {
  signupValidator,
  loginValidator,
  updatePasswordValidator,
} = require('../validators/auth.validator');

const router = express.Router();

router.use(authRateLimiter);

router.post('/signup', signupValidator, validateRequest, authController.signup);
router.post('/login', loginValidator, validateRequest, authController.login);
router.get('/me', authenticate, authController.getMe);
router.put(
  '/password',
  authenticate,
  updatePasswordValidator,
  validateRequest,
  authController.updatePassword,
);

module.exports = router;
