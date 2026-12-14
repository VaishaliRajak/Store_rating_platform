const parsePaginationAndSort = (query, allowedSortFields, defaultSortField = 'createdAt') => {
  const rawPage = parseInt(query.page, 10);
  const rawLimit = parseInt(query.limit, 10);

  const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
  const limit = Number.isNaN(rawLimit) || rawLimit < 1 ? 10 : Math.min(rawLimit, 100);
  const offset = (page - 1) * limit;

  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : defaultSortField;
  const order = typeof query.order === 'string' && query.order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  return {
    page,
    limit,
    offset,
    sortBy,
    order,
  };
};

const buildPaginationMeta = ({ total, page, limit }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

module.exports = {
  parsePaginationAndSort,
  buildPaginationMeta,
};
