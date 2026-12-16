// Feuille de style FontAwesome servie avec la page (avant globals.css pour
// pouvoir la surcharger). Sans elle, les icônes sans taille explicite
// s'affichent géantes : l'injection automatique au chargement ne se fait pas
// en production, on la coupe donc.
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import "../styles/globals.css";
import Head from "next/head";
import type { AppProps } from "next/app";

config.autoAddCss = false;

// Adresse publique du site : les aperçus de liens (LinkedIn, messageries)
// exigent des URL absolues.
const SITE_URL = "https://timothee-dray.vercel.app";
const OG_IMAGE = { path: "/portfolio/og-image.jpg", width: 1200, height: 630 };

const TITLE = "Timothée Dray · Portfolio cybersécurité et développement";
const DESCRIPTION =
  "Portfolio interactif de Timothée Dray, étudiant en cybersécurité (Mastère Guardia) et développeur full-stack, en recherche d'alternance. Un bureau Windows dans le navigateur, avec mes projets, compétences et parcours.";

function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#111318" />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="fr_FR" />
        <meta property="og:site_name" content="Timothée Dray" />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={`${SITE_URL}${OG_IMAGE.path}`} />
        <meta property="og:image:width" content={String(OG_IMAGE.width)} />
        <meta property="og:image:height" content={String(OG_IMAGE.height)} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default App;
