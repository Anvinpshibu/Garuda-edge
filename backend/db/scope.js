const { scopeWhere } = require('./scopeResolver');

function buildSearchOr(fields, search) {
  if (!search) return undefined;
  return fields.map((field) => ({
    [field]: { contains: search, mode: 'insensitive' },
  }));
}

module.exports = { scopeWhere, buildSearchOr };
