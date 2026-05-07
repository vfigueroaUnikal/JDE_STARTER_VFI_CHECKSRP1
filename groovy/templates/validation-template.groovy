/*
 * Plantilla de validacion para Orchestrator Studio.
 * Usa inputMap y devuelve un Map JSON-friendly.
 */

def response = [success: false, message: '', errors: [], data: [:]]

try {
    def itemNumber = inputMap?.get('itemNumber')?.toString()?.trim()
    def quantityRaw = inputMap?.get('quantity')
    def quantity = null

    if (!itemNumber) {
        response.errors << [field: 'itemNumber', message: 'El articulo es obligatorio']
    }

    try {
        quantity = quantityRaw == null ? null : new BigDecimal(quantityRaw.toString())
    } catch (Exception ignored) {
        response.errors << [field: 'quantity', message: 'La cantidad debe ser numerica']
    }

    if (quantity == null || quantity <= 0) {
        response.errors << [field: 'quantity', message: 'La cantidad debe ser mayor que cero']
    }

    if (!response.errors.isEmpty()) {
        response.message = 'Validacion no superada'
        return response
    }

    response.success = true
    response.message = 'Validacion correcta'
    response.data = [itemNumber: itemNumber, quantity: quantity]
    return response
} catch (Exception ex) {
    response.message = 'Error tecnico durante la validacion'
    response.errors << [field: 'general', message: ex.message]
    return response
}
