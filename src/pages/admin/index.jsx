import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import appData from "@data/app.json";
import { getSortedProjectsData } from "@library/projects";
import { getSortedServicesData } from "@library/services";
import styles from "../../styles/admin.module.scss";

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
  inbox: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 13h5l2 3h4l2-3h5" /></>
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
  return (
    <>
      <Head>
        <title>Admin dashboard | {appData.settings.siteName}</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="description" content="Website administration." />
      </Head>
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
          </header>

          <div className={styles.content}>
            <section className={styles.stats} aria-label="Website summary">
              <article className={styles.statCard} id="services">
                <div className={styles.statTop}><span>Portfolio projects</span><span className={styles.statIcon}><Icon name="projects" /></span></div>
                <strong className={styles.statValue}>{projects.length}</strong>
              </article>
              <article className={styles.statCard}>
                <div className={styles.statTop}><span>Services</span><span className={`${styles.statIcon} ${styles.statIconYellow}`}><Icon name="services" /></span></div>
                <strong className={styles.statValue}>{services.length}</strong>
              </article>
              <article className={`${styles.statCard} ${styles.inboxStat}`}>
                <div className={styles.statTop}><span>Inquiries</span><span className={`${styles.statIcon} ${styles.statIconMuted}`}><Icon name="inquiries" /></span></div>
                <strong className={styles.inboxValue}>WhatsApp</strong>
              </article>
            </section>

            <section className={styles.lowerGrid}>
              <article className={`${styles.panel} ${styles.projectsPanel}`} id="projects">
                <div className={styles.panelHeader}>
                  <div><h2>Project portfolio</h2><p>Latest projects from the website.</p></div>
                  <Link href="/projects" className={styles.textLink}>View all <Icon name="arrow" /></Link>
                </div>
                <div className={styles.projectList}>
                  {projects.map((project) => (
                    <Link href={`/projects/${project.id}`} className={styles.projectRow} key={project.id}>
                      <Image src={project.image} alt="" width={76} height={62} className={styles.projectImage} />
                      <span className={styles.projectDetails}>
                        <strong>{project.title}</strong>
                        <small>{project.category}</small>
                      </span>
                      <span className={styles.projectLocation}><Icon name="location" />{project.location}</span>
                      <Icon name="chevron" className={styles.projectChevron} />
                    </Link>
                  ))}
                </div>
              </article>

              <article className={`${styles.panel} ${styles.inquiriesPanel}`} id="inquiries">
                <div className={styles.panelHeader}>
                  <div><h2>Inquiries</h2><p>Contact messages are handled in WhatsApp.</p></div>
                </div>
                <div className={styles.emptyState}>
                  <span className={styles.emptyIcon}><Icon name="inbox" /></span>
                  <h3>No saved inquiries</h3>
                  <p>Messages from the website contact form open in WhatsApp and are not stored here.</p>
                </div>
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
  const allProjects = getSortedProjectsData();
  const projects = allProjects.slice(-4).reverse();
  const services = getSortedServicesData();

  return { props: { projects, services } };
}

export default AdminDashboard;
