const AISClient = (function () {
    const VERSION = '20260524-07';

    const ENVIRONMENTS = {
        DEV: {
            code: 'JDV920',
            label: 'Desarrollo',
            aisBaseUrlLocal: 'https://ais.example.com/jderest'
        },
        TEST: {
            code: 'JPY920',
            label: 'Produccion',
            aisBaseUrlLocal: 'https://ais.example.com/jderest'
        }
    };

    const DEFAULT_LOCAL_ENVIRONMENT = 'DEV';

    const CONFIG = {
        baseUrl: '',
        username: '',
        password: '',
        deviceName: 'JDE_INTEGRATED_EXTERNAL_FORM',
        environment: ''
    };

    var _token = null;
    var _mode = 'LOCAL';
    var _currentEnvironment = '';
    var _currentUser = '';
    var _logCallback = null;

    function log(level, message, data) {
        var entry = '[' + level + '] ' + message;
        if (data !== undefined) console.log(entry, data);
        else console.log(entry);
        if (_logCallback) {
            _logCallback(entry + (data !== undefined ? '\n' + JSON.stringify(maskSensitive(data), null, 2) : ''));
        }
    }

    function maskSensitive(data) {
        var sensitiveKeys = { password: true, pass: true, pwd: true, token: true, ps_token: true };
        function mask(value, key) {
            if (key && sensitiveKeys[String(key).toLowerCase()]) return '***';
            if (!value || typeof value !== 'object') return value;
            if (Array.isArray(value)) return value.map(function (item) { return mask(item); });
            var copy = {};
            Object.keys(value).forEach(function (childKey) {
                copy[childKey] = mask(value[childKey], childKey);
            });
            return copy;
        }
        return mask(data);
    }

    function setLogCallback(callback) {
        _logCallback = callback;
    }

    function val(v) {
        if (v == null) return '';
        if (typeof v === 'object' && 'value' in v) return v.value;
        return v;
    }

    function asText(value) {
        if (value == null) return '';
        if (typeof value === 'object' && value.value !== undefined) value = value.value;
        return String(value).trim();
    }

    function isJDEExecutionContext() {
        if (typeof FISTRUCT !== 'undefined' && FISTRUCT !== null) return true;
        try {
            if (window.top && window.top !== window) {
                if (typeof window.top.getEnvironment === 'function') return true;
                if (window.top.AISProxy) return true;
            }
        } catch (e) {
            return false;
        }
        return false;
    }

    function getEnvironmentConfig(code) {
        if (!code) return null;
        return ENVIRONMENTS[String(code).trim().toUpperCase()] || null;
    }

    function readQueryParam(name) {
        return new URLSearchParams(window.location.search).get(name);
    }

    function detectJDEEnvironment() {
        try {
            if (typeof getEnvironment === 'function') return asText(getEnvironment());
            if (window.top && typeof window.top.getEnvironment === 'function') return asText(window.top.getEnvironment());
        } catch (e) {
            log('WARN', 'No se pudo resolver el entorno JDE', e.message);
        }
        return '';
    }

    function detectJDEUser() {
        try {
            if (typeof getUserName === 'function') return asText(getUserName());
            if (typeof getUserId === 'function') return asText(getUserId());
            if (typeof getUserInfo === 'function') {
                var info = getUserInfo();
                return asText(info && (info.userName || info.username || info.alphaName));
            }
        } catch (e) {
            log('WARN', 'No se pudo resolver el usuario JDE', e.message);
        }
        return '';
    }

    function applyEnvironment(code, source) {
        var env = getEnvironmentConfig(code);
        if (!env) {
            CONFIG.environment = '';
            CONFIG.baseUrl = '';
            _currentEnvironment = code || '';
            return;
        }
        CONFIG.environment = env.code;
        _currentEnvironment = env.code;
        CONFIG.baseUrl = _mode === 'LOCAL' ? env.aisBaseUrlLocal : '';
        log('INFO', 'Entorno activo: ' + env.code + (source ? ' (' + source + ')' : ''));
    }

    function resolveCurrentEnvironment() {
        if (_mode === 'JDE') {
            var jdeEnv = detectJDEEnvironment();
            _currentEnvironment = jdeEnv || 'JDE_SESSION';
            CONFIG.environment = _currentEnvironment;
            CONFIG.baseUrl = '';
            return _currentEnvironment;
        }

        var requested = readQueryParam('ENV') || CONFIG.environment || DEFAULT_LOCAL_ENVIRONMENT;
        applyEnvironment(requested, 'LOCAL');
        return _currentEnvironment;
    }

    function setLocalEnvironment(code) {
        if (_mode !== 'LOCAL') return false;
        var env = getEnvironmentConfig(code);
        if (!env) throw new Error('Entorno local no definido: ' + code);
        applyEnvironment(env.code, 'USER');
        return true;
    }

    function getEnvironmentOptions() {
        return Object.keys(ENVIRONMENTS).map(function (code) {
            return { code: code, label: ENVIRONMENTS[code].label };
        });
    }

    function detectMode() {
        _mode = isJDEExecutionContext() ? 'JDE' : 'LOCAL';
        _currentUser = _mode === 'JDE' ? detectJDEUser() : asText(CONFIG.username);
        resolveCurrentEnvironment();
        log('INFO', 'AISClient ' + VERSION + ' modo ' + _mode);
        return _mode;
    }

    function getMode() { return _mode; }
    function isLocalMode() { return _mode === 'LOCAL'; }
    function isJDEMode() { return _mode === 'JDE'; }
    function getCurrentEnvironment() { return _currentEnvironment; }
    function getCurrentUser() { return _currentUser || asText(CONFIG.username); }
    function getVersion() { return VERSION; }

    function configureLocalConnection(options) {
        if (_mode !== 'LOCAL') return false;
        options = options || {};
        var baseUrl = asText(options.baseUrl).replace(/\/+$/, '');
        var username = asText(options.username);
        var password = options.password == null ? '' : String(options.password);
        var environment = asText(options.environment);

        if (!baseUrl) throw new Error('AIS URL es obligatoria para LOCAL.');
        if (baseUrl.indexOf('/jderest') < 0) throw new Error('AIS URL debe incluir /jderest.');
        if (!username) throw new Error('Usuario LOCAL obligatorio.');
        if (!password) throw new Error('Clave LOCAL obligatoria.');

        CONFIG.baseUrl = baseUrl;
        CONFIG.username = username;
        CONFIG.password = password;
        if (environment) {
            CONFIG.environment = environment;
            _currentEnvironment = environment;
        }
        _currentUser = username;
        _token = null;
        return true;
    }

    async function aisPostLocal(endpoint, body) {
        if (!CONFIG.baseUrl) throw new Error('CONFIG.baseUrl no definido para LOCAL');
        var requestBody = Object.assign({}, body || {});
        if (_token) requestBody.token = _token;
        if (CONFIG.deviceName) requestBody.deviceName = CONFIG.deviceName;
        if (CONFIG.environment) requestBody.environment = CONFIG.environment;

        var response = await fetch(CONFIG.baseUrl + endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        var rawText = await response.text();
        var responseBody = parseJsonText(rawText);

        if (!response.ok) {
            throw new Error(buildHttpErrorMessage(response.status, responseBody, rawText));
        }

        return responseBody !== null ? responseBody : {};
    }

    function parseJsonText(rawText) {
        if (!rawText) return null;
        try {
            return JSON.parse(rawText);
        } catch (e) {
            return null;
        }
    }

    function buildHttpErrorMessage(status, responseBody, rawText) {
        var detail = extractErrorDetail(responseBody) || asText(rawText).slice(0, 500);
        return 'HTTP ' + status + (detail ? ' - ' + detail : '');
    }

    function extractErrorDetail(responseBody) {
        if (!responseBody || typeof responseBody !== 'object') return '';
        return asText(
            responseBody.message ||
            responseBody.error ||
            responseBody.exception ||
            responseBody.errorMessage ||
            responseBody.detail ||
            responseBody.stackMessage ||
            responseBody.userDefinedErrorText
        );
    }

    function aisPostJDE(endpoint, body) {
        return new Promise(function (resolve, reject) {
            var requestBody = JSON.parse(JSON.stringify(body || {}));
            delete requestBody.token;
            delete requestBody.deviceName;

            if (endpoint.indexOf('/orchestrator/') >= 0) {
                var orchestrationName = decodeURIComponent(endpoint.split('/orchestrator/')[1] || '');
                var bridge = typeof callAISOrchestrationV2 === 'function'
                    ? callAISOrchestrationV2
                    : (typeof callAISOrchestration === 'function' ? callAISOrchestration : null);
                if (!bridge) {
                    reject(new Error('callAISOrchestrationV2 no disponible en contexto JDE'));
                    return;
                }
                bridge(orchestrationName, requestBody, function (response) {
                    resolve(response);
                });
                return;
            }

            if (typeof callAISServiceV2 !== 'function') {
                reject(new Error('callAISServiceV2 no disponible en contexto JDE'));
                return;
            }

            var serviceType = endpoint.indexOf('formservice') >= 0
                ? (typeof FORM_SERVICE !== 'undefined' ? FORM_SERVICE : '/formservice.ais')
                : (endpoint.indexOf('bsfnservice') >= 0
                    ? (typeof BUSINESS_FUNCTION_SERVICE !== 'undefined' ? BUSINESS_FUNCTION_SERVICE : '/bsfnservice.ais')
                    : (typeof DATA_SERVICE !== 'undefined' ? DATA_SERVICE : '/dataservice.ais'));
            callAISServiceV2(requestBody, serviceType, function (response) { resolve(response); });
        });
    }

    async function aisPost(endpoint, body) {
        if (_mode === 'JDE') return aisPostJDE(endpoint, body);
        try {
            return await aisPostLocal(endpoint, body);
        } catch (error) {
            if (String(error.message || '').match(/HTTP (401|403|444)/)) {
                _token = null;
                await authenticate();
                return aisPostLocal(endpoint, body);
            }
            throw error;
        }
    }

    async function authenticate() {
        if (_mode !== 'LOCAL') return true;
        if (!CONFIG.username || !CONFIG.password) {
            throw new Error('Credenciales LOCAL no configuradas. No las guardes en Git.');
        }
        var result = await aisPostLocal('/v2/tokenrequest', {
            username: CONFIG.username,
            password: CONFIG.password,
            deviceName: CONFIG.deviceName
        });
        _token = result.userInfo && result.userInfo.token ? result.userInfo.token : result.token;
        _currentUser = asText(result.userInfo && (result.userInfo.username || result.userInfo.userName || result.userInfo.alphaName)) || CONFIG.username;
        return true;
    }

    async function ensureAuthenticated() {
        if (_mode === 'LOCAL' && !_token) await authenticate();
    }

    async function dataService(tableName, returnControlIDs, conditions, maxPageSize) {
        await ensureAuthenticated();
        var payload = {
            targetName: tableName,
            targetType: 'table',
            dataServiceType: 'BROWSE',
            outputType: 'GRID_DATA',
            findOnEntry: 'TRUE',
            maxPageSize: maxPageSize || '50',
            returnControlIDs: returnControlIDs,
            query: {
                autoFind: true,
                matchType: 'MATCH_ALL',
                condition: conditions || []
            }
        };
        log('INFO', 'Llamando DataService ' + tableName, payload);
        var result = await aisPost('/v2/dataservice', payload);
        log('INFO', 'Respuesta DataService ' + tableName, result);
        return result;
    }

    async function formService(formName, formActions, returnControlIDs, maxPageSize) {
        await ensureAuthenticated();
        return aisPost('/v2/formservice', {
            formName: formName,
            formServiceAction: 'R',
            outputType: 'VERSION2',
            maxPageSize: maxPageSize || '50',
            returnControlIDs: returnControlIDs || '',
            formActions: formActions || []
        });
    }

    async function bsfnRaw(payload) {
        await ensureAuthenticated();
        log('INFO', 'Llamando BSFN ' + (payload && payload.name ? payload.name : ''), payload || {});
        var result = await aisPost('/v2/bsfnservice', payload || {});
        log('INFO', 'Respuesta BSFN ' + (payload && payload.name ? payload.name : ''), result);
        return result;
    }

    async function callOrchestration(orchestrationName, payload) {
        if (!orchestrationName) throw new Error('Nombre de orquestacion no configurado.');
        await ensureAuthenticated();
        log('INFO', 'Llamando orquestacion ' + orchestrationName, payload || {});
        var result;
        if (_mode === 'LOCAL') {
            try {
                result = await aisPost('/v3/orchestrator/' + encodeURIComponent(orchestrationName), payload || {});
            } catch (error) {
                if (!String(error.message || '').match(/HTTP (404|405)/)) throw error;
                log('WARN', 'Endpoint v3 no disponible, reintentando orquestacion con v2', error.message);
                result = await aisPost('/v2/orchestrator/' + encodeURIComponent(orchestrationName), payload || {});
            }
        } else {
            result = await aisPost('/v2/orchestrator/' + encodeURIComponent(orchestrationName), payload || {});
        }
        log('INFO', 'Respuesta orquestacion ' + orchestrationName, result);
        return result;
    }

    function parseFormServiceGrid(response, formName) {
        var formKey = 'fs_' + formName;
        var formData = response && response[formKey];
        var gridData = formData && formData.data && formData.data.gridData;
        var rows = gridData && gridData.rowset ? gridData.rowset : [];
        return rows.map(function (row) {
            var normalized = {};
            Object.keys(row).forEach(function (key) {
                normalized[key] = val(row[key]);
            });
            return normalized;
        });
    }

    return {
        VERSION: VERSION,
        ENVIRONMENTS: ENVIRONMENTS,
        CONFIG: CONFIG,
        setLogCallback: setLogCallback,
        detectMode: detectMode,
        getMode: getMode,
        isLocalMode: isLocalMode,
        isJDEMode: isJDEMode,
        getCurrentEnvironment: getCurrentEnvironment,
        getCurrentUser: getCurrentUser,
        getVersion: getVersion,
        configureLocalConnection: configureLocalConnection,
        getEnvironmentOptions: getEnvironmentOptions,
        setLocalEnvironment: setLocalEnvironment,
        resolveCurrentEnvironment: resolveCurrentEnvironment,
        authenticate: authenticate,
        callOrchestration: callOrchestration,
        dataService: dataService,
        formService: formService,
        bsfnRaw: bsfnRaw,
        parseFormServiceGrid: parseFormServiceGrid,
        val: val
    };
})();
