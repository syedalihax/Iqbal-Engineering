const DEFAULT_INQUIRY_STATUS = "new";

const INQUIRY_STATUS_LABELS = Object.freeze({
  [DEFAULT_INQUIRY_STATUS]: "New",
  in_progress: "Pending",
  resolved: "Closed"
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

function isClosedInquiryStatus(status) {
  return normalizeInquiryStatus(status) === "resolved";
}

function getInquiryStatusCountKey(status) {
  const normalizedStatus = normalizeInquiryStatus(status);
  if (normalizedStatus === "in_progress") return "pending";
  if (normalizedStatus === "resolved") return "closed";
  return "new";
}

function summarizeInquiryStatusCounts(statusGroups) {
  const counts = { total: 0, new: 0, pending: 0, closed: 0 };
  for (const group of statusGroups) {
    const count = Number.isSafeInteger(group.count) && group.count > 0 ? group.count : 0;
    counts.total += count;
    counts[getInquiryStatusCountKey(group._id)] += count;
  }
  return counts;
}

module.exports = {
  DEFAULT_INQUIRY_STATUS,
  INQUIRY_STATUSES,
  getInquiryStatusLabel,
  getInquiryStatusCountKey,
  isClosedInquiryStatus,
  isValidInquiryStatus,
  normalizeInquiryStatus,
  summarizeInquiryStatusCounts
};
