const { fn, col } = require('sequelize');
const { Store, Rating, User } = require('../models');
const { parsePaginationAndSort, buildPaginationMeta } = require('../utils/pagination');

const getOwnerDashboard = async (ownerId, query) => {
  const allowedSortFields = ['name', 'email', 'rating', 'updatedAt', 'createdAt'];
  const { page, limit, offset, sortBy, order } = parsePaginationAndSort(
    query,
    allowedSortFields,
    'updatedAt',
  );

  const store = await Store.findOne({
    where: { ownerId },
    attributes: ['id', 'name', 'email', 'address', 'created_at'],
  });

  if (!store) {
    return {
      store: null,
      averageRating: null,
      totalRatings: 0,
      raters: [],
      pagination: buildPaginationMeta({ total: 0, page, limit }),
    };
  }

  const aggregate = await Rating.findOne({
    where: { storeId: store.id },
    attributes: [
      [fn('ROUND', fn('AVG', col('rating')), 2), 'averageRating'],
      [fn('COUNT', col('id')), 'totalRatings'],
    ],
    raw: true,
  });

  let orderClause;
  if (sortBy === 'name') {
    orderClause = [
      [{ model: User, as: 'user' }, 'name', order],
      ['id', 'ASC'],
    ];
  } else if (sortBy === 'email') {
    orderClause = [
      [{ model: User, as: 'user' }, 'email', order],
      ['id', 'ASC'],
    ];
  } else {
    const sortColumnMap = {
      rating: 'rating',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
    orderClause = [
      [sortColumnMap[sortBy] || 'updated_at', order],
      ['id', 'ASC'],
    ];
  }

  const { count, rows } = await Rating.findAndCountAll({
    where: { storeId: store.id },
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
      },
    ],
    order: orderClause,
    limit,
    offset,
  });

  const raters = rows.map((row) => ({
    ratingId: row.id,
    userId: row.user ? row.user.id : row.userId,
    name: row.user ? row.user.name : 'Unknown User',
    email: row.user ? row.user.email : '',
    rating: row.rating,
    ratedAt: row.updated_at || row.updatedAt || row.created_at || row.createdAt,
  }));

  return {
    store: {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      createdAt: store.created_at || store.createdAt,
    },
    averageRating:
      aggregate && aggregate.averageRating !== null ? Number(aggregate.averageRating) : null,
    totalRatings: aggregate ? Number(aggregate.totalRatings || 0) : 0,
    raters,
    pagination: buildPaginationMeta({ total: count, page, limit }),
  };
};

module.exports = {
  getOwnerDashboard,
};
