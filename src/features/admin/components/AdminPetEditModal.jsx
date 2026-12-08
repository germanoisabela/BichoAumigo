import { useState } from 'react';
import { AdminModal } from './AdminUI';
import {
  ADMIN_PET_SEX_OPTIONS,
  ADMIN_PET_SIZE_OPTIONS,
  ADMIN_PET_STATUS_OPTIONS,
} from '../constants/admin';

export function AdminPetEditModal({ pet, species, onClose, onSave, saving, error }) {
  const initialValues = {
    nome: pet.name,
    descricao: pet.description,
    status_pet: pet.statusDb,
    id_especie: String(pet.speciesId),
    raca_texto: pet.breed === 'Sem raça definida' ? '' : pet.breed,
    porte: pet.size,
    sexo: pet.sex,
    bairro: pet.neighborhood ?? '',
    cidade: pet.city ?? '',
    estado: pet.state ?? '',
  };
  const [values, setValues] = useState(initialValues);

  const isDirty = Object.keys(initialValues).some(
    (field) => values[field] !== initialValues[field],
  );

  function handleChange(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSpeciesChange(value) {
    setValues((current) => ({
      ...current,
      id_especie: value,
      // Ao trocar a espécie, a raça antiga deixa de ser válida.
      raca_texto: value === initialValues.id_especie ? initialValues.raca_texto : '',
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    // Envia apenas o que mudou para não apagar dados existentes (por exemplo,
    // a localização ou a raça vinculada ao catálogo).
    const payload = {};

    for (const field of Object.keys(initialValues)) {
      if (values[field] === initialValues[field]) continue;

      if (field === 'id_especie') {
        payload[field] = Number(values[field]);
      } else if (field === 'bairro' || field === 'cidade' || field === 'raca_texto') {
        payload[field] = values[field].trim();
      } else if (field === 'estado') {
        payload[field] = values[field].trim().toUpperCase();
      } else if (field === 'nome') {
        payload[field] = values[field].trim();
      } else if (field === 'descricao') {
        payload[field] = values[field].trim();
      } else {
        payload[field] = values[field];
      }
    }

    onSave(payload);
  }

  return (
    <AdminModal
      eyebrow="Edição administrativa"
      title={`Editar ${pet.name}`}
      onClose={onClose}
      busy={saving}
      footer={
        <>
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button
            className="admin-button admin-button-primary"
            type="submit"
            form="admin-pet-edit-form"
            disabled={saving || !isDirty || values.nome.trim().length < 2}
          >
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </>
      }
    >
      <form className="admin-form" id="admin-pet-edit-form" onSubmit={handleSubmit}>
        <label className="admin-field">
          Nome do animal
          <input
            autoFocus
            required
            maxLength={100}
            value={values.nome}
            onChange={(event) => handleChange('nome', event.target.value)}
          />
        </label>

        <div className="admin-form-grid">
          <label className="admin-field">
            Status do anúncio
            <select
              value={values.status_pet}
              onChange={(event) => handleChange('status_pet', event.target.value)}
            >
              {ADMIN_PET_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Espécie
            <select
              value={values.id_especie}
              onChange={(event) => handleSpeciesChange(event.target.value)}
            >
              {species.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Raça
            <input
              maxLength={100}
              value={values.raca_texto}
              placeholder="Ex.: SRD - Sem Raça Definida"
              onChange={(event) => handleChange('raca_texto', event.target.value)}
            />
          </label>

          <label className="admin-field">
            Porte
            <select
              value={values.porte}
              onChange={(event) => handleChange('porte', event.target.value)}
            >
              {ADMIN_PET_SIZE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Sexo
            <select
              value={values.sexo}
              onChange={(event) => handleChange('sexo', event.target.value)}
            >
              {ADMIN_PET_SEX_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Cidade
            <input
              maxLength={80}
              value={values.cidade}
              onChange={(event) => handleChange('cidade', event.target.value)}
            />
          </label>

          <label className="admin-field">
            Estado (UF)
            <input
              maxLength={2}
              value={values.estado}
              placeholder="SP"
              onChange={(event) => handleChange('estado', event.target.value)}
            />
          </label>

          <label className="admin-field">
            Bairro
            <input
              maxLength={80}
              value={values.bairro}
              onChange={(event) => handleChange('bairro', event.target.value)}
            />
          </label>
        </div>

        <label className="admin-field">
          Descrição
          <textarea
            rows={5}
            maxLength={1500}
            value={values.descricao}
            onChange={(event) => handleChange('descricao', event.target.value)}
          />
        </label>

        {error && (
          <p className="admin-modal-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </AdminModal>
  );
}
