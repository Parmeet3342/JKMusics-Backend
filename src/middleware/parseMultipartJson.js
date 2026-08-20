const JSON_FIELDS = [
  "pricing",
  "inventory",
  "specifications",
  "features",
  "tags",
  "seo",
];

const parseMultipartJson = (req, res, next) => {
  try {
    for (const field of JSON_FIELDS) {
      if (req.body[field] === undefined) {
        continue;
      }

      if (typeof req.body[field] !== "string") {
        continue;
      }

      if (req.body[field].trim() === "") {
        delete req.body[field];
        continue;
      }

      try {
        req.body[field] = JSON.parse(req.body[field]);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: `Invalid JSON format for field: ${field}`,
        });
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = parseMultipartJson;
