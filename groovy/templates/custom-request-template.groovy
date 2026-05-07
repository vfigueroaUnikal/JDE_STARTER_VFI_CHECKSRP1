/*
 * Plantilla Groovy para Custom Request en JD Edwards Orchestrator Studio.
 * Entrada: inputMap
 * Salida: Map compatible con JSON
 */

def result = [
    success: false,
    message: '',
    errors : [],
    data   : [:]
]

try {
    def company = inputMap?.get('company')?.toString()?.trim()
    def documentNumber = inputMap?.get('documentNumber')?.toString()?.trim()

    if (!company) {
        result.errors << [field: 'company', message: 'La compania es obligatoria']
    }

    if (!documentNumber) {
        result.errors << [field: 'documentNumber', message: 'El numero de documento es obligatorio']
    }

    if (!result.errors.isEmpty()) {
        result.message = 'Existen errores de validacion'
        return result
    }

    result.success = true
    result.message = 'Solicitud procesada correctamente'
    result.data = [
        company       : company,
        documentNumber: documentNumber,
        status        : 'READY'
    ]

    return result
} catch (Exception ex) {
    result.success = false
    result.message = 'Error tecnico al procesar la solicitud'
    result.errors << [field: 'general', message: ex.message]
    return result
}
