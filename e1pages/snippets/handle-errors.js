function normalizeError(error) {
  if (!error) {
    return { success: false, message: 'Error no especificado', errors: [] };
  }

  if (Array.isArray(error.errors)) {
    return error;
  }

  return {
    success: false,
    message: error.message || 'Error tecnico en la operacion',
    errors: [{ field: 'general', message: error.message || String(error) }]
  };
}
