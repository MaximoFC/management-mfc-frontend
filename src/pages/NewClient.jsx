import { useState } from "react";
import Modal from "../components/Modal";
import { toast } from "react-toastify";
import { useInventoryStore } from "../store/useInventoryStore";
import { addClient as addClientService } from "../services/clientService"; // Backend
import { FaBicycle } from "react-icons/fa";
import { FiPackage, FiTrash2 } from "react-icons/fi";
import { addBike as addBikeService } from "../services/bikeService";
import { COMPONENT_TYPES } from "../utils/bikes";

const EMPTY_BIKE = { brand: "", model: "", color: "", serialNumber: "" };
const EMPTY_COMPONENT = { ...EMPTY_BIKE, component_type: "", isComponent: true };

const isBlank = (b) => ![b.component_type, b.brand, b.model, b.color, b.serialNumber].some((v) => v?.trim());
const isComplete = (b) =>
  Boolean(b.brand.trim() && (b.isComponent ? b.component_type.trim() : b.model.trim() && b.color.trim()));

function NewClient({ showModal, onClose }) {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [mobileNum, setMobileNum] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bikes, setBikes] = useState([EMPTY_BIKE]);

  const addClientToStore = useInventoryStore((state) => state.addClient);

  const resetForm = () => {
    setName("");
    setSurname("");
    setMobileNum("");
    setBikes([EMPTY_BIKE]);
    setError("");
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (loading) return;
    setError("");

    // Las filas vacías se ignoran; una a medio completar se avisa en vez de perderse
    const validBikes = bikes.filter((b) => !isBlank(b));
    if (!validBikes.every(isComplete)) {
      setError("Completá marca, modelo y color de cada bicicleta, y tipo y marca de cada parte.");
      return;
    }
    setLoading(true);

    try {
      // 1. Crear cliente
      const newClient = await addClientService({
        name,
        surname,
        mobileNum,
      });

      // 2. Crear bicicletas y partes asociadas
      const createdBikes = await Promise.all(
        validBikes.map((bike) =>
          addBikeService({
            component_type: bike.component_type?.trim(),
            brand: bike.brand,
            model: bike.model,
            color: bike.color,
            serialNumber: bike.serialNumber,
            current_owner_id: newClient._id,
          })
        )
      );

      // 3. Unir todo para el store
      const clientWithBikes = {
        ...newClient,
        bikes: createdBikes,
      };

      // 4. Guardar en store
      addClientToStore(clientWithBikes);

      toast.success("Cliente agregado con éxito");

      resetForm();
      onClose();
    } catch (err) {
      setError(err.message);
      toast.error("Ocurrió un error al agregar el cliente");
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addBike = (empty) => {
    setBikes([...bikes, empty]);
  };

  const removeBike = (index) => {
    setBikes(bikes.filter((_, i) => i !== index));
  };

  const updateBike = (index, field, value) => {
    setBikes(bikes.map((b, i) => (i === index ? { ...b, [field]: value } : b)));
  };

  if (!showModal) return null;

  return (
    <Modal
      title="Agregar nuevo cliente"
      onClose={handleClose}
      onConfirm={handleSubmit}
      confirmText="Agregar cliente"
      loading={loading}
      cancelText="Cancelar"
      disableConfirm={!name || !surname || !mobileNum}
    >
      <div className="flex flex-col gap-6">

        {/* Nombre + Apellido */}
        <div className="grid grid-cols-2 gap-4">
          <input
            placeholder="Nombre"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="Apellido"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
          />
        </div>

        {/* Teléfono */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-500">Teléfono</label>
            <input
              placeholder="+54 11 1234-5678"
              className="w-full mt-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
              value={mobileNum}
              onChange={(e) => setMobileNum(e.target.value)}
            />
          </div>
        </div>

        {/* Bicicletas */}
        <div className="flex flex-col gap-4">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <h3 className="text-sm font-semibold text-gray-500 tracking-wide">
              BICICLETAS Y PARTES
            </h3>
          
            <div className="flex gap-2">
              {[["+ Bicicleta", EMPTY_BIKE], ["+ Parte", EMPTY_COMPONENT]].map(([label, empty]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => addBike(empty)}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap text-sm px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 transition"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Lista */}
          <div className="flex flex-col gap-3">
            {bikes.map((bike, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-xl p-4 flex flex-col gap-4 sm:flex-row sm:items-center"
              >
                {/* Icono */}
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                  {bike.isComponent ? <FiPackage className="text-blue-500" /> : <FaBicycle className="text-blue-500" />}
                </div>
            
                {/* Inputs */}
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                  {bike.isComponent && (
                    <input
                      placeholder="Tipo (motor...)"
                      aria-label="Tipo de parte"
                      list="new-client-component-types"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                      value={bike.component_type}
                      onChange={(e) => updateBike(index, "component_type", e.target.value)}
                    />
                  )}
                  <input
                    placeholder="Marca"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                    value={bike.brand}
                    onChange={(e) =>
                      updateBike(index, "brand", e.target.value)
                    }
                  />
        
                  <input
                    placeholder="Modelo"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                    value={bike.model}
                    onChange={(e) =>
                      updateBike(index, "model", e.target.value)
                    }
                  />
        
                  <input
                    placeholder="Color"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                    value={bike.color}
                    onChange={(e) =>
                      updateBike(index, "color", e.target.value)
                    }
                  />

                  <input
                    placeholder="N° de serie (opcional)"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                    value={bike.serialNumber}
                    onChange={(e) =>
                      updateBike(index, "serialNumber", e.target.value)
                    }
                  />
                </div>
                  
                {/* Delete */}
                <button
                  onClick={() => removeBike(index)}
                  className="self-end sm:self-auto text-gray-400 hover:text-red-500 transition p-2 rounded-lg hover:bg-red-50"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
        
        <datalist id="new-client-component-types">
          {COMPONENT_TYPES.map((t) => <option key={t} value={t} />)}
        </datalist>

        {error && (
          <div className="text-red-500 text-sm">{error}</div>
        )}
      </div>
    </Modal>
  );
}

export default NewClient;
