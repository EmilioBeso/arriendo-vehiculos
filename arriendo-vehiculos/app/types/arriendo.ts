import type { Vehiculo } from './vehiculo'
import type { Usuario } from './usuario'

export interface Arriendo {
  id: number
  clienteRut: string
  clienteNombreCompleto: string
  clienteTelefono: string
  vehiculoId: number
  vehiculo?: Vehiculo
  usuarioRut: string
  usuario?: Usuario
  fechaInicio: string
  fechaTermino: string
  fechaHoraEntrega: string|null
  fotoEntrega: string|null
  fechaHoraRecepcion: string|null
  fotoRecepcion: string|null
  valorArriendo: number
}
