const { body } = require('express-validator');
const { positiveIntParamRule, listQueryRules } = require('./common.validator');

const listStoresValidator = [...listQueryRules()];

const submitRatingValidator = [
  positiveIntParamRule('id', 'Store ID'),
  body('rating')
    .exists({ checkNull: true })
    .withMessage('Rating is required.')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.')
    .toInt(),
];

module.exports = {
  listStoresValidator,
  submitRatingValidator,
};
