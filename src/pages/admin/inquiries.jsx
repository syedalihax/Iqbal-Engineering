import { useCallback, useEffect, useState } from "react";
import AdminShell, { useAdminSession } from "@components/admin/AdminShell";
import styles from "../../styles/admin.module.scss";
const {
  INQUIRY_STATUSES,
  getInquiryStatusCountKey,
  getInquiryStatusLabel,
  normalizeInquiryStatus
} = require("@library/inquiry-status");

function InquiriesAdminContent() {
  const { expireSession } = useAdminSession();
  const [inquiries, setInquiries] = useState(null);
  const [inquiryCounts, setInquiryCounts] = useState(null);
  const [inquiryFeedback, setInquiryFeedback] = useState("");
  const [inquiryStatusDrafts, setInquiryStatusDrafts] = useState({});
  const [savingInquiryId, setSavingInquiryId] = useState("");
  const [deletingInquiryId, setDeletingInquiryId] = useState("");
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(false);
  const loadInquiries = useCallback(async () => {
    setIsLoadingInquiries(true);
    setInquiryFeedback("");
    try {
      const [inquiriesResponse, summaryResponse] = await Promise.all([
        fetch("/api/inquiries", { credentials: "same-origin" }),
        fetch("/api/inquiries/summary", { credentials: "same-origin" })
      ]);
      const [result, summary] = await Promise.all([
        inquiriesResponse.json(),
        summaryResponse.json()
      ]);
      if (!inquiriesResponse.ok || !summaryResponse.ok) {
        if (inquiriesResponse.status === 401 || summaryResponse.status === 401) {
          expireSession();
        }
        throw new Error(
          result.error || summary.error || "Could not load inquiry data."
        );
      }
      setInquiries(result);
      setInquiryCounts(summary);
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
      setInquiryCounts((current) => {
        if (!current) return current;
        const previousKey = getInquiryStatusCountKey(currentStatus);
        const nextKey = getInquiryStatusCountKey(result.status);
        if (previousKey === nextKey) return current;
        return {
          ...current,
          [previousKey]: Math.max(0, current[previousKey] - 1),
          [nextKey]: current[nextKey] + 1
        };
      });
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

  const deleteInquiry = async (inquiry) => {
    if (normalizeInquiryStatus(inquiry.status) !== "resolved") return;
    if (!window.confirm(`Permanently delete the closed inquiry from ${inquiry.name}?`)) return;

    setDeletingInquiryId(inquiry.id);
    setInquiryFeedback("");
    try {
      const response = await fetch(`/api/inquiries/${encodeURIComponent(inquiry.id)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not delete the inquiry.");
      }

      setInquiries((current) => current?.filter((item) => item.id !== inquiry.id) || current);
      setInquiryCounts((current) => current ? ({
        ...current,
        total: Math.max(0, current.total - 1),
        closed: Math.max(0, current.closed - 1)
      }) : current);
      setInquiryStatusDrafts((current) => {
        const next = { ...current };
        delete next[inquiry.id];
        return next;
      });
      setInquiryFeedback("Closed inquiry deleted.");
    } catch (error) {
      console.error("Could not delete inquiry:", error);
      setInquiryFeedback(error.message || "Could not delete the inquiry.");
    } finally {
      setDeletingInquiryId("");
    }
  };

  return (
    <div className={styles.content}>
        <section className={styles.inquiryOverview} aria-label="Inquiry overview">
          <article className={`${styles.inquiryStat} ${styles.inquiryStatTotal}`}>
            <span>Total inquiries</span>
            <strong>{inquiryCounts?.total ?? "—"}</strong>
          </article>
          <article className={`${styles.inquiryStat} ${styles.inquiryStatNew}`}>
            <span>New</span>
            <strong>{inquiryCounts?.new ?? "—"}</strong>
          </article>
          <article className={`${styles.inquiryStat} ${styles.inquiryStatPending}`}>
            <span>Pending</span>
            <strong>{inquiryCounts?.pending ?? "—"}</strong>
          </article>
          <article className={`${styles.inquiryStat} ${styles.inquiryStatClosed}`}>
            <span>Closed</span>
            <strong>{inquiryCounts?.closed ?? "—"}</strong>
          </article>
        </section>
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
              disabled={isLoadingInquiries || Boolean(savingInquiryId || deletingInquiryId)}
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
                const isDeleting = deletingInquiryId === inquiry.id;
                const isMutating = Boolean(savingInquiryId || deletingInquiryId);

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
                          disabled={isMutating}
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
                        disabled={isMutating || selectedStatus === currentStatus}
                        onClick={() => updateInquiryStatus(inquiry)}
                      >
                        {isSaving ? "Saving..." : "Save status"}
                      </button>
                      <button
                        className={styles.inquiryDeleteButton}
                        type="button"
                        aria-label={`Delete closed inquiry from ${inquiry.name}`}
                        title={currentStatus === "resolved" ? "Delete closed inquiry" : "Close inquiry before deleting"}
                        disabled={currentStatus !== "resolved" || isMutating}
                        onClick={() => deleteInquiry(inquiry)}
                      >
                        {isDeleting ? "Deleting..." : "Delete"}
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
