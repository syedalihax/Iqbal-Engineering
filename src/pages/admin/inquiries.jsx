import { useCallback, useEffect, useState } from "react";
import AdminShell, { useAdminSession } from "@components/admin/AdminShell";
import styles from "../../styles/admin.module.scss";
const {
  INQUIRY_STATUSES,
  getInquiryStatusLabel,
  normalizeInquiryStatus
} = require("@library/inquiry-status");

function InquiriesAdminContent() {
  const { expireSession } = useAdminSession();
  const [inquiries, setInquiries] = useState(null);
  const [inquiryFeedback, setInquiryFeedback] = useState("");
  const [inquiryStatusDrafts, setInquiryStatusDrafts] = useState({});
  const [savingInquiryId, setSavingInquiryId] = useState("");
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(false);

  const loadInquiries = useCallback(async () => {
    setIsLoadingInquiries(true);
    setInquiryFeedback("");
    try {
      const response = await fetch("/api/inquiries", {
        credentials: "same-origin"
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not load inquiries.");
      }
      setInquiries(result);
      setInquiryStatusDrafts({});
    } catch (error) {
      console.error("Could not load inquiries:", error);
      setInquiryFeedback(error.message || "Could not load inquiries.");
    } finally {
      setIsLoadingInquiries(false);
    }
  }, [expireSession]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const updateInquiryStatus = async (inquiry) => {
    const currentStatus = normalizeInquiryStatus(inquiry.status);
    const nextStatus = inquiryStatusDrafts[inquiry.id] || currentStatus;
    if (nextStatus === currentStatus) return;

    setSavingInquiryId(inquiry.id);
    setInquiryFeedback("");
    try {
      const response = await fetch(`/api/inquiries/${encodeURIComponent(inquiry.id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not update inquiry status.");
      }

      setInquiries((current) => current?.map((item) => (
        item.id === inquiry.id ? { ...item, status: result.status } : item
      )) || current);
      setInquiryStatusDrafts((current) => {
        const next = { ...current };
        delete next[inquiry.id];
        return next;
      });
      setInquiryFeedback("Inquiry status updated.");
    } catch (error) {
      console.error("Could not update inquiry status:", error);
      setInquiryFeedback(error.message || "Could not update inquiry status.");
    } finally {
      setSavingInquiryId("");
    }
  };

  return (
    <div className={styles.content}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Contact inquiries</h2>
              <p>Review messages and update their status.</p>
            </div>
            <button
              className={styles.textButton}
              type="button"
              onClick={loadInquiries}
              disabled={isLoadingInquiries || Boolean(savingInquiryId)}
            >
              {isLoadingInquiries ? "Loading..." : "Refresh"}
            </button>
          </div>
          {inquiryFeedback && <p className={styles.inquiryStatus} role="status">{inquiryFeedback}</p>}
          {inquiries?.length > 0 ? (
            <div className={styles.inquiryList}>
              {inquiries.map((inquiry) => {
                const currentStatus = normalizeInquiryStatus(inquiry.status);
                const selectedStatus = inquiryStatusDrafts[inquiry.id] || currentStatus;
                const isSaving = savingInquiryId === inquiry.id;

                return (
                  <article className={styles.inquiryRow} key={inquiry.id}>
                    <dl className={styles.inquiryDetails}>
                      <div>
                        <dt>Name</dt>
                        <dd>{inquiry.name}</dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></dd>
                      </div>
                      <div>
                        <dt>Received</dt>
                        <dd><time dateTime={inquiry.createdAt}>{new Date(inquiry.createdAt).toLocaleDateString()}</time></dd>
                      </div>
                    </dl>
                    <div className={styles.inquiryTextField}>
                      <strong>Subject</strong>
                      <h3>{inquiry.subject}</h3>
                    </div>
                    <div className={styles.inquiryTextField}>
                      <strong>Message</strong>
                      <p>{inquiry.message}</p>
                    </div>
                    <div className={styles.inquiryActions}>
                      <div className={styles.inquiryCurrentStatus}>
                        <span>Status</span>
                        <strong className={styles.inquiryStatusBadge} data-status={currentStatus}>
                          {getInquiryStatusLabel(currentStatus)}
                        </strong>
                      </div>
                      <label className={styles.inquiryStatusControl}>
                        <span>Change status</span>
                        <select
                          value={selectedStatus}
                          disabled={Boolean(savingInquiryId)}
                          onChange={(event) => setInquiryStatusDrafts((current) => ({
                            ...current,
                            [inquiry.id]: event.target.value
                          }))}
                        >
                          {INQUIRY_STATUSES.map((status) => (
                            <option value={status} key={status}>{getInquiryStatusLabel(status)}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        className={styles.inquiryActionButton}
                        type="button"
                        disabled={Boolean(savingInquiryId) || selectedStatus === currentStatus}
                        onClick={() => updateInquiryStatus(inquiry)}
                      >
                        {isSaving ? "Saving..." : "Save status"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
              <h3>{isLoadingInquiries ? "Loading inquiries" : inquiries ? "No inquiries yet" : "Inquiries unavailable"}</h3>
              <p>
                {isLoadingInquiries
                  ? "Please wait while saved contact messages load."
                  : inquiries
                    ? "New contact form submissions will appear here."
                    : "Refresh to try loading contact messages again."}
              </p>
            </div>
          )}
        </section>
    </div>
  );
}

function InquiriesAdmin() {
  return (
    <AdminShell title="Inquiries">
      <InquiriesAdminContent />
    </AdminShell>
  );
}

export default InquiriesAdmin;
