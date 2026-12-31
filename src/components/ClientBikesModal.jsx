import { LoadingDots } from "./ui-primitives";
import { useState } from "react";
import Modal from "../components/Modal";
import { useInventoryStore } from "../store/useInventoryStore";
import { addBike as addBikeService } from "../services/bikeService";
import { COMPONENT_TYPES } from "../utils/bikes";

const initialForm = { component_type: "", brand: "", model: "", color: "", serialNumber: "" };

export default function ClientBikesModal({ client, closeModal, onBikeAdded }) {
  const [form, setForm] = useState(initialForm);
  const [isComponent, setIsComponent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const addBikeToClientStore = useInventoryStore(
    (state) => state.addBikeToClient
  );

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setMsg(null);

    try {
      const newBike = await addBikeService({
        ...form,
        component_type: isComponent ? form.component_type.trim() : undefined,
        current_owner_id: client._id,
        active: true,
      });

      // Agregar a la store
      addBikeToClientStore(client._id, newBike);
      onBikeAdded?.(newBike);

      setForm(initialForm);
      setMsg({ type: "success", text: isComponent ? "Parte agregada" : "Bicicleta agregada" });
    } catch (err) {
      setMsg({ type: "error", text: err?.error || "No se pudo agregar." });
    }

    setLoading(false);
  };

  return (
    <Modal
      title={`Bicicletas y partes de ${client.name} ${client.surname}`}
      onClose={closeModal}
      showCancel={false}
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Columna izquierda - Lista de bicicletas y partes */}
        <div className="md:w-1/2 border-b md:border-b-0 md:border-r pb-4 md:pb-0 md:pr-6">
          <h3 className="text-lg font-semibold mb-3">Registradas</h3>
          {client.bikes.length === 0 ? (
            <p className="text-gray-500">
              No hay bicicletas ni partes para este cliente.
            </p>
          ) : (
            <ul className="space-y-2">
              {client.bikes.map((b) => (
                <li key={b._id} className="border rounded-md p-2">
                  <div className="font-medium">
                    {[b.component_type, b.brand, b.model].filter(Boolean).join(" ")}
                  </div>
                  <div className="text-gray-500 text-sm">Color: {b.color || "-"}</div>
                  <div className="text-xs text-gray-400">
                    {b.serialNumber ? `N° de serie: ${b.serialNumber}` : "Sin número de serie"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Columna derecha - Formulario */}
        <div className="md:w-1/2 md:pl-6">
          <h3 className="text-lg font-semibold mb-3">Agregar</h3>
          <div className="mb-3 flex gap-1 rounded-xl bg-gray-100 p-1">
            {[[false, "Bicicleta"], [true, "Parte"]].map(([value, label]) => (
              <button
                key={label}
                type="button"
                aria-pressed={isComponent === value}
                onClick={() => setIsComponent(value)}
                className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isComponent === value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            {isComponent && (
              <>
                <input
                  type="text"
                  name="component_type"
                  list="component-types"
                  placeholder="Tipo (amortiguador, motor...)"
                  value={form.component_type}
                  onChange={handleChange}
                  required
                  className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <datalist id="component-types">
                  {COMPONENT_TYPES.map((t) => <option key={t} value={t} />)}
                </datalist>
              </>
            )}
            <input
              type="text"
              name="brand"
              placeholder="Marca"
              value={form.brand}
              onChange={handleChange}
              required
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <input
              type="text"
              name="model"
              placeholder={isComponent ? "Modelo (opcional)" : "Modelo"}
              value={form.model}
              onChange={handleChange}
              required={!isComponent}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <input
              type="text"
              name="color"
              placeholder={isComponent ? "Color (opcional)" : "Color"}
              value={form.color}
              onChange={handleChange}
              required={!isComponent}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <input
              type="text"
              name="serialNumber"
              placeholder="Número de serie (opcional)"
              value={form.serialNumber}
              onChange={handleChange}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
            />

            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-w-[150px] items-center justify-center bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-semibold w-full sm:w-auto cursor-pointer disabled:cursor-wait disabled:opacity-80"
              >
                {loading ? <LoadingDots /> : isComponent ? "Agregar parte" : "Agregar bicicleta"}
              </button>

              <button
                type="button"
                onClick={closeModal}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md w-full sm:w-auto"
              >
                Cerrar
              </button>
            </div>

            {msg && (
              <div
                className={`text-center mt-3 ${
                  msg.type === "success" ? "text-green-600" : "text-red-600"
                }`}
              >
                {msg.text}
              </div>
            )}
          </form>
        </div>
      </div>
    </Modal>
  );
}
