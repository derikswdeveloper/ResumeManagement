
// helper /helper.js

const successResponse = (res, message, content = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    content
  });
};

const errorResponse = (res, message = 'Server error', statusCode = 500, error = null) => {
  if (error) {
    console.error('ERROR:', error);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    content: null
  });
};

module.exports = { successResponse,errorResponse };
