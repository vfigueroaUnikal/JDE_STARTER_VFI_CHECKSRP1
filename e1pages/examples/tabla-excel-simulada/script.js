(function () {
  const CONFIG = {
    clientName: 'Cliente Ejemplo 1001 - Distribuciones Levante',
    creditLimit: 85000,
    columns: [
      { key: 'invoice', label: 'Factura', type: 'text', editable: false },
      { key: 'pending', label: 'Pendiente', type: 'amount', editable: false },
      { key: 'north', label: 'Banco Norte', type: 'amount', editable: true },
      { key: 'iberia', label: 'Banco Iberia', type: 'amount', editable: true },
      { key: 'atlas', label: 'Banco Atlas', type: 'amount', editable: true },
      { key: 'delta', label: 'Banco Delta', type: 'amount', editable: true },
      { key: 'sol', label: 'Banco Sol', type: 'amount', editable: true }
    ],
    invoices: [
      { invoice: 'FV-2026-0001', pending: 12450 },
      { invoice: 'FV-2026-0002', pending: 8320 },
      { invoice: 'FV-2026-0003', pending: 15680 },
      { invoice: 'FV-2026-0004', pending: 4390 },
      { invoice: 'FV-2026-0005', pending: 9200 },
      { invoice: 'FV-2026-0006', pending: 11875 },
      { invoice: 'FV-2026-0007', pending: 6350 },
      { invoice: 'FV-2026-0008', pending: 17140 },
      { invoice: 'FV-2026-0009', pending: 5280 },
      { invoice: 'FV-2026-0010', pending: 10960 }
    ]
  };

  const state = {
    isSelecting: false,
    anchor: null,
    selectedKeys: new Set(),
    selectionBaseKeys: new Set()
  };

  function getColumnLabel(column) {
    return String.fromCharCode(65 + column);
  }

  function getCellLabel(row, column) {
    return `${getColumnLabel(column)}${row + 1}`;
  }

  function getCellKey(row, column) {
    return `${row}:${column}`;
  }

  function getInputAt(row, column) {
    return document.querySelector(`.cell-input[data-row="${row}"][data-column="${column}"]`);
  }

  function getColumnConfig(column) {
    return CONFIG.columns[column];
  }

  function isEditableColumn(column) {
    const columnConfig = getColumnConfig(column);
    return Boolean(columnConfig && columnConfig.editable);
  }

  function isFormulaText(value) {
    return String(value || '').trim().startsWith('=');
  }

  function parseNumericValue(value) {
    let normalizedValue = String(value || '').trim().replace(/\s/g, '');

    if (!normalizedValue) {
      return null;
    }

    if (normalizedValue.includes(',')) {
      normalizedValue = normalizedValue.replace(/\./g, '').replace(',', '.');
    }

    const numericValue = Number(normalizedValue);
    return Number.isFinite(numericValue) ? numericValue : null;
  }

  function formatAmount(value) {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  function buildSheet() {
    const sheetBody = document.getElementById('sheetBody');
    const fragment = document.createDocumentFragment();

    CONFIG.invoices.forEach((invoice, row) => {
      const tableRow = document.createElement('tr');
      const rowHeader = document.createElement('th');
      rowHeader.scope = 'row';
      rowHeader.className = 'row-header';
      rowHeader.textContent = String(row + 1);
      tableRow.appendChild(rowHeader);

      CONFIG.columns.forEach((columnConfig, column) => {
        tableRow.appendChild(createCell(row, column, invoice[columnConfig.key]));
      });

      fragment.appendChild(tableRow);
    });

    sheetBody.appendChild(fragment);
    buildTotalsFooter();
  }

  function createCell(row, column, value) {
    const cell = document.createElement('td');
    const input = document.createElement('input');
    const columnConfig = getColumnConfig(column);
    const label = getCellLabel(row, column);

    cell.className = `sheet-cell ${columnConfig.editable ? 'editable-cell' : 'readonly-cell'}`;
    cell.dataset.row = String(row);
    cell.dataset.column = String(column);

    input.className = 'cell-input';
    input.type = 'text';
    input.autocomplete = 'off';
    input.readOnly = !columnConfig.editable;
    input.ariaLabel = `${columnConfig.label} ${label}`;
    input.dataset.row = String(row);
    input.dataset.column = String(column);

    if (columnConfig.type === 'amount') {
      input.inputMode = 'decimal';
      input.value = formatAmount(Number(value || 0));
    } else {
      input.value = String(value || '');
      input.classList.add('text-cell');
    }

    input.addEventListener('input', handleInput);
    input.addEventListener('focus', handleInputFocus);
    input.addEventListener('blur', handleInputBlur);
    input.addEventListener('keydown', handleInputKeyDown);

    cell.addEventListener('mousedown', handleCellMouseDown);
    cell.addEventListener('mouseenter', handleCellMouseEnter);

    cell.appendChild(input);
    return cell;
  }

  function buildTotalsFooter() {
    const sheetFoot = document.getElementById('sheetFoot');
    const row = document.createElement('tr');

    row.innerHTML = '<th scope="row" colspan="3">Total por banco</th>'
      + CONFIG.columns.slice(2).map((columnConfig, index) => (
        `<td><strong id="bankTotal-${index + 2}">0,00</strong></td>`
      )).join('');

    sheetFoot.appendChild(row);
  }

  function handleInput(event) {
    const input = event.currentTarget;
    const inputValue = input.value.trim();
    const column = Number(input.dataset.column);
    const hasInvalidValue = isEditableColumn(column)
      && inputValue
      && !isFormulaText(inputValue)
      && parseNumericValue(inputValue) === null;

    input.classList.toggle('invalid', Boolean(hasInvalidValue));
    updateAllSummaries();
    updateMessage(hasInvalidValue);
  }

  function handleInputBlur(event) {
    commitCellInput(event.currentTarget);
  }

  function handleInputKeyDown(event) {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();

    const input = event.currentTarget;
    const row = Number(input.dataset.row);
    const column = Number(input.dataset.column);
    const nextRow = Math.min(row + 1, CONFIG.invoices.length - 1);

    commitCellInput(input);
    focusCell(nextRow, column);
  }

  function handleInputFocus(event) {
    const input = event.currentTarget;
    const row = Number(input.dataset.row);
    const column = Number(input.dataset.column);

    if (input.dataset.formula) {
      input.value = input.dataset.formula;
      input.classList.remove('formula-error');
      input.classList.add('formula-cell');
    }

    if (!state.isSelecting) {
      selectRange({ row, column }, { row, column });
    }
  }

  function handleCellMouseDown(event) {
    const cell = event.currentTarget;
    const point = getPointFromCell(cell);

    state.isSelecting = true;
    state.anchor = point;
    state.selectionBaseKeys = event.ctrlKey || event.metaKey
      ? new Set(state.selectedKeys)
      : new Set();
    selectRange(point, point);

    cell.querySelector('.cell-input').focus();
  }

  function handleCellMouseEnter(event) {
    if (!state.isSelecting) {
      return;
    }

    selectRange(state.anchor, getPointFromCell(event.currentTarget));
  }

  function handleMouseUp() {
    state.isSelecting = false;
  }

  function getPointFromCell(cell) {
    return {
      row: Number(cell.dataset.row),
      column: Number(cell.dataset.column)
    };
  }

  function selectRange(start, end) {
    const rangeKeys = getRangeKeys(start, end);
    state.selectedKeys = new Set([...state.selectionBaseKeys, ...rangeKeys]);
    renderSelection(start);
    updateSelectionSummary();
  }

  function getRangeKeys(start, end) {
    const minRow = Math.min(start.row, end.row);
    const maxRow = Math.max(start.row, end.row);
    const minColumn = Math.min(start.column, end.column);
    const maxColumn = Math.max(start.column, end.column);
    const rangeKeys = [];

    for (let row = minRow; row <= maxRow; row += 1) {
      for (let column = minColumn; column <= maxColumn; column += 1) {
        rangeKeys.push(getCellKey(row, column));
      }
    }

    return rangeKeys;
  }

  function renderSelection(activePoint) {
    document.querySelectorAll('.sheet-cell').forEach((cell) => {
      const row = Number(cell.dataset.row);
      const column = Number(cell.dataset.column);
      const isSelected = state.selectedKeys.has(getCellKey(row, column));
      const isActive = activePoint && row === activePoint.row && column === activePoint.column;

      cell.classList.toggle('selected', isSelected);
      cell.classList.toggle('active-cell', isActive);
    });
  }

  function commitCellInput(input) {
    const column = Number(input.dataset.column);

    if (!isEditableColumn(column)) {
      updateAllSummaries();
      return;
    }

    const inputValue = input.value.trim();

    if (isFormulaText(inputValue)) {
      input.dataset.formula = inputValue;
      input.classList.add('formula-cell');
    } else {
      delete input.dataset.formula;
      input.classList.remove('formula-cell', 'formula-error');
      const numericValue = parseNumericValue(inputValue);
      input.value = numericValue === null ? '' : formatAmount(numericValue);
    }

    recalculateFormulas();
    updateAllSummaries();
  }

  function recalculateFormulas() {
    document.querySelectorAll('.cell-input').forEach((input) => {
      if (!input.dataset.formula || document.activeElement === input) {
        return;
      }

      const result = evaluateFormula(input.dataset.formula, new Set([
        getCellKey(Number(input.dataset.row), Number(input.dataset.column))
      ]));

      input.value = result.error ? '#ERROR' : formatAmount(result.value);
      input.classList.add('formula-cell');
      input.classList.toggle('formula-error', Boolean(result.error));
      input.title = result.error ? result.error : input.dataset.formula;
    });
  }

  function getCellNumericValue(row, column, visited) {
    const input = getInputAt(row, column);
    const columnConfig = getColumnConfig(column);

    if (!input || !columnConfig || columnConfig.type !== 'amount') {
      return null;
    }

    if (input.dataset.formula) {
      const key = getCellKey(row, column);

      if (visited.has(key)) {
        return null;
      }

      const nextVisited = new Set(visited);
      nextVisited.add(key);

      const result = evaluateFormula(input.dataset.formula, nextVisited);
      return result.error ? null : result.value;
    }

    return parseNumericValue(input.value);
  }

  function evaluateFormula(formulaText, visited) {
    try {
      let expression = String(formulaText || '').trim().replace(/^=/, '');
      expression = replaceFormulaFunctions(expression, visited);
      expression = expression.replace(/\b([A-G])([1-9]|10)\b/gi, (match, columnLabel, rowLabel) => {
        const value = getCellNumericValue(Number(rowLabel) - 1, columnLabelToIndex(columnLabel), visited);
        return value === null ? '0' : String(value);
      });
      expression = expression.replace(/,/g, '.');

      if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
        return { error: 'Formula no valida' };
      }

      const value = Function('"use strict"; return (' + expression + ');')();

      if (!Number.isFinite(value)) {
        return { error: 'Resultado no numerico' };
      }

      return { value };
    } catch (error) {
      return { error: error.message || 'Formula no valida' };
    }
  }

  function replaceFormulaFunctions(expression, visited) {
    return expression.replace(/\b(SUMA|SUM|MEDIA|PROMEDIO|AVG|CUENTA|COUNT)\(([^()]*)\)/gi, (match, functionName, args) => {
      const values = getFunctionArgumentValues(args, visited);
      const normalizedName = functionName.toUpperCase();

      if (normalizedName === 'CUENTA' || normalizedName === 'COUNT') {
        return String(values.length);
      }

      if (normalizedName === 'MEDIA' || normalizedName === 'PROMEDIO' || normalizedName === 'AVG') {
        const total = values.reduce((sum, value) => sum + value, 0);
        return String(values.length ? total / values.length : 0);
      }

      return String(values.reduce((sum, value) => sum + value, 0));
    });
  }

  function getFunctionArgumentValues(args, visited) {
    return String(args || '')
      .split(/[;,]/)
      .flatMap((arg) => getValuesFromFormulaArgument(arg.trim(), visited))
      .filter((value) => value !== null);
  }

  function getValuesFromFormulaArgument(arg, visited) {
    const rangeMatch = arg.match(/^([A-G])([1-9]|10):([A-G])([1-9]|10)$/i);

    if (rangeMatch) {
      return expandRangeValues(rangeMatch, visited);
    }

    const cellMatch = arg.match(/^([A-G])([1-9]|10)$/i);

    if (cellMatch) {
      return [
        getCellNumericValue(Number(cellMatch[2]) - 1, columnLabelToIndex(cellMatch[1]), visited)
      ];
    }

    return [parseNumericValue(arg)];
  }

  function expandRangeValues(rangeMatch, visited) {
    const startColumn = columnLabelToIndex(rangeMatch[1]);
    const startRow = Number(rangeMatch[2]) - 1;
    const endColumn = columnLabelToIndex(rangeMatch[3]);
    const endRow = Number(rangeMatch[4]) - 1;
    const values = [];

    for (let row = Math.min(startRow, endRow); row <= Math.max(startRow, endRow); row += 1) {
      for (let column = Math.min(startColumn, endColumn); column <= Math.max(startColumn, endColumn); column += 1) {
        values.push(getCellNumericValue(row, column, visited));
      }
    }

    return values;
  }

  function columnLabelToIndex(label) {
    return String(label || '').toUpperCase().charCodeAt(0) - 65;
  }

  function getInvoicePendingTotal() {
    return CONFIG.invoices.reduce((total, invoice) => total + invoice.pending, 0);
  }

  function getRowAllocated(row) {
    return CONFIG.columns
      .slice(2)
      .reduce((total, columnConfig, offset) => {
        const column = offset + 2;
        return total + (getCellNumericValue(row, column, new Set()) || 0);
      }, 0);
  }

  function getTotalAllocated() {
    return CONFIG.invoices.reduce((total, invoice, row) => total + getRowAllocated(row), 0);
  }

  function updateAllSummaries() {
    recalculateFormulas();
    updateBusinessSummary();
    updateBankTotals();
    updateRowStatus();
    updateSelectionSummary();
  }

  function updateBusinessSummary() {
    const pending = getInvoicePendingTotal();
    const allocated = getTotalAllocated();
    const gap = pending - allocated;
    const creditAvailable = CONFIG.creditLimit - pending;

    document.getElementById('clientName').textContent = CONFIG.clientName;
    document.getElementById('creditLimit').textContent = formatAmount(CONFIG.creditLimit);
    document.getElementById('creditAvailable').textContent = formatAmount(creditAvailable);
    document.getElementById('creditAvailable').classList.toggle('danger-text', creditAvailable < 0);
    document.getElementById('totalPending').textContent = formatAmount(pending);
    document.getElementById('totalAllocated').textContent = formatAmount(allocated);
    document.getElementById('allocationGap').textContent = formatAmount(gap);
    document.getElementById('allocationGap').classList.toggle('ok-text', Math.abs(gap) < 0.01);
    document.getElementById('allocationGap').classList.toggle('danger-text', gap < -0.01);
  }

  function updateBankTotals() {
    CONFIG.columns.slice(2).forEach((columnConfig, offset) => {
      const column = offset + 2;
      const total = CONFIG.invoices.reduce((sum, invoice, row) => (
        sum + (getCellNumericValue(row, column, new Set()) || 0)
      ), 0);
      document.getElementById(`bankTotal-${column}`).textContent = formatAmount(total);
    });
  }

  function updateRowStatus() {
    CONFIG.invoices.forEach((invoice, row) => {
      const allocated = getRowAllocated(row);
      const difference = invoice.pending - allocated;
      const rowEl = document.querySelector(`#sheetBody tr:nth-child(${row + 1})`);

      rowEl.classList.toggle('row-balanced', Math.abs(difference) < 0.01);
      rowEl.classList.toggle('row-overallocated', difference < -0.01);
      rowEl.title = Math.abs(difference) < 0.01
        ? 'Factura cuadrada'
        : `Diferencia pendiente: ${formatAmount(difference)}`;
    });
  }

  function updateSelectionSummary() {
    const selectedValues = getSelectedCells()
      .map((cell) => getCellNumericValue(
        Number(cell.dataset.row),
        Number(cell.dataset.column),
        new Set()
      ))
      .filter((value) => value !== null);

    const sum = selectedValues.reduce((total, value) => total + value, 0);
    document.getElementById('selectedSum').textContent = formatAmount(sum);
  }

  function getSelectedCells() {
    return Array.from(document.querySelectorAll('.sheet-cell'))
      .filter((cell) => state.selectedKeys.has(getCellKey(Number(cell.dataset.row), Number(cell.dataset.column))));
  }

  function focusCell(row, column) {
    const targetInput = getInputAt(row, column);

    if (!targetInput) {
      return;
    }

    state.selectionBaseKeys = new Set();
    selectRange({ row, column }, { row, column });
    targetInput.focus();
    if (!targetInput.readOnly) targetInput.select();
  }

  function updateMessage(hasInvalidValue) {
    const messageArea = document.getElementById('messageArea');

    if (hasInvalidValue) {
      messageArea.textContent = 'Hay una celda editable con un valor no numerico. Corrigela para que entre en el reparto.';
      messageArea.className = 'message warning';
      return;
    }

    messageArea.textContent = 'Reparte cada factura entre los bancos. Usa formulas como =B1-C1 o =SUMA(C1:G1). Ctrl permite seleccionar rangos no continuos.';
    messageArea.className = 'message';
  }

  function clearSelection() {
    state.anchor = null;
    state.selectedKeys = new Set();
    state.selectionBaseKeys = new Set();

    document.querySelectorAll('.sheet-cell').forEach((cell) => {
      cell.classList.remove('selected', 'active-cell');
    });

    updateSelectionSummary();
  }

  function seedExampleAllocations() {
    const seeds = [
      [4000, 3000, 2450, 3000, 0],
      [2000, 2000, 0, 2320, 2000],
      [5000, 4680, 3000, 0, 3000],
      [0, 1200, 1190, 2000, 0],
      [3000, 2200, 2000, 2000, 0],
      [4000, 0, 3875, 2000, 2000],
      [1000, 1350, 2000, 0, 2000],
      [6000, 4000, 3140, 2000, 2000],
      [1280, 2000, 0, 2000, 0],
      [3000, 2960, 2000, 1000, 2000]
    ];

    seeds.forEach((rowValues, row) => {
      rowValues.forEach((value, bankIndex) => {
        const input = getInputAt(row, bankIndex + 2);
        input.value = value ? formatAmount(value) : '';
      });
    });
  }

  function init() {
    buildSheet();
    seedExampleAllocations();
    updateMessage(false);
    updateAllSummaries();

    document.addEventListener('mouseup', handleMouseUp);
    document.getElementById('clearSelectionButton').addEventListener('click', clearSelection);
  }

  document.addEventListener('DOMContentLoaded', init);
}());
