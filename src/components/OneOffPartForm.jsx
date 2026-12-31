import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { Button, Input } from "./ui-primitives";

const EMPTY = { description: "", price: "", amount: "1" };

// Carga rápida de un repuesto comprado para este trabajo: no pasa por el inventario
export default function OneOffPartForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY);
  const descriptionRef = useRef(null);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const description = form.description.trim();
    if (!description) return;
    onAdd({ description, price: Number(form.price), amount: Number(form.amount) });
    setForm(EMPTY);
    descriptionRef.current?.focus(); // listo para cargar el siguiente
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 rounded-xl bg-gray-50 p-3">
      <div>
        <p className="text-sm font-medium text-gray-900">Repuesto por única vez</p>
        <p className="text-xs text-gray-500">Se suma solo a este presupuesto, no al inventario.</p>
      </div>
      <Input
        ref={descriptionRef}
        name="description"
        placeholder="Descripción"
        aria-label="Descripción del repuesto por única vez"
        value={form.description}
        onChange={handleChange}
        required
      />
      <div className="flex flex-wrap gap-2">
        <Input
          name="price"
          type="number"
          min="0"
          step="any"
          placeholder="Precio $"
          aria-label="Precio unitario en pesos"
          className="min-w-28 flex-1 basis-28"
          value={form.price}
          onChange={handleChange}
          required
        />
        <div className="w-16 shrink-0">
          <Input name="amount" type="number" min="1" step="1" aria-label="Cantidad" value={form.amount} onChange={handleChange} required />
        </div>
        <Button type="submit" variant="outline" className="grow">
          <FiPlus className="h-4 w-4" />
          Agregar
        </Button>
      </div>
    </form>
  );
}
