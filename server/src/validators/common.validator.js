const { body, param, query } = require('express-validator');

const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
const PASSWORD_SPECIAL_REGEX = /[^A-Za-z0-9\s]/;

const nameRule = (field = 'name', label = 'Name') =>
  body(field)
    .exists({ checkNull: true })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isLength({ min: 20, max: 60 })
    .withMessage(`${label} must be between 20 and 60 characters.`);

const addressRule = (field = 'address', label = 'Address') =>
  body(field)
    .exists({ checkNull: true })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isLength({ max: 400 })
    .withMessage(`${label} must be at most 400 characters.`);

const emailRule = (field = 'email', label = 'Email') =>
  body(field)
    .exists({ checkNull: true })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isEmail()
    .withMessage(`Please enter a valid ${label.toLowerCase()}.`)
    .isLength({ max: 255 })
    .withMessage(`${label} must be at most 255 characters.`);

const passwordRule = (field = 'password', label = 'Password') =>
  body(field)
    .exists({ checkNull: true })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isLength({ min: 8, max: 16 })
    .withMessage(`${label} must be between 8 and 16 characters.`)
    .matches(PASSWORD_UPPERCASE_REGEX)
    .withMessage(`${label} must include at least one uppercase letter.`)
    .matches(PASSWORD_SPECIAL_REGEX)
    .withMessage(`${label} must include at least one special character.`);

const positiveIntParamRule = (paramName = 'id', label = 'ID') =>
  param(paramName)
    .isInt({ min: 1 })
    .withMessage(`${label} must be a valid positive integer.`)
    .toInt();

const listQueryRules = () => [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.')
    .toInt(),
  query('order')
    .optional()
    .isIn(['asc', 'desc', 'ASC', 'DESC'])
    .withMessage('Order must be asc or desc.'),
];

module.exports = {
  PASSWORD_UPPERCASE_REGEX,
  PASSWORD_SPECIAL_REGEX,
  nameRule,
  addressRule,
  emailRule,
  passwordRule,
  positiveIntParamRule,
  listQueryRules,
};
