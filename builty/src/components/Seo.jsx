import Head from "next/head";
import appData from "@data/app.json";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://iqbal-engineering.vercel.app").replace(/\/+$/, "");
const defaultDescription =
  "Licensed engineering and construction services in Karachi, backed by more than 20 years of experience.";
const socialImage = `${siteUrl}/images/projects/civil-foundation.webp`;

const Seo = ({ title, description = defaultDescription, path = "/", localBusiness = false }) => {
  const pageTitle = title
    ? `${title} | ${appData.settings.siteName}`
    : appData.settings.siteName;
  const canonicalUrl = `${siteUrl}${path}`;
  const businessSchema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: appData.settings.siteName,
    url: siteUrl,
    image: socialImage,
    telephone: "+923000288366",
    email: "Wajidiqbal&engineering66@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Street No. 2, Near Chase Up, Hassan Square",
      addressLocality: "Karachi",
      addressRegion: "Sindh",
      addressCountry: "PK"
    },
    areaServed: {
      "@type": "City",
      name: "Karachi"
    }
  };

  return (
    <Head>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index,follow" />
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
