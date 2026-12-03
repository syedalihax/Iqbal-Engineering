import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import appData from "@data/app.json";
import { getProjectsData } from "@library/projects";
import { getSortedServicesData } from "@library/services";
import styles from "../../styles/admin.module.scss";
const {
  INQUIRY_STATUSES,
  getInquiryStatusLabel,
  normalizeInquiryStatus
} = require("@library/inquiry-status");

const navigation = [
  { label: "Dashboard", href: "#overview", icon: "overview", active: true },
  { label: "Inquiries", href: "#inquiries", icon: "inquiries" },
  { label: "Projects", href: "#projects", icon: "projects" },
  { label: "Services", href: "#services", icon: "services" }
];

const iconPaths = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  inquiries: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
  projects: <><path d="M3 7h18v13H3z" /><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" /></>,
  services: <><path d="m12 3 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" /><path d="M5 21h14" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  inbox: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 13h5l2 3h4l2-3h5" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>
};

const EMPTY_PROJECT = {
  title: "",
  short: "",
  location: "",
  category: "",
  description: "",
  image: "",
  imagePublicId: ""
};

function Icon({ name, className }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

function AdminDashboard({ projects, services }) {
  const [projectList, setProjectList] = useState(projects);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginStatus, setLoginStatus] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [projectStatus, setProjectStatus] = useState("");
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [inquiries, setInquiries] = useState(null);
  const [inquiryFeedback, setInquiryFeedback] = useState("");
  const [inquiryStatusDrafts, setInquiryStatusDrafts] = useState({});
  const [savingInquiryId, setSavingInquiryId] = useState("");
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(false);

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setIsLoggingIn(true);
    setLoginStatus("");

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not sign in.");
      }

      setLoginPassword("");
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Could not sign in to admin dashboard:", error);
      setLoginStatus(error.message || "Could not sign in.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      const response = await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin"
      });
      if (!response.ok) {
        throw new Error("Could not sign out.");
      }

      setInquiries(null);
      setIsAuthenticated(false);
      setInquiryFeedback("");
      setLoginStatus("");
    } catch (error) {
      console.error("Could not sign out of admin dashboard:", error);
      setInquiryFeedback(error.message || "Could not sign out.");
    }
  };

  const refreshProjects = async () => {
    const response = await fetch("/api/projects");
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Could not load projects.");
    }
    setProjectList(result);
  };

  const openNewProjectForm = () => {
    setEditingId("");
    setProjectForm(EMPTY_PROJECT);
    setProjectStatus("");
    setEditorOpen(true);
  };

  const openEditProjectForm = (project) => {
    setEditingId(project.id);
    setProjectForm({
      title: project.title || "",
      short: project.short || "",
      location: project.location || "",
      category: project.category || "",
      description: project.description || "",
      image: project.image || "",
      imagePublicId: project.imagePublicId || ""
    });
    setProjectStatus("");
    setEditorOpen(true);
  };

  const handleProjectChange = (event) => {
    const { name, value } = event.target;
    setProjectForm((current) => ({ ...current, [name]: value }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setProjectStatus("Choose a JPG, PNG, or WebP image smaller than 10 MB.");
      event.target.value = "";
      return;
    }
    setIsUploadingImage(true);
    setProjectStatus("");
    try {
      const signatureResponse = await fetch("/api/cloudinary/signature", {
        method: "POST",
        credentials: "same-origin"
      });
      const signature = await signatureResponse.json();
      if (!signatureResponse.ok) {
        throw new Error(signature.error || "Could not prepare image upload.");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signature.apiKey);
      formData.append("timestamp", String(signature.timestamp));
      formData.append("folder", signature.folder);
      formData.append("public_id", signature.publicId);
      formData.append("allowed_formats", signature.allowedFormats);
      formData.append("signature", signature.signature);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const upload = await uploadResponse.json();
      if (!uploadResponse.ok || !upload.secure_url || !upload.public_id) {
        throw new Error(upload.error?.message || "Cloudinary could not upload this image.");
      }

      setProjectForm((current) => ({
        ...current,
        image: upload.secure_url,
        imagePublicId: upload.public_id
      }));
      setProjectStatus("Image uploaded.");
    } catch (error) {
      console.error("Could not upload project image:", error);
      setProjectStatus(error.message || "Could not upload project image.");
    } finally {
      setIsUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleProjectSubmit = async (event) => {
    event.preventDefault();

    setIsSavingProject(true);
    setProjectStatus("");
    try {
      const response = await fetch(
        editingId ? `/api/projects/${encodeURIComponent(editingId)}` : "/api/projects",
        {
          method: editingId ? "PUT" : "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(projectForm)
        }
      );
      const result = await response.json();
      if (!response.ok && !result.saved) {
        throw new Error(result.error || "Could not save this project.");
      }

      await refreshProjects();
      setEditorOpen(false);
      setProjectStatus(result.error || (editingId ? "Project updated." : "Project added."));
    } catch (error) {
      console.error("Could not save project:", error);
      setProjectStatus(error.message || "Could not save this project.");
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleProjectDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}" from the website?`)) return;

    setProjectStatus("");
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      const result = await response.json();
      if (!response.ok && !result.deleted) {
        throw new Error(result.error || "Could not delete this project.");
      }

      await refreshProjects();
      setProjectStatus(result.error || "Project deleted.");
    } catch (error) {
      console.error("Could not delete project:", error);
      setProjectStatus(error.message || "Could not delete this project.");
    }
  };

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
          setIsAuthenticated(false);
          setInquiries(null);
          setLoginStatus("Your admin session expired. Please sign in again.");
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
  }, []);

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
          setIsAuthenticated(false);
          setInquiries(null);
          setLoginStatus("Your admin session expired. Please sign in again.");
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

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch("/api/admin/session", {
          credentials: "same-origin"
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not check admin session.");
        }
        if (active) {
          setIsAuthenticated(result.authenticated);
        }
      } catch (error) {
        if (active) {
          setLoginStatus(error.message || "Could not check admin session.");
        }
      } finally {
        if (active) {
          setIsCheckingSession(false);
        }
      }
    };

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadInquiries();
    }
  }, [isAuthenticated, loadInquiries]);

  const pageHead = (
    <Head>
      <title>Admin dashboard | {appData.settings.siteName}</title>
      <meta name="robots" content="noindex,nofollow" />
      <meta name="description" content="Website administration." />
    </Head>
  );

  if (isCheckingSession) {
    return (
      <>
        {pageHead}
        <main className={styles.loginPage}>
          <p className={styles.loginStatus} role="status">Checking admin session...</p>
        </main>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        {pageHead}
        <main className={styles.loginPage}>
          <section className={styles.loginCard}>
            <Link className={styles.loginBrand} href="/" aria-label={`${appData.settings.siteName} home`}>
              <Image src={appData.header.logo.image} alt="" width={48} height={48} priority />
              <span>
                <strong>Wajid Iqbal</strong>
                <small>ENGINEERING</small>
              </span>
            </Link>
            <p className={styles.loginEyebrow}>Admin portal</p>
            <h1>Sign in</h1>
            <p className={styles.loginDescription}>Enter the admin password to manage projects and view inquiries.</p>
            <form className={styles.loginForm} onSubmit={handleAdminLogin}>
              <label className={styles.loginField} htmlFor="admin-password">Admin password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                required
              />
              <button className={styles.loginButton} type="submit" disabled={isLoggingIn}>
                {isLoggingIn ? "Signing in..." : "Sign in"}
              </button>
              {loginStatus && <p className={styles.loginStatus} role="alert">{loginStatus}</p>}
            </form>
            <Link className={styles.loginBackLink} href="/">Back to website</Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      {pageHead}
      <div className={styles.shell} id="overview">
        <aside className={styles.sidebar}>
          <Link className={styles.brand} href="/" aria-label={`${appData.settings.siteName} home`}>
            <Image src={appData.header.logo.image} alt="" width={48} height={48} priority />
            <span>
              <strong>Wajid Iqbal</strong>
              <small>ENGINEERING</small>
            </span>
          </Link>

          <nav aria-label="Admin navigation" className={styles.navigation}>
            {navigation.map((item) => (
              <a
                className={`${styles.navLink} ${item.active ? styles.navLinkActive : ""}`}
                href={item.href}
                key={item.label}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
          <div className={styles.sidebarBottom}>
            <Link className={styles.siteLink} href="/">
              View website <Icon name="arrow" />
            </Link>
          </div>
        </aside>

        <main className={styles.main}>
          <header className={styles.topbar}>
            <div className={styles.breadcrumb}><strong>Dashboard</strong></div>
            <button className={styles.textButton} type="button" onClick={handleAdminLogout}>
              Log out
            </button>
          </header>

          <div className={styles.content}>
            <section className={styles.stats} aria-label="Website summary">
              <article className={styles.statCard} id="services">
                <div className={styles.statTop}><span>Portfolio projects</span><span className={styles.statIcon}><Icon name="projects" /></span></div>
                <strong className={styles.statValue}>{projectList.length}</strong>
              </article>
              <article className={styles.statCard}>
                <div className={styles.statTop}><span>Services</span><span className={`${styles.statIcon} ${styles.statIconYellow}`}><Icon name="services" /></span></div>
                <strong className={styles.statValue}>{services.length}</strong>
              </article>
              <article className={`${styles.statCard} ${styles.inboxStat}`}>
                <div className={styles.statTop}><span>Inquiries</span><span className={`${styles.statIcon} ${styles.statIconMuted}`}><Icon name="inquiries" /></span></div>
                <strong className={styles.inboxValue}>{inquiries ? inquiries.length : "—"}</strong>
              </article>
            </section>

            <section className={styles.lowerGrid}>
              <article className={`${styles.panel} ${styles.projectsPanel}`} id="projects">
                <div className={styles.panelHeader}>
                  <div><h2>Project portfolio</h2><p>Latest projects from the website.</p></div>
                  <div className={styles.projectTools}>
                    <button className={styles.actionButton} type="button" onClick={openNewProjectForm}>
                      Add project
                    </button>
                  </div>
                </div>
                <div className={styles.projectList}>
                  {projectList.map((project) => (
                    <div className={styles.projectRow} key={project.id}>
                      <Link href={`/projects/${project.id}`} className={styles.projectPreview}>
                        <Image src={project.image} alt="" width={76} height={62} className={styles.projectImage} />
                      </Link>
                      <span className={styles.projectDetails}>
                        <Link href={`/projects/${project.id}`}><strong>{project.title}</strong></Link>
                        <small>{project.category}</small>
                      </span>
                      <span className={styles.projectLocation}><Icon name="location" />{project.location}</span>
                      <div className={styles.projectActions}>
                        <button type="button" aria-label={`Edit ${project.title}`} onClick={() => openEditProjectForm(project)}>
                          <Icon name="edit" />
                        </button>
                        <button type="button" aria-label={`Delete ${project.title}`} onClick={() => handleProjectDelete(project)}>
                          <Icon name="trash" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {editorOpen && (
                  <form className={styles.projectForm} onSubmit={handleProjectSubmit}>
                    <h3>{editingId ? "Edit project" : "Add project"}</h3>
                    <div className={styles.formGrid}>
                      <label>Project name
                        <input name="title" value={projectForm.title} onChange={handleProjectChange} maxLength="120" required />
                      </label>
                      <label>Category
                        <input name="category" value={projectForm.category} onChange={handleProjectChange} maxLength="100" required />
                      </label>
                      <label>Location
                        <input name="location" value={projectForm.location} onChange={handleProjectChange} maxLength="120" required />
                      </label>
                      <label>Short description
                        <input name="short" value={projectForm.short} onChange={handleProjectChange} maxLength="240" required />
                      </label>
                      <label className={styles.formWide}>Project details
                        <textarea name="description" value={projectForm.description} onChange={handleProjectChange} maxLength="5000" rows="4" />
                      </label>
                      <label className={styles.formWide}>Project image (JPG, PNG, WebP; up to 10 MB)
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={isUploadingImage} />
                      </label>
                    </div>
                    {projectForm.image && (
                      <div className={styles.imagePreview}>
                        <Image src={projectForm.image} alt="Selected project" width={120} height={84} unoptimized />
                        <span>{projectForm.imagePublicId ? "Cloudinary image ready" : "Current website image"}</span>
                      </div>
                    )}
                    <div className={styles.formActions}>
                      <button className={styles.actionButton} type="submit" disabled={isSavingProject || isUploadingImage}>
                        {isSavingProject ? "Saving..." : "Save project"}
                      </button>
                      <button className={styles.cancelButton} type="button" onClick={() => setEditorOpen(false)}>
                        Cancel
                      </button>
                    </div>
                    <p className={styles.formStatus} role="status">{projectStatus}</p>
                  </form>
                )}
                {!editorOpen && projectStatus && <p className={styles.formStatus} role="status">{projectStatus}</p>}
              </article>

              <article className={`${styles.panel} ${styles.inquiriesPanel}`} id="inquiries">
                <div className={styles.panelHeader}>
                  <div><h2>Inquiries</h2><p>Contact form submissions.</p></div>
                  <button className={styles.textButton} type="button" onClick={loadInquiries} disabled={isLoadingInquiries || Boolean(savingInquiryId)}>
                    {isLoadingInquiries ? "Loading..." : inquiries ? "Refresh" : "Load inquiries"}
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
                    <span className={styles.emptyIcon}><Icon name="inbox" /></span>
                    <h3>{isLoadingInquiries ? "Loading inquiries" : inquiries ? "No inquiries yet" : "Inquiries unavailable"}</h3>
                    <p>
                      {isLoadingInquiries
                        ? "Please wait while saved contact messages load."
                        : inquiries
                          ? "New contact form submissions will appear here."
                          : "Use the button above to try loading contact messages again."}
                    </p>
                  </div>
                )}
              </article>
            </section>

            <footer className={styles.footer}>
              <span>Copyright {new Date().getFullYear()} {appData.settings.siteName}</span>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}

export async function getServerSideProps() {
  const projects = await getProjectsData();
  const services = getSortedServicesData();

  return { props: { projects, services } };
}

export default AdminDashboard;
