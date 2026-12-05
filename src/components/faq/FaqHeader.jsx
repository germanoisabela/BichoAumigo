import { Link } from 'react-router';
import { ArrowLeft, PawPrint, Search } from 'lucide-react';

export function FaqHeader({ search, onSearchChange }) {
  return (
    <>
      <Link className="faq-back" to="/" aria-label="Voltar para o início">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>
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
          <Search size={18} strokeWidth={1.75} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Busque por castração, documentos, apadrinhar..."
          />
        </label>

        <span className="faq-hero-paw" aria-hidden="true">
          <PawPrint size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </section>
    </>
  );
}
