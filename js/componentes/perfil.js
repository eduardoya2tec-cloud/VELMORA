import { exigir } from '../modelo/validaciones.js';



export function registrosPerfil(casa, clienteId) {
    return {
        favoritos: casa.favoritosDe(clienteId),
        cotizaciones: casa.registrosDe('cotizaciones', clienteId),
        citas: casa.registrosDe('citas', clienteId),
        encargos: casa.registrosDe('encargos', clienteId)
    };
}

export function cotizacionReferenciada(casa, id) {
    return casa.listar('encargos').some(e => e.cotizacionId === id) ||
        casa.listar('citas').some(c => c.cotizacionId === id);
}

export function cancelarCitaPropia(casa, clienteId, id) {
    exigir(clienteId && casa.buscar('citas', id)?.clienteId === clienteId, 'La cita no pertenece al perfil activo.');
    return casa.cambiarEstadoCita(id, 'Cancelada');
}

export function eliminarCotizacionPropia(casa, clienteId, id) {
    exigir(clienteId && casa.buscar('cotizaciones', id)?.clienteId === clienteId, 'La cotización no pertenece al perfil activo.');
    exigir(!cotizacionReferenciada(casa, id), 'La cotización está vinculada a una cita o encargo.');
    casa.eliminar('cotizaciones', id);
}
