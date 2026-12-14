const { body, query } = require('express-validator');
const {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  positiveIntParamRule,
  listQueryRules,
} = require('./common.validator');

const USER_ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

const createUserValidator = [
  nameRule('name', 'Name'),
  emailRule('email', 'Email'),
  addressRule('address', 'Address'),
  passwordRule('password', 'Password'),
  body('role')
    .exists({ checkNull: true })
    .withMessage('Role is required.')
    .isIn(USER_ROLES)
    .withMessage(`Role must be one of: ${USER_ROLES.join(', ')}.`),
];

const createStoreValidator = [
  nameRule('name', 'Store name'),
  emailRule('email', 'Store email'),
  addressRule('address', 'Store address'),
  body('ownerId')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('Owner ID must be a valid positive integer.')
    .toInt(),
];

const listUsersValidator = [
  ...listQueryRules(),
  query('role')
    .optional({ checkFalsy: true })
    .isIn(USER_ROLES)
    .withMessage(`Role filter must be one of: ${USER_ROLES.join(', ')}.`),
];

const listStoresValidator = [...listQueryRules()];

const getUserDetailValidator = [positiveIntParamRule('id', 'User ID')];

module.exports = {
  createUserValidator,
  createStoreValidator,
  listUsersValidator,
  listStoresValidator,
  getUserDetailValidator,
};
