const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const signup = asyncHandler(async (req, res) => {
  const { name, email, address, password } = req.body;
  const result = await authService.signup({ name, email, address, password });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully.',
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Login successful.',
    data: result,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Profile fetched successfully.',
    data: { user },
  });
});

const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.updatePassword(req.user.id, { currentPassword, newPassword });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Password updated successfully.',
    data: null,
  });
});

module.exports = {
  signup,
  login,
  getMe,
  updatePassword,
};
