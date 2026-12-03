import { Link } from "react-router-dom";
import SeoHead from "../components/SeoHead";
import credits from "../data/photoCredits.json";

// Les photos du catalogue de démonstration viennent de Wikimedia Commons.
// Leurs licences (CC BY, CC BY-SA, domaine public…) autorisent la
// réutilisation à condition de citer l'auteur, la licence et la source,
// et d'indiquer les modifications : c'est l'objet de cette page.
const ENTRIES = Object.values(credits).sort((a, b) =>
  a.product.localeCompare(b.product, "fr"),
);

function PhotoCredits() {
  return (
    <div className="legal-page mx-auto max-w-4xl px-6 pt-10">
      <SeoHead
        title="Crédits photos"
        description="Auteurs et licences des photos utilisées pour illustrer les annonces de démonstration d'Antunes."
      />

      <h1 className="mb-6 text-5xl md:text-6xl">Crédits photos</h1>
      <p>
        Les annonces de démonstration sont illustrées avec des photos réelles
        publiées sous licence libre sur{" "}
        <a
          href="https://commons.wikimedia.org"
          target="_blank"
          rel="noreferrer"
        >
          Wikimedia Commons
        </a>
        . Merci à leurs auteurs. Sauf mention contraire, chaque photo a été
        détourée (fond retiré) et recadrée pour le catalogue ; elle reste
        diffusée sous sa licence d&apos;origine.
      </p>
      <p>
        Une photo vous appartient et vous souhaitez la faire retirer ?{" "}
        <Link to="/mes-donnees">Contactez-nous</Link>.
      </p>

      <h2>Liste des photos ({ENTRIES.length})</h2>
      <ul>
        {ENTRIES.map((entry) => (
          <li key={entry.source}>
            <strong>{entry.product}</strong> : photo de {entry.author},{" "}
            {entry.licenseUrl ? (
              <a href={entry.licenseUrl} target="_blank" rel="noreferrer">
                {entry.license}
              </a>
            ) : (
              entry.license
            )}
            ,{" "}
            <a href={entry.source} target="_blank" rel="noreferrer">
              source
            </a>
            {entry.modified ? " (détourée et recadrée)." : " (recadrée)."}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PhotoCredits;
