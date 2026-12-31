// Sugerencias para el tipo de una parte suelta; se puede escribir cualquier otro
export const COMPONENT_TYPES = ["Amortiguador", "Horquilla", "Dropper", "Motor", "Batería", "Rueda", "Freno"];

// Nombre de una bici o parte para mostrar: tipo (solo partes), marca, modelo, color y número de serie si lo tiene.
// Así dos bicis iguales del mismo cliente se distinguen por su número de serie.
export const bikeLabel = (bike) => {
  if (!bike) return "-";
  const name = [bike.component_type, bike.brand, bike.model].filter(Boolean).join(" ") || "Bicicleta";
  const details = [bike.color, bike.serialNumber && `N° ${bike.serialNumber}`].filter(Boolean);
  return details.length ? `${name} (${details.join(" · ")})` : name;
};
