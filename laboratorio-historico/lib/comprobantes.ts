type Comprobante = {
  numero: string;
  tipo: "Factura" | "Boleta";
  cliente: string;
  fecha: string;
  totalCentimos: number;
  estado: "Pagado" | "Pendiente" | "Anulado";
};

export const comprobantes: Comprobante[] = [
  { numero: "F001-000016", tipo: "Factura", cliente: "Estudio Nube Demo", fecha: "2026-12-15", totalCentimos: 148000, estado: "Pagado" },
  { numero: "F001-000015", tipo: "Factura", cliente: "Taller Prisma Demo", fecha: "2026-12-14", totalCentimos: 87050, estado: "Pendiente" },
  { numero: "B001-000024", tipo: "Boleta", cliente: "Cliente ficticio 024", fecha: "2026-12-12", totalCentimos: 12000, estado: "Pagado" },
  { numero: "F001-000014", tipo: "Factura", cliente: "Comercial Orión Demo", fecha: "2026-12-11", totalCentimos: 32000, estado: "Anulado" },
  { numero: "F001-000013", tipo: "Factura", cliente: "Servicios Valle Demo", fecha: "2026-12-10", totalCentimos: 265000, estado: "Pagado" },
  { numero: "B001-000023", tipo: "Boleta", cliente: "Cliente ficticio 023", fecha: "2026-12-08", totalCentimos: 23590, estado: "Pendiente" },
];
