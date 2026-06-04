const { body, validationResult } = require('express-validator');
const { error } = require('../utils/apiResponse');

const loginValidation = [
  body('password').notEmpty().withMessage('Password is required'),
  body('username')
    .optional({ values: 'null' })
    .trim()
    .notEmpty()
    .withMessage('Username cannot be empty'),
  body('email')
    .optional({ values: 'null' })
    .trim()
    .isEmail()
    .withMessage('Invalid email format'),
  body().custom((_, { req }) => {
    const username = String(req.body?.username || '').trim();
    const email = String(req.body?.email || '').trim();
    if (!username && !email) {
      throw new Error('Username or email is required');
    }
    return true;
  }),
];

function handleValidationErrors(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return error(res, 'Validation failed', 400, 'VALIDATION_ERROR', result.array());
  }

  return next();
}

module.exports = {
  loginValidation,
  handleValidationErrors,
};
