import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AdminShell, { useAdminSession } from "@components/admin/AdminShell";
import { getProjectsData } from "@library/projects";
import styles from "../../styles/admin.module.scss";

const MAX_PROJECT_IMAGES = 20;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const EMPTY_PROJECT = {
  title: "",
  short: "",
  location: "",
  category: "",
  description: "",
  image: "",
  imagePublicId: "",
  images: [],
  fallbackImage: "",
  fallbackImagePublicId: ""
};

function getProjectImages(project) {
  if (Array.isArray(project.images) && project.images.length) {
    return project.images.map((image) => ({ ...image }));
  }
  if (project.image && project.imagePublicId) {
    return [{
      url: project.image,
      publicId: project.imagePublicId,
      alt: project.title ? `${project.title} project image` : ""
    }];
  }
  return [];
}

function getFileKey(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function uploadImageToCloudinary(file, signature, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signature.apiKey);
    formData.append("timestamp", String(signature.timestamp));
    formData.append("folder", signature.folder);
    formData.append("public_id", signature.publicId);
    formData.append("allowed_formats", signature.allowedFormats);
    formData.append("signature", signature.signature);

    request.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`
    );
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        onProgress(event.loaded / event.total);
      }
    });
    request.addEventListener("load", () => {
      let result;
      try {
        result = JSON.parse(request.responseText);
      } catch {
        reject(new Error("Cloudinary returned an invalid upload response."));
        return;
      }
      if (
        !result ||
        typeof result !== "object" ||
        request.status < 200 ||
        request.status >= 300 ||
        !result.secure_url ||
        !result.public_id
      ) {
        reject(new Error(result.error?.message || "Cloudinary could not upload this image."));
        return;
      }
      resolve(result);
    });
    request.addEventListener("error", () => {
      reject(new Error("A network error interrupted the image upload."));
    });
    request.send(formData);
  });
}

function ProjectsAdminContent({ projects }) {
  const { expireSession } = useAdminSession();
  const [projectList, setProjectList] = useState(projects);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [projectStatus, setProjectStatus] = useState("");
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
<<<<<<< HEAD
  const [uploadProgress, setUploadProgress] = useState(null);
=======
  const projectDialogRef = useRef(null);
  const isProjectBusyRef = useRef(false);

  useEffect(() => {
    isProjectBusyRef.current = isSavingProject || isUploadingImage;
  }, [isSavingProject, isUploadingImage]);

  useEffect(() => {
    if (!editorOpen) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    projectDialogRef.current?.querySelector("input:not([type='file'])")?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isProjectBusyRef.current) {
        setEditorOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [editorOpen]);
>>>>>>> ac181def0959f4880db193921b6d05c133500b55

  const refreshProjects = async () => {
    const response = await fetch("/api/projects", { credentials: "same-origin" });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        expireSession();
      }
      throw new Error(result.error || "Could not load projects.");
    }
    setProjectList(result);
  };

  const openNewProjectForm = () => {
    setEditingId("");
    setProjectForm({ ...EMPTY_PROJECT, images: [] });
    setProjectStatus("");
    setUploadProgress(null);
    setEditorOpen(true);
  };

  const openEditProjectForm = (project) => {
    const images = getProjectImages(project);
    setEditingId(project.id);
    setProjectForm({
      title: project.title || "",
      short: project.short || "",
      location: project.location || "",
      category: project.category || "",
      description: project.description || "",
      image: images[0]?.url || project.image || "",
      imagePublicId: images[0]?.publicId || project.imagePublicId || "",
      images,
      fallbackImage: images.length ? "" : project.image || "",
      fallbackImagePublicId: images.length ? "" : project.imagePublicId || ""
    });
    setProjectStatus("");
    setUploadProgress(null);
    setEditorOpen(true);
  };

  const handleProjectChange = (event) => {
    const { name, value } = event.target;
    setProjectForm((current) => ({ ...current, [name]: value }));
  };

  const closeProjectEditor = () => {
    if (!isSavingProject && !isUploadingImage) {
      setEditorOpen(false);
    }
  };

  const handleModalBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      closeProjectEditor();
    }
  };

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const invalidFile = files.find((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const acceptedExtension = ["jpg", "jpeg", "png", "webp"].includes(extension);
      return (
        (!ACCEPTED_IMAGE_TYPES.has(file.type) && !acceptedExtension) ||
        file.size > MAX_IMAGE_SIZE
      );
    });
    if (invalidFile) {
      setProjectStatus(`${invalidFile.name} must be a JPG, JPEG, PNG, or WebP image up to 10 MB.`);
      return;
    }

    const seenKeys = new Set();
    const newFiles = files.filter((file) => {
      const fileKey = getFileKey(file);
      if (seenKeys.has(fileKey) || projectForm.images.some((image) => image.uploadKey === fileKey)) {
        return false;
      }
      seenKeys.add(fileKey);
      return true;
    });
    if (!newFiles.length) {
      setProjectStatus("Those images have already been selected.");
      return;
    }

    const availableSlots = MAX_PROJECT_IMAGES - projectForm.images.length;
    if (newFiles.length > availableSlots) {
      setProjectStatus(`A project can have at most ${MAX_PROJECT_IMAGES} images.`);
      return;
    }

    setIsUploadingImage(true);
    setProjectStatus("");
    setUploadProgress({ completed: 0, total: newFiles.length, percent: 0, name: newFiles[0].name });
    let uploadedCount = 0;
    try {
      for (let index = 0; index < newFiles.length; index += 1) {
        const file = newFiles[index];
        setUploadProgress({ completed: index, total: newFiles.length, percent: 0, name: file.name });

        const signatureResponse = await fetch("/api/cloudinary/signature", {
          method: "POST",
          credentials: "same-origin"
        });
        const signature = await signatureResponse.json();
        if (!signatureResponse.ok) {
          if (signatureResponse.status === 401) {
            expireSession();
          }
          throw new Error(signature.error || `Could not prepare ${file.name} for upload.`);
        }

        const upload = await uploadImageToCloudinary(file, signature, (fileProgress) => {
          const percent = Math.round(((index + fileProgress) / newFiles.length) * 100);
          setUploadProgress({ completed: index, total: newFiles.length, percent, name: file.name });
        });
        const uploadedImage = {
          url: upload.secure_url,
          publicId: upload.public_id,
          alt: "",
          uploadKey: getFileKey(file)
        };
        setProjectForm((current) => {
          const images = [...current.images, uploadedImage];
          return {
            ...current,
            images,
            image: current.images.length ? current.image : uploadedImage.url,
            imagePublicId: current.images.length ? current.imagePublicId : uploadedImage.publicId
          };
        });
        uploadedCount += 1;
        setUploadProgress({
          completed: uploadedCount,
          total: newFiles.length,
          percent: Math.round((uploadedCount / newFiles.length) * 100),
          name: newFiles[index + 1]?.name || file.name
        });
      }
      setProjectStatus(`${uploadedCount} image${uploadedCount === 1 ? "" : "s"} uploaded successfully.`);
    } catch (error) {
      console.error("Could not upload project images:", error);
      setProjectStatus(
        uploadedCount
          ? `Uploaded ${uploadedCount} of ${newFiles.length} images. ${error.message || "The next image failed."}`
          : error.message || "Could not upload project images."
      );
    } finally {
      setIsUploadingImage(false);
      setUploadProgress(null);
    }
  };

  const handleSetPrimaryImage = (index) => {
    setProjectForm((current) => {
      const images = [...current.images];
      const [primaryImage] = images.splice(index, 1);
      images.unshift(primaryImage);
      return {
        ...current,
        images,
        image: primaryImage.url,
        imagePublicId: primaryImage.publicId
      };
    });
  };

  const handleRemoveImage = (index) => {
    setProjectForm((current) => {
      const images = current.images.filter((_, imageIndex) => imageIndex !== index);
      const primaryImage = images[0];
      return {
        ...current,
        images,
        image: primaryImage?.url || current.fallbackImage,
        imagePublicId: primaryImage?.publicId || current.fallbackImagePublicId
      };
    });
  };

  const handleProjectSubmit = async (event) => {
    event.preventDefault();
    if (isUploadingImage) return;
    setIsSavingProject(true);
    setProjectStatus("");

    try {
      const response = await fetch(
        editingId ? `/api/projects/${encodeURIComponent(editingId)}` : "/api/projects",
        {
          method: editingId ? "PUT" : "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...projectForm,
            images: projectForm.images.map(({ url, publicId, alt }) => ({ url, publicId, alt }))
          })
        }
      );
      const result = await response.json();
      if (!response.ok && !result.saved) {
        if (response.status === 401) {
          expireSession();
        }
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
        if (response.status === 401) {
          expireSession();
        }
        throw new Error(result.error || "Could not delete this project.");
      }

      await refreshProjects();
      setProjectStatus(result.error || "Project deleted.");
    } catch (error) {
      console.error("Could not delete project:", error);
      setProjectStatus(error.message || "Could not delete this project.");
    }
  };

  return (
    <div className={styles.content}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Project portfolio</h2>
              <p>Add, edit, or remove projects shown on the website.</p>
            </div>
            <button className={styles.actionButton} type="button" onClick={openNewProjectForm}>
              Add project
            </button>
          </div>
          <div className={styles.projectList}>
            {projectList.map((project) => (
              <div className={styles.projectRow} key={project.id}>
                <Link href={`/projects/${project.id}`} className={styles.projectPreview}>
                  <Image
                    src={project.images?.[0]?.url || project.image}
                    alt={project.title ? `${project.title} project thumbnail` : ""}
                    width={76}
                    height={62}
                    className={styles.projectImage}
                  />
                </Link>
                <span className={styles.projectDetails}>
                  <Link href={`/projects/${project.id}`}><strong>{project.title}</strong></Link>
                  <small>
                    {project.category}
                    {project.images?.length > 0 && ` · ${project.images.length} Images`}
                  </small>
                </span>
                <span className={styles.projectLocation}>{project.location}</span>
                <div className={styles.projectActions}>
                  <button type="button" aria-label={`Edit ${project.title}`} onClick={() => openEditProjectForm(project)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                    </svg>
                  </button>
                  <button type="button" aria-label={`Delete ${project.title}`} onClick={() => handleProjectDelete(project)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            {!projectList.length && <p className={styles.formStatus}>No projects yet. Add your first project.</p>}
          </div>

          {editorOpen && (
<<<<<<< HEAD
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
                <label className={styles.formWide}>Project images (JPG, JPEG, PNG, WebP; up to 10 MB each, maximum 20)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    multiple
                    onChange={handleImageUpload}
                    disabled={isUploadingImage || isSavingProject}
                  />
                </label>
              </div>
              {projectForm.images.length > 0 && (
                <div className={styles.projectImagePreviews}>
                  {projectForm.images.map((image, index) => (
                    <div className={`${styles.projectImageCard} ${index === 0 ? styles.projectImageCardPrimary : ""}`} key={image.publicId}>
                      <Image
                        src={image.url}
                        alt={image.alt || `${projectForm.title || "Project"} image ${index + 1}`}
                        width={120}
                        height={84}
                        unoptimized
                      />
                      <div className={styles.projectImageCardActions}>
                        {index === 0 ? (
                          <span className={styles.primaryImageLabel}>Primary image</span>
                        ) : (
                          <button type="button" onClick={() => handleSetPrimaryImage(index)}>
                            Set as primary
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove image ${index + 1}`}
                          onClick={() => handleRemoveImage(index)}
                          disabled={isUploadingImage || isSavingProject}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {projectForm.images.length === 0 && projectForm.image && (
                <div className={styles.imagePreview}>
                  <Image
                    src={projectForm.image}
                    alt={`${projectForm.title || "Project"} image`}
                    width={120}
                    height={84}
                    unoptimized
                  />
                  <span>{projectForm.imagePublicId ? "Cloudinary image ready" : "Current website image"}</span>
                </div>
              )}
              <div className={styles.formActions}>
                <button className={styles.actionButton} type="submit" disabled={isSavingProject || isUploadingImage}>
                  {isSavingProject ? "Saving..." : "Save project"}
                </button>
                <button className={styles.cancelButton} type="button" onClick={() => setEditorOpen(false)} disabled={isUploadingImage || isSavingProject}>
                  Cancel
                </button>
              </div>
              {uploadProgress && (
                <p className={styles.formStatus} role="status">
                  Uploading {uploadProgress.completed + 1} of {uploadProgress.total}: {uploadProgress.name} ({uploadProgress.percent}%)
                </p>
              )}
              {projectStatus && <p className={styles.formStatus} role="status">{projectStatus}</p>}
            </form>
=======
            <div className={styles.modalBackdrop} onMouseDown={handleModalBackdropMouseDown}>
              <section
                className={styles.projectModal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-editor-title"
                ref={projectDialogRef}
                tabIndex="-1"
              >
                <form className={`${styles.projectForm} ${styles.projectModalForm}`} onSubmit={handleProjectSubmit}>
                  <div className={styles.projectModalHeader}>
                    <h3 id="project-editor-title">{editingId ? "Edit project" : "Add project"}</h3>
                    <button
                      className={styles.modalCloseButton}
                      type="button"
                      aria-label="Close project editor"
                      onClick={closeProjectEditor}
                      disabled={isSavingProject || isUploadingImage}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>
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
                    <button
                      className={styles.cancelButton}
                      type="button"
                      onClick={closeProjectEditor}
                      disabled={isSavingProject || isUploadingImage}
                    >
                      Cancel
                    </button>
                  </div>
                  {projectStatus && <p className={styles.formStatus} role="status">{projectStatus}</p>}
                </form>
              </section>
            </div>
>>>>>>> ac181def0959f4880db193921b6d05c133500b55
          )}
          {!editorOpen && projectStatus && <p className={styles.formStatus} role="status">{projectStatus}</p>}
        </section>
    </div>
  );
}

function ProjectsAdmin({ projects }) {
  return (
    <AdminShell title="Projects">
      <ProjectsAdminContent projects={projects} />
    </AdminShell>
  );
}

export async function getServerSideProps() {
  const projects = await getProjectsData();
  return { props: { projects } };
}

export default ProjectsAdmin;
