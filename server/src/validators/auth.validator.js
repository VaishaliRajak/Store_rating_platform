const { body } = require('express-validator');
const { nameRule, emailRule, addressRule, passwordRule } = require('./common.validator');

const signupValidator = [
  nameRule('name', 'Name'),
  emailRule('email', 'Email'),
  addressRule('address', 'Address'),
  passwordRule('password', 'Password'),
];

const loginValidator = [
  emailRule('email', 'Email'),
  body('password')
    .exists({ checkNull: true })
    .withMessage('Password is required.')
    .isString()
    .withMessage('Password must be text.')
    .notEmpty()
    .withMessage('Password is required.'),
];

const updatePasswordValidator = [
  body('currentPassword')
    .exists({ checkNull: true })
    .withMessage('Current password is required.')
    .isString()
    .withMessage('Current password must be text.')
    .notEmpty()
    .withMessage('Current password is required.'),
  passwordRule('newPassword', 'New password'),
];

module.exports = {
  signupValidator,
  loginValidator,
  updatePasswordValidator,
};
