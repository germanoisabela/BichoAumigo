export function SettingsToggleItem({ id, label, description, checked, onChange }) {
  return (
    <div className="settings-toggle-item">
      <label htmlFor={id}>
        <span className="settings-toggle-copy">
          <span>{label}</span>
          {description && <small>{description}</small>}
        </span>
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
      </label>
    </div>
  );
}
