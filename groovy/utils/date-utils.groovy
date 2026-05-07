/* Utilidades de fecha copiables para Groovy en Orchestrator Studio. */

String requireText(Map inputMap, String fieldName) {
    return inputMap?.get(fieldName)?.toString()?.trim()
}

Boolean isIsoDate(String value) {
    if (!value) {
        return false
    }
    return value ==~ /\d{4}-\d{2}-\d{2}/
}

Map validateIsoDate(Map inputMap, String fieldName) {
    def value = requireText(inputMap, fieldName)
    if (!isIsoDate(value)) {
        return [valid: false, field: fieldName, message: 'La fecha debe tener formato yyyy-MM-dd']
    }
    return [valid: true, field: fieldName, value: value]
}
