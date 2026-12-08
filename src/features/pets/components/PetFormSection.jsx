import './PetFormSection.css';

// Bloco numerado do formulário. Mantém o mesmo cabeçalho em todas as etapas.
export function PetFormSection({ step, eyebrow, title, description, children }) {
  const titleId = `pet-section-${step}`;

  return (
    <section className="pet-form-section" aria-labelledby={titleId}>
      <header className="pet-form-section-heading">
        <span className="pet-form-step" aria-hidden="true">
          {step}
        </span>
        <div>
          <p className="section-eyebrow">{eyebrow}</p>
          <h2 id={titleId}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </header>

      <div className="pet-form-section-body">{children}</div>
    </section>
  );
}
