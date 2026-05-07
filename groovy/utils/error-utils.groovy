/* Utilidades de error copiables para Groovy en Orchestrator Studio. */

Map ok(String message, Map data = [:]) {
    return [success: true, message: message, errors: [], data: data]
}

Map fail(String message, List errors = []) {
    return [success: false, message: message, errors: errors, data: [:]]
}

Map fieldError(String fieldName, String message) {
    return [field: fieldName, message: message]
}

Map exceptionError(Exception ex) {
    return [field: 'general', message: ex.message ?: 'Error tecnico no especificado']
}
