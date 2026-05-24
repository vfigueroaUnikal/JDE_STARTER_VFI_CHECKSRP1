const APP_CONFIG = {
    title: 'JDE Integrated External Form',
    subtitle: 'Plantilla dual JDE/LOCAL con AIS Server',
    masterParamName: 'AN8',
    localFallbackMasterValue: '1001',
    addressBook: {
        tableName: 'F0101',
        returnControlIDs: 'F0101.AN8|F0101.ALPH',
        fromAn8: '1',
        toAn8: '100',
        maxPageSize: '100'
    },
    addressBookEdit: {
        formName: 'P01012_W01012B',
        revisionFormOID: 'W01012A',
        version: 'ZJDE0001',
        an8QbeControlId: '1[19]',
        findButtonControlId: '15',
        selectRowControlId: '1.0',
        selectButtonControlId: '14',
        alphaNameControlId: '28',
        okButtonControlId: '11',
        closeButtonControlId: '12',
        returnControlIDs: '1[19,20]',
        maxPageSize: '10',
        outputType: 'VERSION2',
        stackId: 0,
        stateId: 0
    },
    udcForm: {
        formName: 'P0004A_W0004AA',
        version: 'ZJDE0001',
        systemCode: '01',
        userDefinedCode: '02',
        systemCodeControlId: '16',
        userDefinedCodeControlId: '18',
        findButtonControlId: '22',
        returnControlIDs: '1[10,11]',
        maxPageSize: '100',
        outputType: 'VERSION2',
        stackId: 0,
        stateId: 0
    },
    getUdcBsfn: {
        name: 'GetUDC',
        fallbackName: 'Get Udc',
        languageParamId: 6,
        systemCodeParamId: 2,
        recordTypeParamId: 3,
        keyParamId: 4,
        description1ParamId: 7,
        description2ParamId: 8
    },
    bankCommissionOrchestration: {
        name: 'ORCH_Q87_JRL_COMISIONBANCARIA',
        inputBankName: 'Description001',
        amountKeys: [
            'ImporteComision',
            'importeComision',
            'Comision',
            'comision',
            'Amount',
            'amount',
            'mnAmount',
            'mnImporteComision'
        ]
    }
};

const STATE = {
    masterValue: '',
    activeMode: 'TABLE',
    modifyAn8: '',
    bsfnDescription: '',
    bankCommissionAmount: '',
    addressRows: [],
    udcRows: [],
    log: []
};

function byId(id) {
    return document.getElementById(id);
}

function escHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function redactSensitiveText(value) {
    return String(value || '')
        .replace(/("?(?:password|pass|pwd|token)"?\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,}]+)/gi, '$1"***"')
        .replace(/((?:password|pass|pwd|token)\s+)([^\s,}]+)/gi, '$1***');
}

function appendLog(text) {
    STATE.log.push(redactSensitiveText(text));
    var logEl = byId('ais-log');
    if (logEl) {
        logEl.textContent = STATE.log.join('\n');
        logEl.scrollTop = logEl.scrollHeight;
    }
}

function toggleLog() {
    var logEl = byId('ais-log');
    var arrow = byId('log-arrow');
    var visible = logEl && logEl.style.display !== 'none';
    if (logEl) logEl.style.display = visible ? 'none' : 'block';
    if (arrow) arrow.innerHTML = visible ? ico('chevron-right', 14) : ico('chevron-down', 14);
}

function appendAisCallLog(entry) {
    appendLog(formatAisCallLogLine(entry || {}));
}

function formatAisCallLogLine(call) {
    var pieces = [
        '[AIS]',
        call.status || '-',
        call.endpoint || '-'
    ];
    if (call.targetName) pieces.push(call.targetName);
    if (call.httpStatus) pieces.push('HTTP ' + call.httpStatus);
    if (call.durationMs != null) pieces.push(call.durationMs + ' ms');
    if (call.message) pieces.push(call.message);

    return [
        pieces.join(' '),
        'URL: ' + (call.serviceUrl || '-'),
        'JSON llamada:',
        call.requestJson || '{}',
        'JSON retorno:',
        call.responseJson || '{}',
        ''
    ].join('\n');
}

function setConnectionStatus(type, text) {
    var el = byId('connection-status');
    if (!el) return;
    el.className = 'status-badge status-' + type;
    el.textContent = text;
}

function showLoading(show, text) {
    var section = byId('loading-section');
    var label = byId('loading-text');
    if (label && text) label.textContent = text;
    if (section) section.hidden = !show;
}

function showError(message) {
    var section = byId('error-section');
    var label = byId('error-message');
    if (label) label.textContent = message;
    if (section) section.hidden = false;
}

function hideError() {
    var section = byId('error-section');
    if (section) section.hidden = true;
}

function readJDEMasterParam() {
    if (typeof FISTRUCT !== 'undefined' && FISTRUCT && FISTRUCT[0]) {
        return AISClient.val(FISTRUCT[0]);
    }
    return '';
}

function resolveMasterParam() {
    var queryValue = new URLSearchParams(window.location.search).get(APP_CONFIG.masterParamName);
    if (AISClient.isJDEMode()) return readJDEMasterParam();
    return queryValue || APP_CONFIG.localFallbackMasterValue;
}

function updateHeader() {
    byId('app-title').textContent = APP_CONFIG.title;
    byId('app-subtitle').textContent = APP_CONFIG.subtitle;
    byId('context-label').textContent = APP_CONFIG.masterParamName;
    byId('context-value').textContent = STATE.masterValue || '-';
    byId('context-mode').textContent = 'Modo ' + AISClient.getMode();
    byId('context-env').textContent = 'Entorno ' + (AISClient.getCurrentEnvironment() || '-');
}

function updateSummary() {
    byId('summary-master').textContent = STATE.masterValue || '-';
    byId('summary-mode').textContent = AISClient.getMode() || '-';
    byId('summary-env').textContent = AISClient.getCurrentEnvironment() || '-';
    byId('summary-user').textContent = AISClient.getCurrentUser() || '-';
}

function renderWorkMode() {
    var addressSection = byId('address-section');
    var udcSection = byId('udc-section');
    var modifySection = byId('modify-section');
    var bsfnSection = byId('bsfn-section');
    var orchestratorSection = byId('orchestrator-section');

    if (addressSection) addressSection.hidden = STATE.activeMode !== 'TABLE';
    if (udcSection) udcSection.hidden = STATE.activeMode !== 'SCREEN';
    if (modifySection) modifySection.hidden = STATE.activeMode !== 'MODIFY';
    if (bsfnSection) bsfnSection.hidden = STATE.activeMode !== 'BSFN';
    if (orchestratorSection) orchestratorSection.hidden = STATE.activeMode !== 'ORCHESTRATOR';

    document.querySelectorAll('[data-mode]').forEach(function (button) {
        var isActive = button.getAttribute('data-mode') === STATE.activeMode;
        button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (STATE.activeMode === 'MODIFY' || STATE.activeMode === 'BSFN' || STATE.activeMode === 'ORCHESTRATOR') {
        window.setTimeout(function () {
            var input = STATE.activeMode === 'MODIFY' ? byId('modify-an8-input') : (STATE.activeMode === 'BSFN' ? byId('bsfn-ky-input') : byId('bank-name-input'));
            if (input) input.focus();
        }, 0);
    }
}

async function loadActiveModeData() {
    if (STATE.activeMode === 'TABLE') {
        await loadAddressBookGrid();
    } else if (STATE.activeMode === 'SCREEN') {
        await loadUDCGrid();
    }
}

async function setWorkMode(mode) {
    if (['TABLE', 'SCREEN', 'MODIFY', 'BSFN', 'ORCHESTRATOR'].indexOf(mode) < 0 || STATE.activeMode === mode) return;
    STATE.activeMode = mode;
    hideError();
    renderWorkMode();

    if (mode === 'MODIFY' || mode === 'BSFN' || mode === 'ORCHESTRATOR') return;

    showLoading(true, mode === 'TABLE' ? 'Consultando F0101...' : 'Consultando P0004A...');
    try {
        await loadActiveModeData();
    } catch (error) {
        showError(error.message || 'Error al consultar datos');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

async function handleModifyAn8Submit(event) {
    event.preventDefault();
    var input = byId('modify-an8-input');
    var status = byId('modify-status');
    var value = input ? input.value.trim() : '';

    if (!/^\d+$/.test(value)) {
        if (status) {
            status.className = 'modal-status modal-status-warning';
            status.textContent = 'Introduce un AN8 numerico.';
        }
        if (input) input.focus();
        return;
    }

    STATE.modifyAn8 = value;
    if (status) {
        status.className = 'modal-status';
        status.textContent = 'Modificando nombre alpha...';
    }

    showLoading(true, 'Modificando libro de direcciones...');
    try {
        var result = await appendDotToAddressBookName(value);
        if (status) {
            status.className = 'modal-status modal-status-success';
            status.textContent = 'Nombre actualizado: ' + result.newName;
        }
        await loadAddressBookGrid();
    } catch (error) {
        if (status) {
            status.className = 'modal-status modal-status-warning';
            status.textContent = error.message || 'Error al modificar AN8.';
        }
        showError(error.message || 'Error al modificar AN8');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

function buildGetUdcBsfnPayload(values, name) {
    var config = APP_CONFIG.getUdcBsfn;
    return {
        name: name || config.name,
        isAsync: false,
        inParams: [{
            id: config.languageParamId,
            value: values.lngp
        }, {
            id: config.systemCodeParamId,
            value: values.sy
        }, {
            id: config.recordTypeParamId,
            value: values.rt
        }, {
            id: config.keyParamId,
            value: values.ky
        }]
    };
}

function findBsfnParamValue(source, paramId) {
    if (!source || typeof source !== 'object') return '';

    var directKeys = [String(paramId), 'id_' + paramId, 'param' + paramId];
    for (var i = 0; i < directKeys.length; i += 1) {
        if (source[directKeys[i]] != null) return AISClient.val(source[directKeys[i]]);
    }

    var arrayKeys = ['outParams', 'output', 'outputs', 'parameters', 'params'];
    for (var j = 0; j < arrayKeys.length; j += 1) {
        var list = source[arrayKeys[j]];
        if (Array.isArray(list)) {
            for (var k = 0; k < list.length; k += 1) {
                var item = list[k];
                if (item && String(item.id || item.name || item.parameterId) === String(paramId)) {
                    return AISClient.val(item.value != null ? item.value : item);
                }
            }
        }
    }

    var keys = Object.keys(source);
    for (var n = 0; n < keys.length; n += 1) {
        var value = source[keys[n]];
        if (value && typeof value === 'object') {
            var nested = findBsfnParamValue(value, paramId);
            if (nested) return nested;
        }
    }
    return '';
}

function findBsfnValueByNames(source, names) {
    if (!source || typeof source !== 'object') return '';
    var keys = Object.keys(source);
    for (var i = 0; i < keys.length; i += 1) {
        var key = keys[i];
        for (var j = 0; j < names.length; j += 1) {
            if (String(key).toUpperCase() === String(names[j]).toUpperCase()) {
                return AISClient.val(source[key]);
            }
        }
    }

    var arrayKeys = ['outParams', 'output', 'outputs', 'parameters', 'params'];
    for (var a = 0; a < arrayKeys.length; a += 1) {
        var list = source[arrayKeys[a]];
        if (Array.isArray(list)) {
            for (var b = 0; b < list.length; b += 1) {
                var item = list[b];
                var itemName = item && (item.name || item.alias || item.longName || item.id);
                for (var c = 0; c < names.length; c += 1) {
                    if (String(itemName).toUpperCase() === String(names[c]).toUpperCase()) {
                        return AISClient.val(item.value != null ? item.value : item);
                    }
                }
            }
        }
    }

    for (var n = 0; n < keys.length; n += 1) {
        var value = source[keys[n]];
        if (value && typeof value === 'object') {
            var nested = findBsfnValueByNames(value, names);
            if (nested) return nested;
        }
    }
    return '';
}

function normalizeGetUdcResult(response, values) {
    assertAisResponseOk(response, 'Ejecutar GetUDC');
    var config = APP_CONFIG.getUdcBsfn;
    var dl01 = findBsfnValueByNames(response, ['DL01', 'szDescription001', 'sDescription001', 'description001']);
    var description1 = dl01 || findBsfnParamValue(response, config.description1ParamId);
    var description2 = findBsfnParamValue(response, config.description2ParamId);
    return {
        description1: description1,
        description2: description2,
        display: description1 || ''
    };
}

async function executeGetUdcBsfn(values) {
    var config = APP_CONFIG.getUdcBsfn;
    var lastError = null;
    var names = [config.name, config.fallbackName].filter(function (name, index, list) {
        return name && list.indexOf(name) === index;
    });

    for (var i = 0; i < names.length; i += 1) {
        try {
            var response = await AISClient.bsfnRaw(buildGetUdcBsfnPayload(values, names[i]));
            return normalizeGetUdcResult(response, values);
        } catch (error) {
            lastError = error;
            appendLog('[WARN] Fallo BSFN ' + names[i] + ': ' + (error.message || error));
        }
    }

    throw lastError || new Error('No se pudo ejecutar GetUDC.');
}

async function handleGetUdcSubmit(event) {
    event.preventDefault();
    var values = {
        sy: (byId('bsfn-sy-input').value || '').trim().toUpperCase(),
        rt: (byId('bsfn-rt-input').value || '').trim().toUpperCase(),
        ky: (byId('bsfn-ky-input').value || '').trim().toUpperCase(),
        lngp: (byId('bsfn-lngp-input').value || '').trim().toUpperCase()
    };
    var status = byId('bsfn-status');
    var resultBox = byId('bsfn-result');
    var description = byId('bsfn-description');

    if (!values.sy || !values.rt || !values.ky) {
        if (status) {
            status.className = 'modal-status modal-status-warning';
            status.textContent = 'Introduce SY, RT y KY.';
        }
        return;
    }

    if (status) {
        status.className = 'modal-status';
        status.textContent = 'Ejecutando GetUDC...';
    }
    if (resultBox) resultBox.hidden = true;
    showLoading(true, 'Ejecutando BSFN GetUDC...');

    try {
        var result = await executeGetUdcBsfn(values);
        STATE.bsfnDescription = result.display;
        if (description) description.textContent = result.display || '-';
        if (resultBox) resultBox.hidden = false;
        if (status) {
            status.className = 'modal-status modal-status-success';
            status.textContent = result.description1 ? 'DL01 recuperada.' : 'BSFN ejecutada sin DL01.';
        }
        appendLog('[INFO] GetUDC ' + values.sy + '/' + values.rt + '/' + values.ky + ' DL01: ' + (result.display || '-'));
    } catch (error) {
        if (status) {
            status.className = 'modal-status modal-status-warning';
            status.textContent = error.message || 'Error al ejecutar GetUDC.';
        }
        showError(error.message || 'Error al ejecutar GetUDC');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

function buildBankCommissionPayload(bankName) {
    var config = APP_CONFIG.bankCommissionOrchestration;
    var payload = {};
    payload[config.inputBankName] = bankName;
    return payload;
}

function findDeepValueByKeys(source, keys) {
    if (!source || typeof source !== 'object') return '';
    var sourceKeys = Object.keys(source);
    for (var i = 0; i < sourceKeys.length; i += 1) {
        var key = sourceKeys[i];
        for (var j = 0; j < keys.length; j += 1) {
            if (String(key).toUpperCase() === String(keys[j]).toUpperCase()) {
                return AISClient.val(source[key]);
            }
        }
    }

    for (var n = 0; n < sourceKeys.length; n += 1) {
        var value = source[sourceKeys[n]];
        if (Array.isArray(value)) {
            for (var a = 0; a < value.length; a += 1) {
                var nestedArrayValue = findDeepValueByKeys(value[a], keys);
                if (nestedArrayValue !== '') return nestedArrayValue;
            }
        } else if (value && typeof value === 'object') {
            var nestedValue = findDeepValueByKeys(value, keys);
            if (nestedValue !== '') return nestedValue;
        }
    }
    return '';
}

function findCommissionAmount(response) {
    var keys = APP_CONFIG.bankCommissionOrchestration.amountKeys;
    var amount = findDeepValueByKeys(response, keys);
    if (amount !== '') return amount;

    var sourceKeys = response && typeof response === 'object' ? Object.keys(response) : [];
    for (var i = 0; i < sourceKeys.length; i += 1) {
        var key = sourceKeys[i];
        if (/comisi[oó]n|commission|importe|amount/i.test(key)) {
            return AISClient.val(response[key]);
        }
    }
    return '';
}

async function executeBankCommissionOrchestration(bankName) {
    var config = APP_CONFIG.bankCommissionOrchestration;
    var response = await AISClient.orchestrationRaw(config.name, buildBankCommissionPayload(bankName));
    assertAisResponseOk(response, 'Ejecutar ' + config.name);
    var amount = findCommissionAmount(response);
    if (amount === '') throw new Error('La orquestacion no devolvio importe de comision reconocible.');
    return {
        amount: amount,
        response: response
    };
}

async function handleBankCommissionSubmit(event) {
    event.preventDefault();
    var input = byId('bank-name-input');
    var status = byId('bank-commission-status');
    var resultBox = byId('bank-commission-result');
    var amountEl = byId('bank-commission-amount');
    var bankName = input ? input.value.trim() : '';

    if (!bankName) {
        if (status) {
            status.className = 'modal-status modal-status-warning';
            status.textContent = 'Introduce el nombre del banco.';
        }
        if (input) input.focus();
        return;
    }

    if (status) {
        status.className = 'modal-status';
        status.textContent = 'Ejecutando orquestacion...';
    }
    if (resultBox) resultBox.hidden = true;
    showLoading(true, 'Ejecutando orchestrator...');

    try {
        var result = await executeBankCommissionOrchestration(bankName);
        STATE.bankCommissionAmount = result.amount;
        if (amountEl) amountEl.textContent = result.amount;
        if (resultBox) resultBox.hidden = false;
        if (status) {
            status.className = 'modal-status modal-status-success';
            status.textContent = 'Importe de comision recuperado.';
        }
        appendLog('[INFO] ORCH_Q87_JRL_COMISIONBANCARIA ' + bankName + ': ' + result.amount);
    } catch (error) {
        if (status) {
            status.className = 'modal-status modal-status-warning';
            status.textContent = error.message || 'Error al ejecutar la orquestacion.';
        }
        showError(error.message || 'Error al ejecutar la orquestacion');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

function renderInfoModalContent() {
    var body = byId('info-modal-body');
    if (!body) return;

    var envCode = AISClient.getCurrentEnvironment() || '';
    var envConfig = AISClient.ENVIRONMENTS[envCode];
    var html = '';

    html += '<div class="info-card">';
    html += infoRow('Version', AISClient.getVersion());
    html += infoRow('Usuario', AISClient.getCurrentUser() || '-');
    html += infoRow('Modo', AISClient.getMode());
    html += infoRow('Entorno', envCode + (envConfig ? ' - ' + envConfig.label : ''));

    if (AISClient.isLocalMode()) {
        var options = AISClient.getEnvironmentOptions().map(function (option) {
            var selected = option.code === envCode ? ' selected' : '';
            return '<option value="' + escHtml(option.code) + '"' + selected + '>' + escHtml(option.code + ' - ' + option.label) + '</option>';
        }).join('');
        html += '<label class="modal-fieldset">';
        html += '<span class="modal-fieldset-title">Entorno local</span>';
        html += '<select class="modal-select" id="local-env-select">' + options + '</select>';
        html += '</label>';
        html += '<p class="modal-info">En LOCAL el entorno puede cambiarse desde este modal. En JDE se hereda de la sesion activa.</p>';
    } else {
        html += '<p class="modal-info">El entorno se hereda de la sesion activa de JD Edwards y no se puede modificar desde esta pantalla.</p>';
    }

    html += '</div>';
    body.innerHTML = html;

    var selector = byId('local-env-select');
    if (selector) {
        selector.addEventListener('change', function () {
            changeLocalEnvironment(selector.value);
        });
    }
}

function infoRow(label, value) {
    return '<div class="info-row"><span class="info-row-label">' + escHtml(label) + '</span><span class="info-row-value">' + escHtml(value || '-') + '</span></div>';
}

function openModal(id) {
    var modal = byId(id);
    if (modal) modal.hidden = false;
}

function closeModal(id) {
    var modal = byId(id);
    if (modal) modal.hidden = true;
}

function requestLocalPassword(context) {
    return new Promise(function (resolve, reject) {
        var modal = byId('local-password-modal');
        var form = byId('local-password-form');
        var userInput = byId('local-username-input');
        var passwordInput = byId('local-password-input');
        var cancel = byId('local-password-cancel');
        var status = byId('local-password-status');

        if (!modal || !form || !userInput || !passwordInput || !cancel) {
            reject(new Error('Modal de credenciales LOCAL no disponible.'));
            return;
        }

        byId('local-password-env').textContent = context.environment || '-';
        byId('local-password-url').textContent = context.baseUrl || '-';
        if (status) status.textContent = '';
        userInput.value = context.username || '';
        passwordInput.value = '';

        function cleanup() {
            form.removeEventListener('submit', handleSubmit);
            cancel.removeEventListener('click', handleCancel);
            passwordInput.value = '';
            closeModal('local-password-modal');
        }

        function handleSubmit(event) {
            event.preventDefault();
            var username = userInput.value.trim();
            var password = passwordInput.value;
            if (!username) {
                if (status) {
                    status.className = 'modal-status modal-status-warning';
                    status.textContent = 'Introduce el usuario para continuar.';
                }
                userInput.focus();
                return;
            }
            if (!password) {
                if (status) {
                    status.className = 'modal-status modal-status-warning';
                    status.textContent = 'Introduce el password para continuar.';
                }
                passwordInput.focus();
                return;
            }
            cleanup();
            resolve({
                username: username,
                password: password
            });
        }

        function handleCancel() {
            cleanup();
            reject(new Error('Autenticacion LOCAL cancelada por el usuario.'));
        }

        form.addEventListener('submit', handleSubmit);
        cancel.addEventListener('click', handleCancel);
        openModal('local-password-modal');
        window.setTimeout(function () {
            if (userInput.value) passwordInput.focus();
            else userInput.focus();
        }, 0);
    });
}

function openInfoModal() {
    renderInfoModalContent();
    openModal('info-modal');
}

function renderExampleModal() {
    var body = byId('edit-modal-body');
    var status = byId('edit-modal-status');
    if (status) {
        status.textContent = '';
        status.className = 'modal-status';
    }
    body.innerHTML = ''
        + '<div class="modal-fieldset">'
        + '<span class="modal-fieldset-title">Identificacion</span>'
        + '<div class="modal-value-readonly"><span>' + escHtml(APP_CONFIG.masterParamName) + '</span><strong>' + escHtml(STATE.masterValue || '-') + '</strong></div>'
        + '<p class="modal-info">Mantener las claves de JDE separadas de los datos editables.</p>'
        + '</div>'
        + '<label class="modal-fieldset">'
        + '<span class="modal-fieldset-title">Datos editables</span>'
        + '<textarea id="example-notes" class="modal-textarea" rows="5" placeholder="Sustituir por campos reales del proyecto"></textarea>'
        + '</label>';
    openModal('edit-modal');
}

function saveExampleModal() {
    var status = byId('edit-modal-status');
    var notes = byId('example-notes');
    if (!status) return;
    if (!notes || !notes.value.trim()) {
        status.className = 'modal-status modal-status-warning';
        status.textContent = 'Sin cambios';
        return;
    }
    status.className = 'modal-status modal-status-success';
    status.textContent = 'Guardado de ejemplo correcto';
}

function buildAddressBookConditions() {
    return [{
        controlId: 'F0101.AN8',
        operator: 'BETWEEN',
        value: [{
            content: APP_CONFIG.addressBook.fromAn8,
            specialValueId: 'LITERAL'
        }, {
            content: APP_CONFIG.addressBook.toAn8,
            specialValueId: 'LITERAL'
        }]
    }];
}

function buildAddressBookByAn8Conditions(an8) {
    return [{
        controlId: 'F0101.AN8',
        operator: 'EQUAL',
        value: [{
            content: an8,
            specialValueId: 'LITERAL'
        }]
    }];
}

function buildOpenAddressBookRevisionPayload(an8) {
    var config = APP_CONFIG.addressBookEdit;
    return {
        formName: config.formName,
        version: config.version,
        action: 'open',
        outputType: config.outputType,
        formRequest: {
            maxPageSize: config.maxPageSize,
            returnControlIDs: config.returnControlIDs,
            formActions: [{
                command: 'SetQBEValue',
                controlID: config.an8QbeControlId,
                value: an8
            }, {
                command: 'DoAction',
                controlID: config.findButtonControlId
            }, {
                command: 'SelectRow',
                controlID: config.selectRowControlId
            }, {
                command: 'DoAction',
                controlID: config.selectButtonControlId
            }],
            formName: config.formName,
            version: config.version,
            formServiceAction: 'R',
            bypassFormServiceEREvent: true
        },
        stackId: config.stackId,
        stateId: config.stateId
    };
}

function buildSaveAddressBookAlphaPayload(stackResponse, newAlphaName) {
    var config = APP_CONFIG.addressBookEdit;
    return {
        action: 'execute',
        outputType: config.outputType,
        actionRequest: {
            formOID: config.revisionFormOID,
            formActions: [{
                command: 'SetControlValue',
                controlID: config.alphaNameControlId,
                value: newAlphaName
            }, {
                command: 'DoAction',
                controlID: config.okButtonControlId
            }],
            bypassFormServiceEREvent: true
        },
        stackId: stackResponse.stackId,
        stateId: stackResponse.stateId,
        rid: stackResponse.rid,
        dataRequestNext: false,
        byPassRender: false
    };
}

function buildCloseAddressBookPayload(stackResponse) {
    var config = APP_CONFIG.addressBookEdit;
    return {
        action: 'execute',
        outputType: config.outputType,
        actionRequest: {
            formOID: config.revisionFormOID,
            formActions: [{
                command: 'DoAction',
                controlID: config.closeButtonControlId
            }],
            bypassFormServiceEREvent: true
        },
        stackId: stackResponse.stackId,
        stateId: stackResponse.stateId,
        rid: stackResponse.rid,
        dataRequestNext: false,
        byPassRender: false
    };
}

function getNestedValue(source, paths) {
    for (var i = 0; i < paths.length; i += 1) {
        var current = source;
        for (var j = 0; j < paths[i].length; j += 1) {
            if (current == null) break;
            current = current[paths[i][j]];
        }
        if (current != null && current !== '') return AISClient.val(current);
    }
    return '';
}

function findValueByKeyPattern(source, patterns) {
    if (!source || typeof source !== 'object') return '';
    var keys = Object.keys(source);
    for (var i = 0; i < keys.length; i += 1) {
        var key = keys[i];
        for (var j = 0; j < patterns.length; j += 1) {
            if (patterns[j].test(key)) return AISClient.val(source[key]);
        }
    }
    return '';
}

function findRowset(source) {
    if (!source || typeof source !== 'object') return [];
    if (Array.isArray(source.rowset)) return source.rowset;
    if (source.data && source.data.gridData && Array.isArray(source.data.gridData.rowset)) return source.data.gridData.rowset;

    var keys = Object.keys(source);
    for (var i = 0; i < keys.length; i += 1) {
        var value = source[keys[i]];
        if (value && typeof value === 'object') {
            var nested = findRowset(value);
            if (nested.length) return nested;
        }
    }
    return [];
}

function normalizeAddressBookRows(response) {
    return findRowset(response).map(function (row) {
        return {
            an8: getNestedValue(row, [
                ['F0101.AN8'],
                ['F0101_AN8'],
                ['mnAddressNumber'],
                ['AN8'],
                ['z_AN8']
            ]) || findValueByKeyPattern(row, [/AN8$/i, /AddressNumber/i]),
            name: getNestedValue(row, [
                ['F0101.ALPH'],
                ['F0101_ALPH'],
                ['sAlphaName'],
                ['ALPH'],
                ['z_ALPH']
            ]) || findValueByKeyPattern(row, [/ALPH$/i, /AlphaName/i])
        };
    }).filter(function (row) {
        return row.an8 || row.name;
    }).sort(function (left, right) {
        return Number(left.an8 || 0) - Number(right.an8 || 0);
    });
}

function renderAddressBookGrid(rows) {
    var tbody = byId('address-table-body');
    var tableWrap = byId('address-table-wrap');
    var empty = byId('address-empty');
    var count = byId('address-count');
    var safeRows = rows || [];

    if (count) count.textContent = safeRows.length + (safeRows.length === 1 ? ' registro' : ' registros');
    if (!tbody || !tableWrap || !empty) return;

    tbody.innerHTML = safeRows.map(function (row) {
        return '<tr>'
            + '<td class="code-value">' + escHtml(row.an8 || '-') + '</td>'
            + '<td>' + escHtml(row.name || '-') + '</td>'
            + '</tr>';
    }).join('');

    tableWrap.hidden = safeRows.length === 0;
    empty.hidden = safeRows.length !== 0;
}

async function loadAddressBookGrid() {
    var response = await AISClient.dataService(
        APP_CONFIG.addressBook.tableName,
        APP_CONFIG.addressBook.returnControlIDs,
        buildAddressBookConditions(),
        APP_CONFIG.addressBook.maxPageSize
    );

    STATE.addressRows = normalizeAddressBookRows(response);
    renderAddressBookGrid(STATE.addressRows);
    appendLog('[INFO] F0101 cargado: ' + STATE.addressRows.length + ' registros');
}

function buildUDCFormServicePayload() {
    var config = APP_CONFIG.udcForm;
    return {
        formName: config.formName,
        version: config.version,
        action: 'open',
        outputType: config.outputType,
        formRequest: {
            maxPageSize: config.maxPageSize,
            returnControlIDs: config.returnControlIDs,
            formActions: [{
                command: 'SetControlValue',
                controlID: config.systemCodeControlId,
                value: config.systemCode
            }, {
                command: 'SetControlValue',
                controlID: config.userDefinedCodeControlId,
                value: config.userDefinedCode
            }, {
                command: 'DoAction',
                controlID: config.findButtonControlId
            }],
            formName: config.formName,
            version: config.version,
            formServiceAction: 'R',
            bypassFormServiceEREvent: true
        },
        stackId: config.stackId,
        stateId: config.stateId
    };
}

function normalizeUDCRows(response) {
    return findRowset(response).map(function (row) {
        var preferredCode = getNestedValue(row, [['z_KY_10'], ['Z_KY_10']]);
        var preferredDescription = getNestedValue(row, [['z_DL01_11'], ['Z_DL01_11']]);
        return {
            code: preferredCode || getNestedValue(row, [
                ['1[10]'],
                ['10'],
                ['Códigos'],
                ['Codigos'],
                ['KY'],
                ['z_KY'],
                ['sCodes']
            ]) || findValueByKeyPattern(row, [/^10$/i, /C[oó]digos/i, /^KY$/i, /_KY$/i, /Codes/i]),
            description1: preferredDescription || getNestedValue(row, [
                ['1[11]'],
                ['11'],
                ['Descripción 01'],
                ['Descripcion_01'],
                ['Descripcion 01'],
                ['DL01'],
                ['z_DL01'],
                ['sDescription001']
            ]) || findValueByKeyPattern(row, [/^11$/i, /Descripci[oó]n_?0?1/i, /DL01$/i, /Description0?1/i])
        };
    }).filter(function (row) {
        return row.code || row.description1;
    }).sort(function (left, right) {
        return String(left.code || '').localeCompare(String(right.code || ''), 'es', {
            numeric: true,
            sensitivity: 'base'
        });
    });
}

function renderUDCGrid(rows) {
    var tbody = byId('udc-table-body');
    var tableWrap = byId('udc-table-wrap');
    var empty = byId('udc-empty');
    var count = byId('udc-count');
    var safeRows = rows || [];

    if (count) count.textContent = safeRows.length + (safeRows.length === 1 ? ' registro' : ' registros');
    if (!tbody || !tableWrap || !empty) return;

    tbody.innerHTML = safeRows.map(function (row) {
        return '<tr>'
            + '<td class="code-value">' + escHtml(row.code || '-') + '</td>'
            + '<td>' + escHtml(row.description1 || '-') + '</td>'
            + '</tr>';
    }).join('');

    tableWrap.hidden = safeRows.length === 0;
    empty.hidden = safeRows.length !== 0;
}

async function loadUDCGrid() {
    var request = buildUDCFormServicePayload();
    var response = await AISClient.appStackRaw(request);

    STATE.udcRows = normalizeUDCRows(response);
    renderUDCGrid(STATE.udcRows);
    appendLog('[INFO] P0004A cargado: ' + STATE.udcRows.length + ' registros');
}

async function getAddressBookNameByAn8(an8) {
    var response = await AISClient.dataService(
        APP_CONFIG.addressBook.tableName,
        APP_CONFIG.addressBook.returnControlIDs,
        buildAddressBookByAn8Conditions(an8),
        '1'
    );
    var rows = normalizeAddressBookRows(response);
    if (!rows.length) throw new Error('No se encontro el AN8 ' + an8 + ' en F0101.');
    return rows[0].name || '';
}

function assertAisResponseOk(response, context) {
    if (!response) throw new Error(context + ': AIS no devolvio respuesta.');
    if (response.status === 'ERROR' || response.exception) {
        throw new Error(context + ': ' + (response.message || response.exception || 'Error AIS'));
    }
    if (Array.isArray(response.sysErrors) && response.sysErrors.length) {
        throw new Error(context + ': ' + JSON.stringify(response.sysErrors));
    }
    Object.keys(response).forEach(function (key) {
        var form = response[key];
        if (key.indexOf('fs_') === 0 && form && Array.isArray(form.errors) && form.errors.length) {
            throw new Error(context + ': ' + JSON.stringify(form.errors));
        }
    });
}

async function appendDotToAddressBookName(an8) {
    var currentName = await getAddressBookNameByAn8(an8);
    var newName = currentName + '.';
    var openResponse = await AISClient.appStackRaw(buildOpenAddressBookRevisionPayload(an8));
    assertAisResponseOk(openResponse, 'Abrir libro de direcciones');

    var saveResponse = await AISClient.appStackRaw(buildSaveAddressBookAlphaPayload(openResponse, newName));
    assertAisResponseOk(saveResponse, 'Guardar nombre alpha');

    try {
        await AISClient.appStackRaw(buildCloseAddressBookPayload(saveResponse));
    } catch (error) {
        appendLog('[WARN] No se pudo cerrar P01012 despues de guardar: ' + (error.message || error));
    }

    appendLog('[INFO] Nombre alpha actualizado para AN8 ' + an8 + ': ' + currentName + ' -> ' + newName);
    return {
        an8: an8,
        previousName: currentName,
        newName: newName
    };
}

async function changeLocalEnvironment(code) {
    AISClient.setLocalEnvironment(code);
    var url = new URL(window.location.href);
    url.searchParams.set('ENV', code);
    window.history.replaceState({}, '', url.toString());
    renderInfoModalContent();
    await loadInitialData();
}

async function loadInitialData(options) {
    var loadOptions = options || {};
    hideError();
    showLoading(true, 'Inicializando...');
    setConnectionStatus('loading', 'Conectando...');

    try {
        STATE.masterValue = resolveMasterParam();
        if (!STATE.masterValue) throw new Error('No se recibio parametro maestro ' + APP_CONFIG.masterParamName);

        if (AISClient.isLocalMode()) {
            await AISClient.authenticate({
                forceCredentials: !!loadOptions.forceLocalCredentials
            });
        }

        updateHeader();
        updateSummary();
        renderWorkMode();
        await loadActiveModeData();
        byId('startup-badge').textContent = 'Listo';
        byId('startup-badge').className = 'panel-badge panel-badge-success';
        setConnectionStatus('connected', 'Conectado');
    } catch (error) {
        setConnectionStatus('disconnected', 'Desconectado');
        byId('startup-badge').textContent = 'Error';
        byId('startup-badge').className = 'panel-badge panel-badge-error';
        showError(error.message || 'Error al inicializar');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

async function refreshPage() {
    await loadInitialData({ forceLocalCredentials: true });
}

async function refreshAddressBookGrid() {
    hideError();
    showLoading(true, 'Consultando F0101...');
    try {
        await loadAddressBookGrid();
    } catch (error) {
        showError(error.message || 'Error al consultar F0101');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

async function refreshUDCGrid() {
    hideError();
    showLoading(true, 'Consultando P0004A...');
    try {
        await loadUDCGrid();
    } catch (error) {
        showError(error.message || 'Error al consultar P0004A');
        appendLog('[ERROR] ' + (error.stack || error.message || error));
    } finally {
        showLoading(false);
    }
}

(function init() {
    AISClient.setLogCallback(appendLog);
    AISClient.setRequestLogCallback(appendAisCallLog);
    AISClient.setPasswordProvider(requestLocalPassword);
    AISClient.detectMode();

    byId('btn-info').innerHTML = ico('info', 16);
    byId('btn-info').addEventListener('click', openInfoModal);
    byId('btn-refresh').innerHTML = ico('refresh', 14) + ' Recargar';
    byId('btn-refresh').addEventListener('click', refreshPage);
    byId('btn-refresh-grid').innerHTML = ico('refresh', 14) + ' Actualizar';
    byId('btn-refresh-grid').addEventListener('click', refreshAddressBookGrid);
    byId('btn-refresh-udc-grid').innerHTML = ico('refresh', 14) + ' Actualizar';
    byId('btn-refresh-udc-grid').addEventListener('click', refreshUDCGrid);
    document.querySelectorAll('[data-mode]').forEach(function (button) {
        button.addEventListener('click', function () {
            setWorkMode(button.getAttribute('data-mode'));
        });
    });
    byId('modify-an8-form').addEventListener('submit', handleModifyAn8Submit);
    byId('bsfn-get-udc-form').addEventListener('submit', handleGetUdcSubmit);
    byId('bank-commission-form').addEventListener('submit', handleBankCommissionSubmit);
    byId('btn-save-example').addEventListener('click', saveExampleModal);
    byId('btn-toggle-log').addEventListener('click', toggleLog);
    byId('log-arrow').innerHTML = ico('chevron-right', 14);

    document.querySelectorAll('[data-close-modal]').forEach(function (button) {
        button.addEventListener('click', function () {
            closeModal(button.getAttribute('data-close-modal'));
        });
    });

    updateHeader();
    loadInitialData();
})();
