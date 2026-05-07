async function callOrchestration(url, payload) {
  if (!url) {
    throw new Error('No se ha configurado la URL de la orquestacion.');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status}`);
  }

  return response.json();
}
