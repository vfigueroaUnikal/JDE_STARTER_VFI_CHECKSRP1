(function () {
  const state = { mode: 'LOCAL' };

  function setMessage(text, type) {
    const messageArea = document.getElementById('messageArea');
    messageArea.textContent = text;
    messageArea.className = `message ${type || ''}`.trim();
  }

  function handleAction() {
    setMessage('Accion ejecutada correctamente. Sustituye esta logica por la llamada necesaria.', 'success');
  }

  function init() {
    document.querySelector('.status-pill').textContent = state.mode;
    document.getElementById('actionButton').addEventListener('click', handleAction);
  }

  document.addEventListener('DOMContentLoaded', init);
}());
