export function SettingsSectionCard({ title, description, id, children, className = '' }) {
  return (
    <section
      className={`settings-section-card ${className}`.trim()}
      aria-labelledby={`${id}-title`}
    >
      <header className="settings-section-heading">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}
