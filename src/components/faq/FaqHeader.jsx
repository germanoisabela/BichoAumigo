import { Link } from 'react-router';

export function FaqHeader({ search, onSearchChange }) {
  return (
    <>
      <Link className="faq-back" to="/" aria-label="Voltar para o início">
        <span aria-hidden="true">←</span>
        <span>Voltar</span>
      </Link>

      <section className="faq-hero" aria-labelledby="faq-title">
        <div className="faq-hero-copy">
          <p className="faq-eyebrow">Estamos aqui para ajudar</p>
          <h1 id="faq-title">Como podemos ajudar?</h1>
          <p>
            Tire suas dúvidas sobre adoção responsável, apadrinhamento e cadastro de animais no
            BichoAumigo.
          </p>
        </div>

        <label className="faq-search">
          <span className="visually-hidden">Buscar nas perguntas frequentes</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.6" />
            <path d="m16 16 4.2 4.2" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Busque por castração, documentos, apadrinhar..."
          />
        </label>

        <span className="faq-hero-paw" aria-hidden="true">
          🐾
        </span>
      </section>
    </>
  );
}
