const adminService = require('../services/admin.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const getDashboard = asyncHandler(async (_req, res) => {
  const metrics = await adminService.getDashboardMetrics();

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Dashboard metrics fetched successfully.',
    data: metrics,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, address, password, role } = req.body;
  const user = await adminService.createUser({ name, email, address, password, role });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User created successfully.',
    data: { user },
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const { users, pagination } = await adminService.listUsers(req.query);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Users fetched successfully.',
    data: { users },
    meta: { pagination },
  });
});

const getUserDetail = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'User details fetched successfully.',
    data: { user },
  });
});

const createStore = asyncHandler(async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  const store = await adminService.createStore({ name, email, address, ownerId });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Store created successfully.',
    data: { store },
  });
});

const listStores = asyncHandler(async (req, res) => {
  const { stores, pagination } = await adminService.listStores(req.query);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Stores fetched successfully.',
    data: { stores },
    meta: { pagination },
  });
});

module.exports = {
  getDashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
};
