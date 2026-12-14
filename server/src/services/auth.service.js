const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');
const AppError = require('../utils/AppError');

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  address: user.address,
  role: user.role,
  createdAt: user.created_at || user.createdAt,
  updatedAt: user.updated_at || user.updatedAt,
});

const signToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    env.jwt.secret,
    {
      expiresIn: env.jwt.expiresIn,
    },
  );

const signup = async ({ name, email, address, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new AppError('Validation failed', 409, [
      { field: 'email', message: 'An account with this email already exists.' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    address: address.trim(),
    passwordHash,
    role: 'USER',
  });

  const token = signToken(user);
  return {
    token,
    user: sanitizeUser(user),
  };
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.scope('withPassword').findOne({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user);
  return {
    token,
    user: sanitizeUser(user),
  };
};

const getProfile = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return sanitizeUser(user);
};

const updatePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.scope('withPassword').findByPk(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    throw new AppError('Validation failed', 400, [
      { field: 'currentPassword', message: 'Current password is incorrect.' },
    ]);
  }

  const isSamePassword = await bcrypt.compare(newPassword, user.passwordHash);
  if (isSamePassword) {
    throw new AppError('Validation failed', 400, [
      {
        field: 'newPassword',
        message: 'New password must be different from your current password.',
      },
    ]);
  }

  user.passwordHash = await bcrypt.hash(newPassword, env.bcryptSaltRounds);
  await user.save();

  return sanitizeUser(user);
};

module.exports = {
  sanitizeUser,
  signup,
  login,
  getProfile,
  updatePassword,
};
