const ApiError = require('../utils/ApiError');

// Generic Zod-schema validation middleware for request body/params/query
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
  if (!result.success) {
    const details = result.error.errors.map((e) => ({ path: e.path.join('.'), message: e.message }));
    return next(new ApiError(400, 'Validation failed.', details));
  }
  // Overwrite with parsed/coerced values
  if (result.data.body) req.body = result.data.body;
  next();
};

module.exports = validate;
