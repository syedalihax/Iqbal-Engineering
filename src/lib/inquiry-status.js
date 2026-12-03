const DEFAULT_INQUIRY_STATUS = "new";

const INQUIRY_STATUS_LABELS = Object.freeze({
  [DEFAULT_INQUIRY_STATUS]: "New",
  in_progress: "In progress",
  resolved: "Resolved"
});

const INQUIRY_STATUSES = Object.freeze(Object.keys(INQUIRY_STATUS_LABELS));

function isValidInquiryStatus(status) {
  return typeof status === "string" &&
    Object.prototype.hasOwnProperty.call(INQUIRY_STATUS_LABELS, status);
}

function normalizeInquiryStatus(status) {
  return isValidInquiryStatus(status) ? status : DEFAULT_INQUIRY_STATUS;
}

function getInquiryStatusLabel(status) {
  return INQUIRY_STATUS_LABELS[normalizeInquiryStatus(status)];
}

module.exports = {
  DEFAULT_INQUIRY_STATUS,
  INQUIRY_STATUSES,
  getInquiryStatusLabel,
  isValidInquiryStatus,
  normalizeInquiryStatus
};
