import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import appData from "@data/app.json";
import styles from "../../styles/admin.module.scss";

const navigation = [
  { label: "Overview", href: "/admin", icon: "overview" },
  { label: "Inquiries", href: "/admin/inquiries", icon: "inquiries" },
  { label: "Projects", href: "/admin/projects", icon: "projects" },
  { label: "Services", href: "/admin/services", icon: "services" }
];

const iconPaths = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  inquiries: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
  projects: <><path d="M3 7h18v13H3z" /><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" /></>,
  services: <><path d="m12 3 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" /><path d="M5 21h14" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>
};

const AdminSessionContext = createContext({ expireSession: () => {} });

export function useAdminSession() {
  return useContext(AdminSessionContext);
}

function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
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

export default function AdminShell({ title, children }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginStatus, setLoginStatus] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [logoutStatus, setLogoutStatus] = useState("");

  const expireSession = useCallback((message = "Your admin session expired. Please sign in again.") => {
    setIsAuthenticated(false);
    setLoginStatus(message);
  }, []);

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

  const handleLogin = async (event) => {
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

  const handleLogout = async () => {
    setLogoutStatus("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin"
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not sign out.");
      }
      setIsAuthenticated(false);
      setLoginPassword("");
    } catch (error) {
      console.error("Could not sign out of admin dashboard:", error);
      setLogoutStatus(error.message || "Could not sign out.");
    }
  };

  const pageHead = (
    <Head>
      <title>{title} | Admin dashboard | {appData.settings.siteName}</title>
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
            <p className={styles.loginDescription}>Enter the admin password to manage the website.</p>
            <form className={styles.loginForm} onSubmit={handleLogin}>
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
      <AdminSessionContext.Provider value={{ expireSession }}>
        <div className={styles.shell}>
          <aside className={styles.sidebar}>
            <Link className={styles.brand} href="/" aria-label={`${appData.settings.siteName} home`}>
              <Image src={appData.header.logo.image} alt="" width={48} height={48} priority />
              <span>
                <strong>Wajid Iqbal</strong>
                <small>ENGINEERING</small>
              </span>
            </Link>

            <nav aria-label="Admin navigation" className={styles.navigation}>
              {navigation.map((item) => {
                const active = router.pathname === item.href;
                return (
                  <Link
                    className={`${styles.navLink} ${item.href === "/admin" ? styles.navOverview : ""} ${active ? styles.navLinkActive : ""}`}
                    href={item.href}
                    key={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className={styles.sidebarBottom}>
              <Link className={styles.siteLink} href="/">
                View website <Icon name="arrow" />
              </Link>
            </div>
          </aside>

          <main className={styles.main}>
            <header className={styles.topbar}>
              <div className={styles.breadcrumb}><strong>{title}</strong></div>
              <div className={styles.topbarActions}>
                <Link className={`${styles.siteLink} ${styles.mobileSiteLink}`} href="/">
                  View website <Icon name="arrow" />
                </Link>
                <button className={styles.textButton} type="button" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            </header>
            {logoutStatus && <p className={styles.adminNotice} role="alert">{logoutStatus}</p>}
            {children}
          </main>
        </div>
      </AdminSessionContext.Provider>
    </>
  );
}
