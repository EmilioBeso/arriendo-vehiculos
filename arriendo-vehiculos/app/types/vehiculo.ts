import type { Tipo } from './tipo'

export type EstadoVehiculo = 'disponible'|'arrendado'|'en mantenimiento'|'de baja'

export interface Vehiculo {
  id: number
  patente: string
  marca: string
  modelo: string
  foto: string
  estado: EstadoVehiculo
  tipoId: number
  tipo?: Tipo
}
