const { validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const seenFields = new Set();
  const errors = [];

  for (const err of result.array({ onlyFirstError: true })) {
    const field = err.path || err.param || 'unknown';
    if (!seenFields.has(field)) {
      seenFields.add(field);
      errors.push({
        field,
        message: err.msg,
      });
    }
  }

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
};

module.exports = {
  validateRequest,
};
