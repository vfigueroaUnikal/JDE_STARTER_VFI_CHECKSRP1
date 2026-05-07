const APP_CONFIG = {
    title: 'JDE Integrated External Form',
    subtitle: 'Plantilla dual JDE/LOCAL con AIS Server',
    masterParamName: 'AN8',
    localFallbackMasterValue: '1001'
};

const STATE = {
    masterValue: '',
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

function appendLog(text) {
    STATE.log.push(text);
    var logEl = byId('technical-log');
    if (logEl) logEl.textContent = STATE.log.join('\n');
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

async function changeLocalEnvironment(code) {
    AISClient.setLocalEnvironment(code);
    var url = new URL(window.location.href);
    url.searchParams.set('ENV', code);
    window.history.replaceState({}, '', url.toString());
    renderInfoModalContent();
    await loadInitialData();
}

async function loadInitialData() {
    hideError();
    showLoading(true, 'Inicializando...');
    setConnectionStatus('loading', 'Conectando...');

    try {
        STATE.masterValue = resolveMasterParam();
        if (!STATE.masterValue) throw new Error('No se recibio parametro maestro ' + APP_CONFIG.masterParamName);

        if (AISClient.isLocalMode() && AISClient.CONFIG.username && AISClient.CONFIG.password) {
            await AISClient.authenticate();
        } else if (AISClient.isLocalMode()) {
            appendLog('[INFO] Credenciales LOCAL no configuradas. La plantilla se inicializa sin login AIS.');
        }

        updateHeader();
        updateSummary();
        byId('startup-badge').textContent = 'Listo';
        byId('startup-badge').className = 'panel-badge panel-badge-success';
        byId('workspace').textContent = 'Base cargada. Implementa aqui la consulta y renderizado funcional.';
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
    await loadInitialData();
}

(function init() {
    AISClient.setLogCallback(appendLog);
    AISClient.detectMode();

    byId('btn-info').innerHTML = ico('info', 16);
    byId('btn-info').addEventListener('click', openInfoModal);
    byId('btn-refresh').innerHTML = ico('refresh', 14) + ' Recargar';
    byId('btn-refresh').addEventListener('click', refreshPage);
    byId('btn-open-example').addEventListener('click', renderExampleModal);
    byId('btn-save-example').addEventListener('click', saveExampleModal);
    byId('btn-toggle-log').addEventListener('click', function () {
        var logEl = byId('technical-log');
        if (logEl) logEl.hidden = !logEl.hidden;
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (button) {
        button.addEventListener('click', function () {
            closeModal(button.getAttribute('data-close-modal'));
        });
    });

    updateHeader();
    loadInitialData();
})();
