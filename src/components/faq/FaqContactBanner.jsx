import { Link } from 'react-router';

export function FaqContactBanner() {
  return (
    <section className="faq-contact-banner" aria-labelledby="faq-contact-title">
      <div className="faq-contact-copy">
        <p className="faq-eyebrow">Conte com a gente</p>
        <h2 id="faq-contact-title">Ainda ficou com alguma dúvida?</h2>
        <p>
          Nossa equipe e os abrigos parceiros estão prontos para ajudar você a encontrar seu novo
          melhor amigo.
        </p>
      </div>
      <div className="faq-contact-actions">
        <Link className="faq-action-primary" to="/#pets">
          Explorar animais disponíveis <span aria-hidden="true">→</span>
        </Link>
        <Link className="faq-action-secondary" to="/ongs">
          Falar com uma ONG parceira <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <span className="faq-contact-paw" aria-hidden="true">
        🐾
      </span>
    </section>
  );
}
