import { Link } from 'react-router';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ variant = 'full' }) {
  if (variant === 'compact') {
    return (
      <footer className="site-footer footer-compact">
        <div className="footer-compact-inner">
          <span>© {CURRENT_YEAR} BichoAumigo</span>
          <nav aria-label="Links do rodapé">
            <Link to="/duvidas">Dúvidas frequentes</Link>
            <span className="footer-coming-soon">Política de Privacidade · Em breve</span>
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <section className="footer-brand" aria-label="Sobre o BichoAumigo">
            <Link className="footer-brand-link" to="/" aria-label="BichoAumigo, início">
              <span aria-hidden="true">🐾</span>
              <span>
                Bicho<span>Aumigo</span>
              </span>
            </Link>
            <p>Conectando animais resgatados a lares cheios de amor e responsabilidade.</p>
            <div className="footer-socials" aria-label="Redes sociais">
              <span className="footer-social-icon" title="Instagram: em breve">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                </svg>
                <span>Instagram</span>
              </span>
              <span className="footer-social-icon" title="LinkedIn: em breve">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 9v10M5 5.5v.1M10 19v-6a4 4 0 0 1 8 0v6M10 9v10" />
                  <circle cx="5" cy="5.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>LinkedIn</span>
              </span>
              <span className="footer-social-coming-soon">Em breve</span>
            </div>
          </section>

          <nav className="footer-navigation" aria-label="Links do rodapé">
            <div className="footer-link-column">
              <h2>Navegação rápida</h2>
              <ul>
                <li>
                  <Link to="/">Início</Link>
                </li>
                <li>
                  <Link to="/categorias/todos">Categorias de pets</Link>
                </li>
                <li>
                  <Link to="/ongs">ONGs e protetores</Link>
                </li>
                <li>
                  <Link to="/#instituicoes">Sobre nós</Link>
                </li>
              </ul>
            </div>

            <div className="footer-link-column">
              <h2>Apoio e adoção</h2>
              <ul>
                <li>
                  <Link to="/duvidas">Dúvidas frequentes</Link>
                </li>
                <li>
                  <Link to="/duvidas#faq-question-adoption-process">Como adotar</Link>
                </li>
                <li>
                  <Link to="/duvidas#faq-question-sponsorship">Apadrinhamento</Link>
                </li>
                <li>
                  <Link to="/cadastrar-animal">Cadastrar um animal</Link>
                </li>
              </ul>
            </div>

            <div className="footer-link-column">
              <h2>Minha conta</h2>
              <ul>
                <li>
                  <Link to="/favoritos">Meus favoritos</Link>
                </li>
                <li>
                  <Link to="/perfil">Meu perfil</Link>
                </li>
                <li>
                  <Link to="/configuracoes">Configurações</Link>
                </li>
                <li>
                  <span className="footer-coming-soon">Política de Privacidade · Em breve</span>
                </li>
                <li>
                  <span className="footer-coming-soon">Termos de Uso · Em breve</span>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="footer-copyright">
          © {CURRENT_YEAR} BichoAumigo. Todos os direitos reservados. Feito com carinho pela causa
          animal.
        </div>
      </div>
    </footer>
  );
}
