const { validationResult } = require('express-validator');

/**
 * Runs after express-validator rule chains.
 * Collects any validation errors and returns 400 Bad Request with clear field messages.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};

module.exports = validateRequest;
