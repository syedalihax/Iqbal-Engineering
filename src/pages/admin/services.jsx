import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import AdminShell, { useAdminSession } from "@components/admin/AdminShell";
import { getServicesData } from "@library/services";
import styles from "../../styles/admin.module.scss";

const EMPTY_SERVICE = {
  title: "",
  short: "",
  image: "",
  description: ""
};

function ServicesAdminContent({ services }) {
  const { expireSession } = useAdminSession();
  const [serviceList, setServiceList] = useState(services);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const [serviceFeedback, setServiceFeedback] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const refreshServices = async () => {
    const response = await fetch("/api/services", { credentials: "same-origin" });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        expireSession();
      }
      throw new Error(result.error || "Could not load services.");
    }
    setServiceList(result);
  };

  const openNewServiceForm = () => {
    setEditingId("");
    setServiceForm(EMPTY_SERVICE);
    setServiceFeedback("");
    setEditorOpen(true);
  };

  const openEditServiceForm = (service) => {
    setEditingId(service.id);
    setServiceForm({
      title: service.title || "",
      short: service.short || "",
      image: service.image || "",
      description: service.description || ""
    });
    setServiceFeedback("");
    setEditorOpen(true);
  };

  const handleServiceChange = (event) => {
    const { name, value } = event.target;
    setServiceForm((current) => ({ ...current, [name]: value }));
  };

  const handleServiceSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setServiceFeedback("");

    try {
      const response = await fetch(
        editingId ? `/api/services/${encodeURIComponent(editingId)}` : "/api/services",
        {
          method: editingId ? "PUT" : "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(serviceForm)
        }
      );
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not save this service.");
      }

      await refreshServices();
      setEditorOpen(false);
      setServiceFeedback(editingId ? "Service updated." : "Service added.");
    } catch (error) {
      console.error("Could not save service:", error);
      setServiceFeedback(error.message || "Could not save this service.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleServiceDelete = async (service) => {
    if (!window.confirm(`Remove "${service.title}" from the website?`)) return;

    setServiceFeedback("");
    try {
      const response = await fetch(`/api/services/${encodeURIComponent(service.id)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not delete this service.");
      }

      await refreshServices();
      setServiceFeedback("Service removed from the website.");
    } catch (error) {
      console.error("Could not delete service:", error);
      setServiceFeedback(error.message || "Could not delete this service.");
    }
  };

  return (
    <div className={styles.content}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Website services</h2>
              <p>Changes appear on the home page and the services pages.</p>
            </div>
            <button className={styles.actionButton} type="button" onClick={openNewServiceForm}>
              Add service
            </button>
          </div>
          {serviceFeedback && <p className={styles.formStatus} role="status">{serviceFeedback}</p>}
          <div className={styles.serviceAdminList}>
            {serviceList.map((service) => (
              <article className={styles.serviceAdminRow} key={service.id}>
                <Image
                  src={service.image}
                  alt=""
                  width={54}
                  height={54}
                  unoptimized
                  className={styles.serviceAdminImage}
                />
                <div className={styles.serviceAdminDetails}>
                  <Link href={`/services/${service.id}`} target="_blank" rel="noreferrer">
                    <strong>{service.title}</strong>
                  </Link>
                  <p>{service.short}</p>
                </div>
                <div className={styles.projectActions}>
                  <button type="button" aria-label={`Edit ${service.title}`} onClick={() => openEditServiceForm(service)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                    </svg>
                  </button>
                  <button type="button" aria-label={`Delete ${service.title}`} onClick={() => handleServiceDelete(service)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                    </svg>
                  </button>
                </div>
              </article>
            ))}
            {!serviceList.length && <p className={styles.formStatus}>No services yet. Add your first service.</p>}
          </div>

          {editorOpen && (
            <form className={styles.projectForm} onSubmit={handleServiceSubmit}>
              <h3>{editingId ? "Edit service" : "Add service"}</h3>
              <div className={styles.formGrid}>
                <label>Service name
                  <input name="title" value={serviceForm.title} onChange={handleServiceChange} maxLength="120" required />
                </label>
                <label className={styles.formWide}>Short description
                  <input name="short" value={serviceForm.short} onChange={handleServiceChange} maxLength="240" required />
                </label>
                <label className={styles.formWide}>Image path or Cloudinary URL
                  <input
                    name="image"
                    value={serviceForm.image}
                    onChange={handleServiceChange}
                    maxLength="2048"
                    placeholder="/images/services/service-1.svg"
                    required
                  />
                </label>
                <label className={styles.formWide}>Detailed service page text
                  <textarea
                    name="description"
                    value={serviceForm.description}
                    onChange={handleServiceChange}
                    maxLength="5000"
                    rows="5"
                    placeholder="Leave blank to keep the default service page text"
                  />
                </label>
              </div>
              <p className={styles.serviceFormHint}>
                Use an existing public image path starting with /images/ or an image URL from this Cloudinary account. Entered detail text replaces the default copy on the service page.
              </p>
              {serviceForm.image && (
                <div className={styles.imagePreview}>
                  <Image src={serviceForm.image} alt="Service preview" width={72} height={72} unoptimized />
                  <span>Service image preview</span>
                </div>
              )}
              <div className={styles.formActions}>
                <button className={styles.actionButton} type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save service"}
                </button>
                <button className={styles.cancelButton} type="button" onClick={() => setEditorOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
    </div>
  );
}

function ServicesAdmin({ services }) {
  return (
    <AdminShell title="Services">
      <ServicesAdminContent services={services} />
    </AdminShell>
  );
}

export async function getServerSideProps() {
  const services = await getServicesData();
  return { props: { services } };
}

export default ServicesAdmin;
