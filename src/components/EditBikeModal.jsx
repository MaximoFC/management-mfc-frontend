import { useState } from "react";
import { toast } from "react-toastify";
import Modal from "./Modal";
import { updateBike } from "../services/bikeService";
import { COMPONENT_TYPES } from "../utils/bikes";

const inputClasses =
  "h-11 w-full rounded-xl border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-gray-200";

// Editar los datos de una bici o parte existente
export default function EditBikeModal({ bike, onClose, onSaved }) {
  const isComponent = Boolean(bike.component_type);
  const [form, setForm] = useState({
    ...(isComponent && { component_type: bike.component_type }),
    brand: bike.brand || "",
    model: bike.model || "",
    color: bike.color || "",
    serialNumber: bike.serialNumber || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const updated = await updateBike(bike._id, form);
      toast.success(isComponent ? "Parte actualizada" : "Bicicleta actualizada");
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(err.error || err.message || "No se pudieron guardar los cambios");
      setSaving(false);
    }
  };

  const fields = [
    ...(isComponent ? [{ name: "component_type", label: "Tipo de parte", list: "edit-component-types" }] : []),
    { name: "brand", label: "Marca" },
    { name: "model", label: isComponent ? "Modelo (opcional)" : "Modelo" },
    { name: "color", label: "Color" },
    { name: "serialNumber", label: "Número de serie (opcional)", hint: "Sirve para distinguir bicis o partes iguales del mismo cliente." },
  ];

  return (
    <Modal
      title={isComponent ? "Editar parte" : "Editar bicicleta"}
      onClose={onClose}
      onConfirm={handleSave}
      confirmText="Guardar"
      loading={saving}
      disableConfirm={!form.brand.trim() || !(isComponent ? form.component_type : form.model).trim()}
    >
      <div className="flex flex-col gap-4">
        {fields.map((f) => (
          <div key={f.name}>
            <label htmlFor={`bike-${f.name}`} className="mb-1 block text-sm font-medium text-gray-700">
              {f.label}
            </label>
            <input id={`bike-${f.name}`} name={f.name} list={f.list} value={form[f.name]} onChange={handleChange} className={inputClasses} />
            {f.hint && <p className="mt-1 text-xs text-gray-500">{f.hint}</p>}
          </div>
        ))}
        <datalist id="edit-component-types">
          {COMPONENT_TYPES.map((t) => <option key={t} value={t} />)}
        </datalist>
        {error && <p className="text-center text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  );
}
