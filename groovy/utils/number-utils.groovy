/* Utilidades numericas copiables para Groovy en Orchestrator Studio. */

BigDecimal toDecimal(Object value, BigDecimal defaultValue = null) {
    if (value == null || value.toString().trim() == '') {
        return defaultValue
    }
    return new BigDecimal(value.toString().trim().replace(',', '.'))
}

Map validatePositiveDecimal(Map inputMap, String fieldName) {
    try {
        def number = toDecimal(inputMap?.get(fieldName), null)
        if (number == null || number <= 0) {
            return [valid: false, field: fieldName, message: 'El valor debe ser mayor que cero']
        }
        return [valid: true, field: fieldName, value: number]
    } catch (Exception ignored) {
        return [valid: false, field: fieldName, message: 'El valor debe ser numerico']
    }
}
