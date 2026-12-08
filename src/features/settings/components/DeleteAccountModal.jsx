import { useEffect, useRef } from 'react';

export function DeleteAccountModal({ open, loading, error, onClose, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      className="settings-delete-dialog"
      ref={dialogRef}
      aria-labelledby="settings-delete-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="settings-delete-content">
        <p className="settings-danger-eyebrow">Zona de perigo</p>
        <h2 id="settings-delete-title">Solicitar exclusão da conta?</h2>
        <p>
          Sua solicitação será registrada para análise. Ela não apaga a conta imediatamente; nossa
          equipe precisará verificar o pedido antes de qualquer exclusão.
        </p>
        {error && (
          <p className="profile-form-feedback is-error" role="alert">
            {error}
          </p>
        )}
        <div className="settings-delete-actions">
          <button
            type="button"
            className="profile-button-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Voltar
          </button>
          <button
            type="button"
            className="settings-danger-button"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Enviando solicitação...' : 'Confirmar solicitação'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
