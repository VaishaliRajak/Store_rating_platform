const { Op, fn, col, literal } = require('sequelize');
const { Store, Rating } = require('../models');
const AppError = require('../utils/AppError');
const { parsePaginationAndSort, buildPaginationMeta } = require('../utils/pagination');

const STORE_AVG_SQL =
  '(SELECT ROUND(AVG(r.rating)::numeric, 2) FROM ratings r WHERE r.store_id = "Store"."id")';
const STORE_COUNT_SQL =
  '(SELECT COUNT(r.id)::int FROM ratings r WHERE r.store_id = "Store"."id")';

const buildUserRatingSql = (userId) => {
  const safeUserId = Number.parseInt(userId, 10);
  if (!Number.isInteger(safeUserId) || safeUserId < 1) {
    throw new AppError('Invalid user context.', 401);
  }
  return `(SELECT r.rating FROM ratings r WHERE r.store_id = "Store"."id" AND r.user_id = ${safeUserId} LIMIT 1)`;
};

const listStoresForUser = async (userId, query) => {
  const allowedSortFields = ['name', 'address', 'averageRating', 'userRating', 'createdAt'];
  const { page, limit, offset, sortBy, order } = parsePaginationAndSort(
    query,
    allowedSortFields,
    'name',
  );

  const where = {};
  if (query.name && query.name.trim()) {
    where.name = { [Op.iLike]: `%${query.name.trim()}%` };
  }
  if (query.address && query.address.trim()) {
    where.address = { [Op.iLike]: `%${query.address.trim()}%` };
  }

  const userRatingSql = buildUserRatingSql(userId);

  let orderClause;
  if (sortBy === 'averageRating') {
    orderClause = [
      [literal(`"averageRating" ${order} NULLS LAST`)],
      ['id', 'ASC'],
    ];
  } else if (sortBy === 'userRating') {
    orderClause = [
      [literal(`"userRating" ${order} NULLS LAST`)],
      ['id', 'ASC'],
    ];
  } else {
    const sortColumnMap = {
      name: 'name',
      address: 'address',
      createdAt: 'created_at',
    };
    orderClause = [
      [sortColumnMap[sortBy] || 'name', order],
      ['id', 'ASC'],
    ];
  }

  const { count, rows } = await Store.findAndCountAll({
    where,
    attributes: [
      'id',
      'name',
      'email',
      'address',
      'created_at',
      [literal(STORE_AVG_SQL), 'averageRating'],
      [literal(STORE_COUNT_SQL), 'ratingCount'],
      [literal(userRatingSql), 'userRating'],
    ],
    order: orderClause,
    limit,
    offset,
  });

  const stores = rows.map((store) => {
    const rawAvg = store.getDataValue('averageRating');
    const rawCount = store.getDataValue('ratingCount');
    const rawUserRating = store.getDataValue('userRating');

    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      averageRating: rawAvg !== null && rawAvg !== undefined ? Number(rawAvg) : null,
      ratingCount: rawCount !== null && rawCount !== undefined ? Number(rawCount) : 0,
      userRating: rawUserRating !== null && rawUserRating !== undefined ? Number(rawUserRating) : null,
      createdAt: store.created_at || store.createdAt,
    };
  });

  return {
    stores,
    pagination: buildPaginationMeta({ total: count, page, limit }),
  };
};

const getStoreRatingSummary = async (storeId) => {
  const summary = await Rating.findOne({
    where: { storeId },
    attributes: [
      [fn('ROUND', fn('AVG', col('rating')), 2), 'averageRating'],
      [fn('COUNT', col('id')), 'ratingCount'],
    ],
    raw: true,
  });

  return {
    storeId,
    averageRating:
      summary && summary.averageRating !== null ? Number(summary.averageRating) : null,
    ratingCount: summary ? Number(summary.ratingCount || 0) : 0,
  };
};

const submitRating = async (userId, storeId, ratingValue) => {
  const store = await Store.findByPk(storeId);
  if (!store) {
    throw new AppError('Store not found.', 404);
  }

  const existingRating = await Rating.findOne({
    where: { userId, storeId },
  });

  if (existingRating) {
    throw new AppError('You have already rated this store. Please update your existing rating.', 409);
  }

  const created = await Rating.create({
    userId,
    storeId,
    rating: ratingValue,
  });

  const summary = await getStoreRatingSummary(storeId);

  return {
    rating: {
      id: created.id,
      userId: created.userId,
      storeId: created.storeId,
      rating: created.rating,
      createdAt: created.created_at || created.createdAt,
      updatedAt: created.updated_at || created.updatedAt,
    },
    storeSummary: {
      ...summary,
      userRating: created.rating,
    },
  };
};

const updateRating = async (userId, storeId, ratingValue) => {
  const store = await Store.findByPk(storeId);
  if (!store) {
    throw new AppError('Store not found.', 404);
  }

  const existingRating = await Rating.findOne({
    where: { userId, storeId },
  });

  if (!existingRating) {
    throw new AppError('You have not rated this store yet.', 404);
  }

  existingRating.rating = ratingValue;
  await existingRating.save();

  const summary = await getStoreRatingSummary(storeId);

  return {
    rating: {
      id: existingRating.id,
      userId: existingRating.userId,
      storeId: existingRating.storeId,
      rating: existingRating.rating,
      createdAt: existingRating.created_at || existingRating.createdAt,
      updatedAt: existingRating.updated_at || existingRating.updatedAt,
    },
    storeSummary: {
      ...summary,
      userRating: existingRating.rating,
    },
  };
};

module.exports = {
  listStoresForUser,
  submitRating,
  updateRating,
};
