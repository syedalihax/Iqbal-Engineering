const { isClosedInquiryStatus } = require("./inquiry-status.js");

async function deleteClosedInquiry(inquiries, inquiryId) {
  const inquiry = await inquiries.findOne(
    { _id: inquiryId },
    { projection: { status: 1 } }
  );
  if (!inquiry) {
    return { statusCode: 404, body: { error: "Inquiry was not found." } };
  }

  if (!isClosedInquiryStatus(inquiry.status)) {
    return {
      statusCode: 409,
      body: { error: "Only closed inquiries can be deleted." }
    };
  }

  const result = await inquiries.deleteOne({
    _id: inquiryId,
    status: inquiry.status
  });
  if (result.deletedCount) {
    return { statusCode: 200, body: { deleted: true } };
  }

  const latestInquiry = await inquiries.findOne(
    { _id: inquiryId },
    { projection: { status: 1 } }
  );
  return latestInquiry
    ? {
      statusCode: 409,
      body: { error: "Inquiry status changed. Refresh and try again." }
    }
    : { statusCode: 404, body: { error: "Inquiry was not found." } };
}

module.exports = { deleteClosedInquiry };
