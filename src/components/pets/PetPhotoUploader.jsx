import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { MAX_PET_PHOTOS } from '../../constants/petForm';
import './PetPhotoUploader.css';

// Upload com drag-and-drop, miniaturas, capa e remoção.
// As URLs de prévia são criadas pela página (URL.createObjectURL).
export function PetPhotoUploader({
  photos,
  onAddFiles,
  onRemove,
  onSetCover,
  error,
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const remaining = MAX_PET_PHOTOS - photos.length;

  function handleFiles(fileList) {
    if (!fileList?.length) return;
    onAddFiles(Array.from(fileList));
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) handleFiles(event.dataTransfer.files);
  }

  function handleDragOver(event) {
    event.preventDefault();
    if (!disabled) setDragging(true);
  }

  function handleDragLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setDragging(false);
    }
  }

  return (
    <section className="pet-photo-uploader" aria-labelledby="pet-photos-title">
      <div className="pet-photo-uploader-heading">
        <div>
          <p className="section-eyebrow">Fotos do animal</p>
          <h2 id="pet-photos-title">Mostre o bichinho de perto</h2>
          <p>Adicione até {MAX_PET_PHOTOS} fotos. A capa aparece no card do anúncio.</p>
        </div>
        <span className="pet-photo-counter">
          {photos.length} de {MAX_PET_PHOTOS}
        </span>
      </div>

      <label
        className={`pet-photo-dropzone${dragging ? ' is-dragging' : ''}${
          error ? ' has-error' : ''
        }${disabled ? ' is-disabled' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id="pet-photo-input"
          className="visually-hidden"
          type="file"
          accept="image/*"
          multiple
          disabled={disabled}
          onChange={(event) => handleFiles(event.target.files)}
          aria-describedby={error ? 'pet-photo-input-error' : 'pet-photo-input-hint'}
          aria-invalid={error ? true : undefined}
        />

        <span className="pet-photo-dropzone-icon" aria-hidden="true">
          <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <strong>{remaining > 0 ? 'Arraste as fotos aqui' : 'Limite de fotos atingido'}</strong>
        <span>
          {remaining > 0
            ? 'ou clique para escolher do dispositivo'
            : 'Remova uma foto para adicionar outra'}
        </span>
        <small id="pet-photo-input-hint">JPG, PNG ou WEBP · até 5 MB cada</small>
      </label>

      {error && (
        <p className="pet-photo-error" id="pet-photo-input-error" role="alert">
          {error}
        </p>
      )}

      {photos.length > 0 && (
        <ul className="pet-photo-grid" aria-label="Fotos adicionadas">
          {photos.map((photo, index) => (
            <li className={`pet-photo-item${photo.isCover ? ' is-cover' : ''}`} key={photo.id}>
              <img src={photo.url} alt={`Prévia da foto ${index + 1}`} />

              <div className="pet-photo-item-actions">
                {photo.isCover ? (
                  <span className="pet-photo-cover-badge">Capa</span>
                ) : (
                  <button
                    className="pet-photo-cover-button"
                    type="button"
                    onClick={() => onSetCover(photo.id)}
                  >
                    Definir capa
                  </button>
                )}

                <button
                  className="pet-photo-remove"
                  type="button"
                  onClick={() => onRemove(photo.id)}
                  aria-label={`Remover foto ${index + 1}`}
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
