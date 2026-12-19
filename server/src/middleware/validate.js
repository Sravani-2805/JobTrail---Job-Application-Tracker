// Parses req.body with a zod schema; ZodErrors are formatted by errorHandler.
module.exports = (schema) => (req, _res, next) => {
  req.body = schema.parse(req.body);
  next();
};
