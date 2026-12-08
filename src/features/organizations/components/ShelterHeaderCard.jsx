import { PawPrint } from 'lucide-react';

function initialsFromName(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

export function ShelterHeaderCard({ owner, petCount }) {
  const isOrganization = owner.type === 'organization';
  const name = owner.name || 'Minha conta';

  return (
    <section className="managed-owner-card" aria-label="Responsável pelos animais">
      <div className="managed-owner-avatar">
        {owner.image ? (
          <img src={owner.image} alt="" />
        ) : (
          <span aria-hidden="true">{initialsFromName(name) || <PawPrint size={20} strokeWidth={1.75} />}</span>
        )}
      </div>
      <div className="managed-owner-copy">
        <p className="section-eyebrow">{isOrganization ? 'Minha organização' : 'Meu perfil'}</p>
        <h2>{name}</h2>
        <p>{isOrganization ? 'Organização de proteção animal' : 'Protetor independente'}</p>
        <span className="managed-owner-count">
          <PawPrint size={16} strokeWidth={1.75} aria-hidden="true" /> {petCount}{' '}
          {petCount === 1 ? 'animal cadastrado' : 'animais cadastrados'}
        </span>
      </div>
    </section>
  );
}
