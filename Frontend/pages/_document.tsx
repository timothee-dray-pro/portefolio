import { Html, Head, Main, NextScript } from "next/document";

// Document HTML de base : déclare la langue de la page pour les lecteurs
// d'écran et les moteurs de recherche.
export default function Document() {
  return (
    <Html lang="fr">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
