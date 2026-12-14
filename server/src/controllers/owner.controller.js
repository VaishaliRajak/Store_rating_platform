const ownerService = require('../services/owner.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const getDashboard = asyncHandler(async (req, res) => {
  const { store, averageRating, totalRatings, raters, pagination } =
    await ownerService.getOwnerDashboard(req.user.id, req.query);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Owner dashboard fetched successfully.',
    data: {
      store,
      averageRating,
      totalRatings,
      raters,
    },
    meta: { pagination },
  });
});

module.exports = {
  getDashboard,
};
