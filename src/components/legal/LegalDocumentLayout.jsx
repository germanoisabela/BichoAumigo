import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import './LegalDocumentLayout.css';

const LAST_UPDATED = '5 de dezembro de 2026';

export function LegalDocumentLayout({ title, intro, children }) {
  return (
    <main className="legal-page">
      <Link className="profile-back legal-back" to="/">
        <span aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={1.75} />
        </span>{' '}
        Voltar ao início
      </Link>

      <header className="legal-heading">
        <p className="section-eyebrow">BichoAumigo · Informações legais</p>
        <h1>{title}</h1>
        <p className="legal-updated">Última atualização: {LAST_UPDATED}</p>
        <p className="legal-intro">{intro}</p>
      </header>

      <article className="legal-content">{children}</article>

      <nav className="legal-related" aria-label="Outros documentos">
        <Link to="/privacidade">Política de Privacidade</Link>
        <Link to="/termos-de-uso">Termos de Uso</Link>
      </nav>

      <aside className="legal-contact">
        <h2>Dúvidas ou solicitações?</h2>
        <p>
          Fale com a Sociedade de Apoio Animal BichoAumigo pelo e-mail{' '}
          <a href="mailto:bichoaumigo@ong.com">bichoaumigo@ong.com</a>. A atuação informada é em
          Recife/PE.
        </p>
      </aside>
    </main>
  );
}
