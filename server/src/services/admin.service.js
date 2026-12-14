const bcrypt = require('bcrypt');
const { Op, literal } = require('sequelize');
const env = require('../config/env');
const { User, Store, Rating } = require('../models');
const AppError = require('../utils/AppError');
const { parsePaginationAndSort, buildPaginationMeta } = require('../utils/pagination');
const { sanitizeUser } = require('./auth.service');

const STORE_AVG_SQL =
  '(SELECT ROUND(AVG(r.rating)::numeric, 2) FROM ratings r WHERE r.store_id = "Store"."id")';
const STORE_COUNT_SQL =
  '(SELECT COUNT(r.id)::int FROM ratings r WHERE r.store_id = "Store"."id")';

const formatStore = (store) => {
  const rawAvg = store.getDataValue('averageRating');
  const rawCount = store.getDataValue('ratingCount');

  return {
    id: store.id,
    name: store.name,
    email: store.email,
    address: store.address,
    ownerId: store.ownerId,
    owner: store.owner
      ? {
          id: store.owner.id,
          name: store.owner.name,
          email: store.owner.email,
        }
      : null,
    averageRating: rawAvg !== null && rawAvg !== undefined ? Number(rawAvg) : null,
    ratingCount: rawCount !== null && rawCount !== undefined ? Number(rawCount) : 0,
    createdAt: store.created_at || store.createdAt,
    updatedAt: store.updated_at || store.updatedAt,
  };
};

const getDashboardMetrics = async () => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    User.count(),
    Store.count(),
    Rating.count(),
  ]);

  return {
    totalUsers,
    totalStores,
    totalRatings,
  };
};

const createUser = async ({ name, email, address, password, role }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new AppError('Validation failed', 409, [
      { field: 'email', message: 'A user with this email already exists.' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    address: address.trim(),
    passwordHash,
    role,
  });

  return sanitizeUser(user);
};

const listUsers = async (query) => {
  const allowedSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
  const { page, limit, offset, sortBy, order } = parsePaginationAndSort(
    query,
    allowedSortFields,
    'createdAt',
  );

  const conditions = [];

  if (query.name && query.name.trim()) {
    conditions.push({ name: { [Op.iLike]: `%${query.name.trim()}%` } });
  }
  if (query.email && query.email.trim()) {
    conditions.push({ email: { [Op.iLike]: `%${query.email.trim()}%` } });
  }
  if (query.address && query.address.trim()) {
    conditions.push({ address: { [Op.iLike]: `%${query.address.trim()}%` } });
  }
  if (query.role && query.role.trim()) {
    conditions.push({ role: query.role.trim() });
  }
  if (query.unassigned === 'true') {
    conditions.push(
      literal('NOT EXISTS (SELECT 1 FROM stores s WHERE s.owner_id = "User"."id")'),
    );
  }

  const where = conditions.length > 0 ? { [Op.and]: conditions } : {};
  const sortColumnMap = {
    name: 'name',
    email: 'email',
    address: 'address',
    role: 'role',
    createdAt: 'created_at',
  };

  const { count, rows } = await User.findAndCountAll({
    where,
    order: [
      [sortColumnMap[sortBy] || 'created_at', order],
      ['id', 'ASC'],
    ],
    limit,
    offset,
  });

  return {
    users: rows.map(sanitizeUser),
    pagination: buildPaginationMeta({ total: count, page, limit }),
  };
};

const getUserById = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const result = sanitizeUser(user);

  if (user.role === 'STORE_OWNER') {
    const store = await Store.findOne({
      where: { ownerId: user.id },
      attributes: {
        include: [
          [literal(STORE_AVG_SQL), 'averageRating'],
          [literal(STORE_COUNT_SQL), 'ratingCount'],
        ],
      },
    });

    result.store = store ? formatStore(store) : null;
  }

  return result;
};

const createStore = async ({ name, email, address, ownerId }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingStore = await Store.findOne({ where: { email: normalizedEmail } });
  if (existingStore) {
    throw new AppError('Validation failed', 409, [
      { field: 'email', message: 'A store with this email already exists.' },
    ]);
  }

  let resolvedOwnerId = null;
  if (ownerId !== undefined && ownerId !== null && ownerId !== '') {
    resolvedOwnerId = Number(ownerId);
    const owner = await User.findByPk(resolvedOwnerId);
    if (!owner) {
      throw new AppError('Validation failed', 404, [
        { field: 'ownerId', message: 'Selected store owner does not exist.' },
      ]);
    }
    if (owner.role !== 'STORE_OWNER') {
      throw new AppError('Validation failed', 400, [
        { field: 'ownerId', message: 'Assigned user must have the STORE_OWNER role.' },
      ]);
    }
    const existingOwnedStore = await Store.findOne({ where: { ownerId: resolvedOwnerId } });
    if (existingOwnedStore) {
      throw new AppError('Validation failed', 409, [
        { field: 'ownerId', message: 'This store owner is already assigned to a store.' },
      ]);
    }
  }

  const created = await Store.create({
    name: name.trim(),
    email: normalizedEmail,
    address: address.trim(),
    ownerId: resolvedOwnerId,
  });

  const store = await Store.findByPk(created.id, {
    include: [
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'email'],
      },
    ],
    attributes: {
      include: [
        [literal(STORE_AVG_SQL), 'averageRating'],
        [literal(STORE_COUNT_SQL), 'ratingCount'],
      ],
    },
  });

  return formatStore(store);
};

const listStores = async (query) => {
  const allowedSortFields = ['name', 'email', 'address', 'averageRating', 'createdAt'];
  const { page, limit, offset, sortBy, order } = parsePaginationAndSort(
    query,
    allowedSortFields,
    'createdAt',
  );

  const where = {};
  if (query.name && query.name.trim()) {
    where.name = { [Op.iLike]: `%${query.name.trim()}%` };
  }
  if (query.email && query.email.trim()) {
    where.email = { [Op.iLike]: `%${query.email.trim()}%` };
  }
  if (query.address && query.address.trim()) {
    where.address = { [Op.iLike]: `%${query.address.trim()}%` };
  }

  let orderClause;
  if (sortBy === 'averageRating') {
    orderClause = [
      [literal(`"averageRating" ${order} NULLS LAST`)],
      ['id', 'ASC'],
    ];
  } else {
    const sortColumnMap = {
      name: 'name',
      email: 'email',
      address: 'address',
      createdAt: 'created_at',
    };
    orderClause = [
      [sortColumnMap[sortBy] || 'created_at', order],
      ['id', 'ASC'],
    ];
  }

  const { count, rows } = await Store.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'email'],
      },
    ],
    attributes: {
      include: [
        [literal(STORE_AVG_SQL), 'averageRating'],
        [literal(STORE_COUNT_SQL), 'ratingCount'],
      ],
    },
    order: orderClause,
    limit,
    offset,
  });

  return {
    stores: rows.map(formatStore),
    pagination: buildPaginationMeta({ total: count, page, limit }),
  };
};

module.exports = {
  getDashboardMetrics,
  createUser,
  listUsers,
  getUserById,
  createStore,
  listStores,
};
