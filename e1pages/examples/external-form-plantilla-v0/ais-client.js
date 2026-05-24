const AISClient = (function () {
    const VERSION = 'v20260515-03';

    const ENVIRONMENTS = {
        JDV920: {
            code: 'JDV920',
            label: 'Desarrollo',
            aisBaseUrlLocal: 'http://10.3.0.24:6004/jderest'
        },
        JPY920: {
            code: 'JPY920',
            label: 'Produccion',
            aisBaseUrlLocal: 'http://10.3.0.24:6004/jderest'
        }
    };

    const DEFAULT_LOCAL_ENVIRONMENT = 'JDV920';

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
    var _requestLogCallback = null;
    var _passwordProvider = null;

    function log(level, message, data) {
        var entry = '[' + level + '] ' + message;
        if (data !== undefined) console.log(entry, data);
        else console.log(entry);
        if (_logCallback) {
            _logCallback(entry + (data !== undefined ? '\n' + JSON.stringify(maskSensitive(data), null, 2) : ''));
        }
    }

    function maskSensitive(data) {
        if (!data || typeof data !== 'object') return data;
        var copy = Array.isArray(data) ? [] : {};
        Object.keys(data).forEach(function (key) {
            var value = data[key];
            if (String(key).match(/password|pass|pwd|token|ps_token/i)) {
                copy[key] = value ? '***' : value;
            } else if (value && typeof value === 'object') {
                copy[key] = maskSensitive(value);
            } else {
                copy[key] = value;
            }
        });
        return copy;
    }

    function stringifySafe(data) {
        if (data == null) return '';
        try {
            return JSON.stringify(maskSensitive(data), null, 2);
        } catch (error) {
            return String(data);
        }
    }

    function parseJsonText(text) {
        if (!text) return null;
        try {
            return JSON.parse(text);
        } catch (error) {
            return { rawResponse: text };
        }
    }

    function setLogCallback(callback) {
        _logCallback = callback;
    }

    function setRequestLogCallback(callback) {
        _requestLogCallback = typeof callback === 'function' ? callback : null;
    }

    function nowIso() {
        return new Date().toISOString();
    }

    function summarizeRequest(endpoint, body) {
        var requestBody = maskSensitive(body || {});
        return {
            endpoint: endpoint,
            mode: _mode,
            environment: _currentEnvironment || CONFIG.environment || '',
            targetName: requestBody.targetName || requestBody.formName || '',
            targetType: requestBody.targetType || '',
            dataServiceType: requestBody.dataServiceType || '',
            returnControlIDs: requestBody.returnControlIDs || '',
            maxPageSize: requestBody.maxPageSize || '',
            hasQuery: !!requestBody.query
        };
    }

    function emitRequestLog(entry) {
        if (_requestLogCallback) _requestLogCallback(entry);
    }

    function resolveJDEServiceName(endpoint) {
        if (endpoint.indexOf('formservice') >= 0) return '/formservice.ais';
        if (endpoint.indexOf('appstack') >= 0) return '/appstack.ais';
        if (endpoint.indexOf('dataservice') >= 0) return '/dataservice.ais';
        if (endpoint.indexOf('bsfnservice') >= 0) return '/bsfnservice.ais';
        throw new Error('Servicio AIS no soportado por el bridge JDE: ' + endpoint);
    }

    function getJDEServiceUrl(endpoint, serviceName) {
        return 'JDE session bridge: callAISServiceV2(' + serviceName + ') ' + endpoint;
    }

    function isMixedContentBlocked(serviceUrl) {
        try {
            return window.location.protocol === 'https:' && String(serviceUrl || '').indexOf('http://') === 0;
        } catch (error) {
            return false;
        }
    }

    function getBrowserOrigin() {
        try {
            return window.location.protocol + '//' + window.location.host;
        } catch (error) {
            return '';
        }
    }

    function setPasswordProvider(callback) {
        _passwordProvider = typeof callback === 'function' ? callback : null;
    }

    function setLocalPassword(password) {
        CONFIG.password = asText(password);
    }

    function setLocalUsername(username) {
        CONFIG.username = asText(username).toUpperCase();
        _currentUser = CONFIG.username;
    }

    function clearAuthentication() {
        _token = null;
        CONFIG.password = '';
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

    function hasJDEBridge() {
        try {
            return !!(window.top && window.top.AISProxy && typeof window.top.AISProxy.callService === 'function');
        } catch (e) {
            return false;
        }
    }

    function isJDEExecutionContext() {
        if (typeof FISTRUCT !== 'undefined' && FISTRUCT !== null) return true;
        if (typeof callAISServiceV2 === 'function' && hasJDEBridge()) return true;
        if (typeof callAISService === 'function' && hasJDEBridge()) return true;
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

    async function aisPostLocal(endpoint, body) {
        if (!CONFIG.baseUrl) throw new Error('CONFIG.baseUrl no definido para LOCAL');
        var startedAt = Date.now();
        var startedAtIso = nowIso();
        var summary = summarizeRequest(endpoint, body);
        var requestBody = Object.assign({}, body || {});
        if (_token) requestBody.token = _token;
        if (CONFIG.deviceName) requestBody.deviceName = CONFIG.deviceName;
        if (CONFIG.environment) requestBody.environment = CONFIG.environment;
        var serviceUrl = CONFIG.baseUrl + endpoint;
        var requestJson = stringifySafe(requestBody);

        try {
            if (isMixedContentBlocked(serviceUrl)) {
                throw new TypeError('El navegador bloquea la llamada HTTP al AIS desde una pagina HTTPS. Ejecute embebido en JDE con bridge AIS o use una URL AIS HTTPS.');
            }

            var response = await fetch(serviceUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            var responseText = await response.text();
            var result = parseJsonText(responseText);
            var hasError = result && (result.status === 'ERROR' || result.exception || result.sysErrors);
            emitRequestLog(Object.assign(summary, {
                method: 'POST',
                status: response.ok && !hasError ? 'OK' : 'ERROR',
                httpStatus: response.status,
                message: response.ok ? (hasError ? (result.message || 'Error AIS') : 'Completada') : ('HTTP ' + response.status),
                serviceUrl: serviceUrl,
                requestJson: requestJson,
                responseJson: stringifySafe(result),
                startedAt: startedAtIso,
                durationMs: Date.now() - startedAt
            }));

            if (!response.ok) {
                var httpError = new Error('HTTP ' + response.status);
                httpError._aisLogged = true;
                throw httpError;
            }
            return result;
        } catch (error) {
            if (!error._aisLogged) {
                emitRequestLog(Object.assign(summary, {
                    method: 'POST',
                    status: 'ERROR',
                    httpStatus: String(error.message || '').match(/^HTTP /) ? String(error.message).replace('HTTP ', '') : '',
                    message: error.message || 'Error de transporte',
                    serviceUrl: serviceUrl,
                    requestJson: requestJson,
                    responseJson: stringifySafe({
                        errorType: error.name || 'Error',
                        errorMessage: error.message || 'Error de transporte',
                        pageProtocol: (window.location && window.location.protocol) || '',
                        pageOrigin: getBrowserOrigin(),
                        aisBaseUrl: CONFIG.baseUrl,
                        hint: 'Si pageProtocol es https: y AIS usa http:, el navegador bloquea la llamada como mixed content. Si esta embebido en JDE y mode=LOCAL, fallo la deteccion del bridge.'
                    }),
                    startedAt: startedAtIso,
                    durationMs: Date.now() - startedAt
                }));
            }
            throw error;
        }
    }

    function aisPostJDE(endpoint, body) {
        return new Promise(function (resolve, reject) {
            var startedAt = Date.now();
            var startedAtIso = nowIso();
            var summary = summarizeRequest(endpoint, body);
            if (typeof callAISServiceV2 !== 'function') {
                var unavailableError = new Error('callAISServiceV2 no disponible en contexto JDE');
                var unavailableServiceName = resolveJDEServiceName(endpoint);
                emitRequestLog(Object.assign(summary, {
                    method: 'POST',
                    status: 'ERROR',
                    httpStatus: '',
                    message: unavailableError.message,
                    serviceUrl: getJDEServiceUrl(endpoint, unavailableServiceName),
                    requestJson: stringifySafe(body || {}),
                    responseJson: '',
                    startedAt: startedAtIso,
                    durationMs: Date.now() - startedAt
                }));
                reject(unavailableError);
                return;
            }
            var requestBody = JSON.parse(JSON.stringify(body || {}));
            delete requestBody.token;
            delete requestBody.deviceName;

            var serviceName = resolveJDEServiceName(endpoint);
            var serviceUrl = getJDEServiceUrl(endpoint, serviceName);
            var requestJson = stringifySafe(requestBody);
            callAISServiceV2(requestBody, serviceName, function (response) {
                var hasError = response && (response.status === 'ERROR' || response.exception || response.sysErrors);
                emitRequestLog(Object.assign(summary, {
                    method: 'POST',
                    status: hasError ? 'ERROR' : 'OK',
                    httpStatus: '',
                    message: hasError ? (response.message || 'Error AIS') : 'Completada',
                    serviceUrl: serviceUrl,
                    requestJson: requestJson,
                    responseJson: stringifySafe(response),
                    startedAt: startedAtIso,
                    durationMs: Date.now() - startedAt
                }));
                resolve(response);
            });
        });
    }

    function aisOrchestrationJDE(orchestrationName, body) {
        return new Promise(function (resolve, reject) {
            var startedAt = Date.now();
            var startedAtIso = nowIso();
            var endpoint = '/orchestrator/' + orchestrationName;
            var summary = summarizeRequest(endpoint, body);
            var bridge = typeof callAISOrchestrationV2 === 'function'
                ? callAISOrchestrationV2
                : (typeof callAISOrchestration === 'function' ? callAISOrchestration : null);

            if (!bridge) {
                var unavailableError = new Error('callAISOrchestrationV2 no disponible en contexto JDE');
                emitRequestLog(Object.assign(summary, {
                    method: 'POST',
                    status: 'ERROR',
                    httpStatus: '',
                    message: unavailableError.message,
                    serviceUrl: 'JDE session bridge: callAISOrchestrationV2(' + orchestrationName + ')',
                    requestJson: stringifySafe(body || {}),
                    responseJson: '',
                    startedAt: startedAtIso,
                    durationMs: Date.now() - startedAt
                }));
                reject(unavailableError);
                return;
            }

            var requestBody = JSON.parse(JSON.stringify(body || {}));
            delete requestBody.token;
            delete requestBody.deviceName;
            var requestJson = stringifySafe(requestBody);

            bridge(orchestrationName, requestBody, function (response) {
                var hasError = response && (response.status === 'ERROR' || response.exception || response.errors);
                emitRequestLog(Object.assign(summary, {
                    method: 'POST',
                    status: hasError ? 'ERROR' : 'OK',
                    httpStatus: '',
                    message: hasError ? (response.message || 'Error AIS') : 'Completada',
                    serviceUrl: 'JDE session bridge: callAISOrchestrationV2(' + orchestrationName + ')',
                    requestJson: requestJson,
                    responseJson: stringifySafe(response),
                    startedAt: startedAtIso,
                    durationMs: Date.now() - startedAt
                }));
                resolve(response);
            });
        });
    }

    async function aisPost(endpoint, body) {
        if (_mode === 'JDE') return aisPostJDE(endpoint, body);
        try {
            return await aisPostLocal(endpoint, body);
        } catch (error) {
            if (String(error.message || '').match(/HTTP (401|403|444)/)) {
                await authenticate({ forceCredentials: true });
                return aisPostLocal(endpoint, body);
            }
            throw error;
        }
    }

    async function resolveLocalCredentials(forcePrompt) {
        if (!forcePrompt && CONFIG.username && CONFIG.password) return true;
        if (!_passwordProvider) {
            throw new Error('Credenciales LOCAL no informadas. Configura un proveedor de credenciales en la UI.');
        }

        var credentials = await _passwordProvider({
            username: CONFIG.username,
            environment: CONFIG.environment,
            baseUrl: CONFIG.baseUrl
        });

        var username = '';
        var password = '';
        if (credentials && typeof credentials === 'object') {
            username = asText(credentials.username);
            password = asText(credentials.password);
        } else {
            password = asText(credentials);
        }

        if (username) setLocalUsername(username);

        if (!CONFIG.username) {
            throw new Error('Usuario LOCAL no informado.');
        }
        if (!password) {
            throw new Error('Autenticacion LOCAL cancelada o password vacio.');
        }

        setLocalPassword(password);
        return true;
    }

    async function authenticate(options) {
        if (_mode !== 'LOCAL') return true;
        var authOptions = options || {};
        if (authOptions.forceCredentials) clearAuthentication();
        await resolveLocalCredentials(!!authOptions.forceCredentials);

        var result = await aisPostLocal('/v2/tokenrequest', {
            username: CONFIG.username,
            password: CONFIG.password,
            deviceName: CONFIG.deviceName
        });
        if (result && (result.status === 'ERROR' || result.exception)) {
            throw new Error(result.message || 'Error al solicitar token AIS.');
        }
        _token = result.userInfo && result.userInfo.token ? result.userInfo.token : result.token;
        if (!_token) {
            throw new Error('AIS no devolvio token para la conexion LOCAL.');
        }
        _currentUser = asText(result.userInfo && (result.userInfo.username || result.userInfo.userName || result.userInfo.alphaName)) || CONFIG.username;
        return true;
    }

    async function ensureAuthenticated() {
        if (_mode === 'LOCAL' && !_token) await authenticate();
    }

    async function dataService(tableName, returnControlIDs, conditions, maxPageSize) {
        await ensureAuthenticated();
        return aisPost('/v2/dataservice', {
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
        });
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

    async function formServiceRaw(requestBody) {
        await ensureAuthenticated();
        return aisPost('/v2/formservice', requestBody || {});
    }

    async function appStackOpen(formName, actions, returnControlIDs, maxPageSize, options) {
        await ensureAuthenticated();
        options = options || {};

        var formRequest = {
            formName: formName,
            version: options.version || 'ZJDE0001',
            formServiceAction: options.formServiceAction || 'R',
            maxPageSize: String(maxPageSize != null ? maxPageSize : 100),
            returnControlIDs: returnControlIDs || '',
            formActions: actions || []
        };

        if (options.pageSize != null) formRequest.pageSize = String(options.pageSize);
        if (options.outputType) formRequest.outputType = options.outputType;
        if (options.turboMode) formRequest.turboMode = options.turboMode;
        if (options.queryObjectName) formRequest.queryObjectName = options.queryObjectName;
        if (options.bypassFormServiceEREvent != null) formRequest.bypassFormServiceEREvent = options.bypassFormServiceEREvent;
        if (options.allowCache != null) formRequest.allowCache = options.allowCache;
        if (options.forceUpdate != null) formRequest.forceUpdate = options.forceUpdate;
        if (options.cacheTime != null) formRequest.cacheTime = options.cacheTime;
        if (options.enableAsyncEvents != null) formRequest.enableAsyncEvents = options.enableAsyncEvents;
        if (options.stopOnWarning != null) formRequest.stopOnWarning = options.stopOnWarning;
        if (options.excludeSummaryRow != null) formRequest.excludeSummaryRow = options.excludeSummaryRow;
        if (options.bypassER != null) formRequest.bypassER = options.bypassER;

        return aisPost('/v2/appstack', {
            action: 'open',
            formName: formName,
            version: options.version || 'ZJDE0001',
            outputType: options.outputType || 'VERSION2',
            aliasNaming: options.aliasNaming !== false,
            returnFromAllForms: options.returnFromAllForms === true,
            formRequest: formRequest
        });
    }

    async function appStackRaw(requestBody) {
        await ensureAuthenticated();
        return aisPost('/v2/appstack', requestBody || {});
    }

    async function bsfnRaw(requestBody) {
        await ensureAuthenticated();
        return aisPost('/v2/bsfnservice', requestBody || {});
    }

    async function orchestrationRaw(orchestrationName, requestBody) {
        await ensureAuthenticated();
        if (_mode === 'JDE') return aisOrchestrationJDE(orchestrationName, requestBody || {});

        var endpoint = '/orchestrator/' + encodeURIComponent(orchestrationName);
        try {
            return await aisPostLocal(endpoint, requestBody || {});
        } catch (error) {
            if (String(error.message || '').match(/HTTP (401|403|444)/)) {
                await authenticate({ forceCredentials: true });
                return aisPostLocal(endpoint, requestBody || {});
            }
            throw error;
        }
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
        setRequestLogCallback: setRequestLogCallback,
        setPasswordProvider: setPasswordProvider,
        setLocalUsername: setLocalUsername,
        setLocalPassword: setLocalPassword,
        clearAuthentication: clearAuthentication,
        detectMode: detectMode,
        getMode: getMode,
        isLocalMode: isLocalMode,
        isJDEMode: isJDEMode,
        getCurrentEnvironment: getCurrentEnvironment,
        getCurrentUser: getCurrentUser,
        getVersion: getVersion,
        getEnvironmentOptions: getEnvironmentOptions,
        setLocalEnvironment: setLocalEnvironment,
        resolveCurrentEnvironment: resolveCurrentEnvironment,
        authenticate: authenticate,
        dataService: dataService,
        formService: formService,
        formServiceRaw: formServiceRaw,
        appStackOpen: appStackOpen,
        appStackRaw: appStackRaw,
        bsfnRaw: bsfnRaw,
        orchestrationRaw: orchestrationRaw,
        parseFormServiceGrid: parseFormServiceGrid,
        val: val
    };
})();
