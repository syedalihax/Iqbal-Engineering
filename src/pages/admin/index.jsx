import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AdminShell, { useAdminSession } from "@components/admin/AdminShell";
import { getProjectsData } from "@library/projects";
import { getServicesData } from "@library/services";
import styles from "../../styles/admin.module.scss";

function AdminOverviewContent({ projectCount, serviceCount }) {
  const { expireSession } = useAdminSession();
  const [inquiryCount, setInquiryCount] = useState(null);
  const [inquiryError, setInquiryError] = useState("");

  const loadInquiryCount = useCallback(async () => {
    setInquiryError("");
    try {
      const response = await fetch("/api/inquiries", {
        credentials: "same-origin"
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not load inquiry count.");
      }
      setInquiryCount(result.length);
    } catch (error) {
      console.error("Could not load inquiry count:", error);
      setInquiryError(error.message || "Could not load inquiry count.");
    }
  }, [expireSession]);

  useEffect(() => {
    loadInquiryCount();
  }, [loadInquiryCount]);

  return (
    <div className={styles.content}>
        <section className={styles.overviewIntro}>
          <h1>Website overview</h1>
          <p>Choose a section to manage your inquiries and website content.</p>
        </section>
        {inquiryError && <p className={styles.inquiryStatus} role="status">{inquiryError}</p>}
        <section className={styles.overviewGrid} aria-label="Admin sections">
          <Link className={`${styles.overviewCard} ${styles.overviewCardInquiries}`} href="/admin/inquiries">
            <span className={styles.overviewCardLabel}>Inquiries</span>
            <strong className={styles.overviewCardValue}>
              {inquiryCount === null ? "—" : inquiryCount === 100 ? "100+" : inquiryCount}
            </strong>
            <span className={styles.overviewCardDescription}>Review messages and update their status.</span>
            <span className={styles.overviewCardAction}>Open inquiries <span aria-hidden="true">→</span></span>
          </Link>
          <Link className={`${styles.overviewCard} ${styles.overviewCardProjects}`} href="/admin/projects">
            <span className={styles.overviewCardLabel}>Projects</span>
            <strong className={styles.overviewCardValue}>{projectCount}</strong>
            <span className={styles.overviewCardDescription}>Add, edit, or remove portfolio projects.</span>
            <span className={styles.overviewCardAction}>Manage projects <span aria-hidden="true">→</span></span>
          </Link>
          <Link className={`${styles.overviewCard} ${styles.overviewCardServices}`} href="/admin/services">
            <span className={styles.overviewCardLabel}>Services</span>
            <strong className={styles.overviewCardValue}>{serviceCount}</strong>
            <span className={styles.overviewCardDescription}>Update the services shown across the website.</span>
            <span className={styles.overviewCardAction}>Manage services <span aria-hidden="true">→</span></span>
          </Link>
        </section>
    </div>
  );
}

function AdminOverview(props) {
  return (
    <AdminShell title="Overview">
      <AdminOverviewContent {...props} />
    </AdminShell>
  );
}

export async function getServerSideProps() {
  const [projects, services] = await Promise.all([
    getProjectsData(),
    getServicesData()
  ]);
  return {
    props: {
      projectCount: projects.length,
      serviceCount: services.length
    }
  };
}

export default AdminOverview;
