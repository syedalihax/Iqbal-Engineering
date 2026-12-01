import Head from "next/head";
import appData from "@data/app.json";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://iqbal-engineering.vercel.app").replace(/\/+$/, "");
const defaultDescription =
  "Construction and engineering services for residential, commercial, and civil projects in Karachi.";
const socialImage = `${siteUrl}/images/projects/civil-foundation.webp`;

const Seo = ({ title, description = defaultDescription, path = "/", localBusiness = false }) => {
  const pageTitle = title
    ? `${title} | ${appData.settings.siteName}`
    : appData.settings.siteName;
  const canonicalUrl = `${siteUrl}${path}`;
  const isPreview = process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";
  const businessSchema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: appData.settings.siteName,
    url: siteUrl,
    image: socialImage,
    areaServed: {
      "@type": "City",
      name: "Karachi"
    }
  };

  return (
    <Head>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={isPreview ? "noindex,nofollow" : "index,follow"} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={appData.settings.siteName} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:locale" content="en_PK" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={socialImage} />
      {localBusiness && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }}
        />
      )}
    </Head>
  );
};

export default Seo;
