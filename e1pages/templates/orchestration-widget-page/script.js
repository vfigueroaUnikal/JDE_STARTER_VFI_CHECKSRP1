(function () {
  const config = {
    orchestrationName: 'ORCH_MODULO_ACCION_OBJETO',
    // Definir la URL mediante contexto seguro de JDE o configuracion local no versionada.
    orchestrationUrl: ''
  };

  function buildPayload() {
    return {
      company: document.getElementById('company').value.trim(),
      documentNumber: document.getElementById('documentNumber').value.trim()
    };
  }

  function validatePayload(payload) {
    const errors = [];
    if (!payload.company) errors.push('La compania es obligatoria.');
    if (!payload.documentNumber) errors.push('El documento es obligatorio.');
    return errors;
  }

  async function callOrchestration(payload) {
    if (!config.orchestrationUrl) {
      return {
        success: true,
        message: 'Llamada simulada. Configure orchestrationUrl desde un contexto seguro.',
        data: { orchestration: config.orchestrationName, request: payload }
      };
    }

    const response = await fetch(config.orchestrationUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    return response.json();
  }

  function renderResult(result, isError) {
    const box = document.getElementById('resultBox');
    box.className = `result-box ${isError ? 'error' : ''}`.trim();
    box.textContent = JSON.stringify(result, null, 2);
  }

  async function handleRun() {
    const button = document.getElementById('runButton');
    const payload = buildPayload();
    const validationErrors = validatePayload(payload);

    if (validationErrors.length) {
      renderResult({ success: false, message: 'Validacion no superada', errors: validationErrors }, true);
      return;
    }

    try {
      button.disabled = true;
      renderResult({ success: true, message: 'Consultando orquestacion...' }, false);
      const result = await callOrchestration(payload);
      renderResult(result, !result.success);
    } catch (error) {
      renderResult({ success: false, message: 'No se pudo ejecutar la orquestacion', errors: [error.message] }, true);
    } finally {
      button.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('runButton').addEventListener('click', handleRun);
  });
}());
