(function () {
  const sampleRows = [
    { document: 'SO-10024', customer: 'Cliente demostracion A', status: 'OPEN', amount: 1240.50 },
    { document: 'SO-10031', customer: 'Cliente demostracion B', status: 'CLOSED', amount: 780.00 },
    { document: 'SO-10044', customer: 'Cliente demostracion C', status: 'OPEN', amount: 315.75 }
  ];

  function formatAmount(value) {
    return Number(value).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getFilteredRows() {
    const status = document.getElementById('statusFilter').value;
    return status === 'ALL' ? sampleRows : sampleRows.filter((row) => row.status === status);
  }

  function renderRows(rows) {
    const body = document.getElementById('ordersBody');
    body.innerHTML = '';
    rows.forEach((row) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${row.document}</td><td>${row.customer}</td><td>${row.status}</td><td>${formatAmount(row.amount)}</td>`;
      body.appendChild(tr);
    });
  }

  function renderKpis(rows) {
    document.getElementById('kpiOpen').textContent = rows.filter((row) => row.status === 'OPEN').length;
    document.getElementById('kpiAmount').textContent = formatAmount(rows.reduce((sum, row) => sum + row.amount, 0));
    document.getElementById('kpiIssues').textContent = rows.length === 0 ? '1' : '0';
  }

  function applyFilters() {
    const rows = getFilteredRows();
    renderRows(rows);
    renderKpis(rows);
    document.getElementById('messageArea').textContent = rows.length ? `${rows.length} registros encontrados.` : 'No hay registros para los filtros seleccionados.';
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('applyFilters').addEventListener('click', applyFilters);
    applyFilters();
  });
}());
