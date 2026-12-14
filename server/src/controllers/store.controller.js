const storeService = require('../services/store.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const listStores = asyncHandler(async (req, res) => {
  const { stores, pagination } = await storeService.listStoresForUser(req.user.id, req.query);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Stores fetched successfully.',
    data: { stores },
    meta: { pagination },
  });
});

const submitRating = asyncHandler(async (req, res) => {
  const result = await storeService.submitRating(req.user.id, req.params.id, req.body.rating);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Rating submitted successfully.',
    data: result,
  });
});

const updateRating = asyncHandler(async (req, res) => {
  const result = await storeService.updateRating(req.user.id, req.params.id, req.body.rating);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Rating updated successfully.',
    data: result,
  });
});

module.exports = {
  listStores,
  submitRating,
  updateRating,
};
