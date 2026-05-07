/*
 * Plantilla para transformar respuestas en Orchestrator Studio.
 * Convierte datos de entrada en una estructura estable para consumo JSON.
 */

def output = [success: false, message: '', errors: [], data: [:]]

try {
    def rows = inputMap?.get('rows')

    if (rows == null) {
        output.errors << [field: 'rows', message: 'No se recibieron filas para transformar']
        output.message = 'Datos insuficientes'
        return output
    }

    def normalizedRows = []
    rows.eachWithIndex { row, index ->
        normalizedRows << [
            lineNumber : index + 1,
            code       : row?.get('code')?.toString()?.trim() ?: '',
            description: row?.get('description')?.toString()?.trim() ?: '',
            amount     : row?.get('amount') ?: 0
        ]
    }

    output.success = true
    output.message = 'Respuesta transformada correctamente'
    output.data = [rows: normalizedRows, count: normalizedRows.size()]
    return output
} catch (Exception ex) {
    output.message = 'Error tecnico al transformar la respuesta'
    output.errors << [field: 'general', message: ex.message]
    return output
}
