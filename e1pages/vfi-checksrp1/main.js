(function () {
    'use strict';

    const APP_CONFIG = {
        pageName: 'VFI_CHECKSRP1',
        updateBranchesOrchestration: 'ORCH_INV_UPDATE_BRANCH_SRP1',
        udcSystemCode: '41',
        udcRecordType: 'S1',
        userLanguage: '',
        maxItems: 50,
        directAis: {
            itemMaster: {
                tableName: 'F4101',
                returnControlIDs: 'F4101.ITM|F4101.LITM|F4101.DSC1|F4101.LNTY|F4101.STKT|F4101.AITM|F4101.SRP1'
            },
            branchPlant: {
                tableName: 'F4102',
                returnControlIDs: 'F4102.ITM|F4102.LITM|F4102.MCU|F4102.LNTY|F4102.STKT|F4102.SRP1'
            },
            businessUnit: {
                tableName: 'F0006',
                returnControlIDs: 'F0006.MCU|F0006.DL01'
            },
            udc: {
                tableName: 'F0005',
                returnControlIDs: 'F0005.SY|F0005.RT|F0005.KY|F0005.DL01'
            }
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
        }
    };

    const state = {
        items: [],
        selectedType: '',
        selectedItemId: '',
        selectedBranchId: '',
        expandedItems: {},
        loading: false,
        lastFilter: '',
        litmParameter: ''
    };

    const demoData = [
        {
            litm: '1001',
            dsc1: 'Bomba hidraulica demo',
            lnty: 'S',
            stkt: 'M',
            aitm: '1001-HD',
            aitmDescription: 'Codigo largo demo 1001',
            srp1: 'A10',
            srp1Description: 'Linea A10 demo',
            branches: [
                { mcu: 'M30', name: 'Planta Madrid demo', lnty: 'S', stkt: 'M', srp1: 'A10', srp1Description: 'Linea A10 demo' },
                { mcu: 'B10', name: 'Planta Barcelona demo', lnty: 'S', stkt: 'M', srp1: 'B20', srp1Description: 'Linea B20 demo' },
                { mcu: 'V20', name: 'Planta Valencia demo', lnty: 'S', stkt: 'M', srp1: 'A10', srp1Description: 'Linea A10 demo' }
            ]
        },
        {
            litm: '2002',
            dsc1: 'Valvula industrial demo',
            lnty: 'S',
            stkt: 'P',
            aitm: '2002-VL',
            aitmDescription: 'Codigo largo demo 2002',
            srp1: 'C30',
            srp1Description: 'Linea C30 demo',
            branches: [
                { mcu: 'M30', name: 'Planta Madrid demo', lnty: 'S', stkt: 'P', srp1: 'C30', srp1Description: 'Linea C30 demo' }
            ]
        }
    ];

    const dom = {};

    document.addEventListener('DOMContentLoaded', init);

    async function init() {
        bindDom();
        bindEvents();
        AISClient.setLogCallback(appendAisLog);
        AISClient.detectMode();
        AISClient.resolveCurrentEnvironment();
        applyInitialLitmParameter();
        initializeLocalConnectionPanel();
        updateEnvironmentInfo();
        await loadTree();
    }

    function bindDom() {
        [
            'connectionBadge', 'refreshButton', 'infoButton', 'itemFilter', 'searchButton', 'summaryText',
            'localConnectionPanel', 'localConnectionForm', 'localAisUrl', 'localEnvironment', 'localUser',
            'localPassword', 'localConnectButton', 'localConnectionStatus', 'messageArea',
            'loadingState', 'emptyState', 'treeRoot', 'treeCount', 'detailTitle',
            'detailSubtitle', 'syncButton', 'fieldLnty', 'fieldStkt', 'fieldAitm',
            'fieldAitmDescription', 'fieldSrp1', 'fieldSrp1Description', 'branchRows',
            'syncStatus', 'logToggle', 'logArrow', 'aisLog', 'toastHost', 'infoDialog',
            'infoMode', 'infoEnvironment', 'infoUser', 'infoVersion'
        ].forEach(function (id) {
            dom[id] = document.getElementById(id);
        });
    }

    function bindEvents() {
        dom.refreshButton.addEventListener('click', function () { loadTree(); });
        dom.searchButton.addEventListener('click', function () { loadTree(); });
        dom.itemFilter.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') loadTree();
        });
        dom.syncButton.addEventListener('click', syncSelectedItemBranches);
        dom.infoButton.addEventListener('click', openInfoDialog);
        dom.logToggle.addEventListener('click', toggleLog);
        dom.localConnectionForm.addEventListener('submit', connectLocalAis);
    }

    function initializeLocalConnectionPanel() {
        const isLocal = AISClient.isLocalMode();
        dom.localConnectionPanel.hidden = !isLocal;
        if (!isLocal) return;
        dom.localAisUrl.value = sessionStorage.getItem('VFI_CHECKSRP1_AIS_URL') || '';
        dom.localEnvironment.value = sessionStorage.getItem('VFI_CHECKSRP1_ENVIRONMENT') || AISClient.getCurrentEnvironment() || '';
        dom.localUser.value = sessionStorage.getItem('VFI_CHECKSRP1_USER') || '';
    }

    async function connectLocalAis(event) {
        event.preventDefault();
        clearMessage();
        setLoading(true);
        dom.localConnectButton.disabled = true;
        dom.localConnectionStatus.textContent = 'Conectando con AIS...';

        try {
            AISClient.configureLocalConnection({
                baseUrl: dom.localAisUrl.value,
                environment: dom.localEnvironment.value,
                username: dom.localUser.value,
                password: dom.localPassword.value
            });
            await AISClient.authenticate();
            sessionStorage.setItem('VFI_CHECKSRP1_AIS_URL', dom.localAisUrl.value.trim());
            sessionStorage.setItem('VFI_CHECKSRP1_ENVIRONMENT', dom.localEnvironment.value.trim());
            sessionStorage.setItem('VFI_CHECKSRP1_USER', dom.localUser.value.trim());
            dom.localPassword.value = '';
            dom.localConnectionStatus.textContent = 'Conectado como ' + AISClient.getCurrentUser() + '.';
            updateEnvironmentInfo();
            await loadTree();
        } catch (error) {
            dom.localConnectionStatus.textContent = 'No conectado.';
            showMessage('No se pudo conectar con AIS: ' + error.message, 'error');
            appendAisLog('[ERROR] Conexion LOCAL AIS: ' + error.message);
        } finally {
            dom.localConnectButton.disabled = false;
            setLoading(false);
        }
    }

    async function loadTree() {
        const filter = dom.itemFilter.value.trim();
        const previouslySelectedItem = state.selectedItemId;
        setLoading(true);
        clearMessage();
        state.lastFilter = filter;

        try {
            const result = await callLoadTree(filter);
            state.items = normalizeItems(result);
            applyDefaultSelection(previouslySelectedItem);
            renderTree();
            renderSelection();
            if (state.items.length) {
                showMessage('Datos cargados correctamente.', 'success');
            } else if (filter) {
                showMessage('La consulta DataService no devolvio articulos para el LITM "' + filter + '". Revisa que exista en F4101 y que el usuario tenga permisos.', 'error');
            } else {
                showMessage('La consulta no devolvio articulos.', 'error');
            }
        } catch (error) {
            state.items = shouldUseDemoFallback() ? fallbackItems(filter) : [];
            applyDefaultSelection(previouslySelectedItem);
            renderTree();
            renderSelection();
            showMessage(buildLoadTreeErrorMessage(error), 'error');
            appendAisLog('[ERROR] ' + error.message);
        } finally {
            setLoading(false);
        }
    }

    async function callLoadTree(filter) {
        if (AISClient.isLocalMode() && !AISClient.CONFIG.username) {
            return { success: true, data: { items: fallbackItems(filter) } };
        }

        return loadTreeFromAisDataServices(filter);
    }

    function shouldUseDemoFallback() {
        return AISClient.isLocalMode() && !AISClient.CONFIG.username;
    }

    function buildLoadTreeErrorMessage(error) {
        const detail = error && error.message ? error.message : 'Error no identificado.';
        if (shouldUseDemoFallback()) {
            return 'No se pudo consultar AIS DataService. Se muestran datos demo locales. Detalle: ' + detail;
        }
        return 'No se pudo consultar AIS DataService. No se muestran datos demo porque hay una conexion AIS activa. Detalle: ' + detail;
    }

    async function loadTreeFromAisDataServices(filter) {
        const litm = text(filter);
        if (!litm) return { success: true, data: { items: [] } };

        appendAisLog('[INFO] Consultando F4101 por LITM ' + litm);
        const itemRows = extractAisRows(await AISClient.dataService(
            APP_CONFIG.directAis.itemMaster.tableName,
            APP_CONFIG.directAis.itemMaster.returnControlIDs,
            [buildAisCondition('F4101.LITM', 'EQUAL', litm)],
            APP_CONFIG.maxItems
        ));

        const items = await Promise.all(itemRows.map(async function (row) {
            const item = normalizeF4101Row(row);
            item.branches = await loadBranchesForItem(item);
            item.srp1Description = await getSrp1Description(item.srp1);
            return item;
        }));

        return { success: true, data: { items: items } };
    }

    async function loadBranchesForItem(item) {
        const condition = item.itm
            ? buildAisCondition('F4102.ITM', 'EQUAL', item.itm)
            : buildAisCondition('F4102.LITM', 'EQUAL', item.litm);
        appendAisLog('[INFO] Consultando F4102 para item ' + item.litm);

        const rows = extractAisRows(await AISClient.dataService(
            APP_CONFIG.directAis.branchPlant.tableName,
            APP_CONFIG.directAis.branchPlant.returnControlIDs,
            [condition],
            APP_CONFIG.maxItems
        ));

        const branches = await Promise.all(rows.map(async function (row) {
            const branch = normalizeF4102Row(row, item);
            branch.name = await getBusinessUnitName(branch.mcu);
            branch.srp1Description = await getSrp1Description(branch.srp1);
            return branch;
        }));

        annotateUniqueBranchSrp1({ branches: branches });
        return branches;
    }

    async function getBusinessUnitName(mcu) {
        const cleanMcu = text(mcu);
        if (!cleanMcu) return '';
        try {
            const rows = extractAisRows(await AISClient.dataService(
                APP_CONFIG.directAis.businessUnit.tableName,
                APP_CONFIG.directAis.businessUnit.returnControlIDs,
                [buildAisCondition('F0006.MCU', 'EQUAL', cleanMcu)],
                '1'
            ));
            return rows.length ? getRowValue(rows[0], ['F0006.DL01', 'DL01', 'sDescription001']) : '';
        } catch (error) {
            appendAisLog('[WARN] No se pudo leer F0006 para MCU ' + cleanMcu + ': ' + error.message);
            return '';
        }
    }

    async function getSrp1Description(srp1) {
        const cleanSrp1 = text(srp1);
        if (!cleanSrp1) return '';
        try {
            return await getUdcDescription(APP_CONFIG.udcSystemCode, APP_CONFIG.udcRecordType, cleanSrp1);
        } catch (error) {
            appendAisLog('[WARN] GetUDC 41|S1 ' + cleanSrp1 + ' fallo, se intenta F0005: ' + error.message);
        }

        try {
            const rows = extractAisRows(await AISClient.dataService(
                APP_CONFIG.directAis.udc.tableName,
                APP_CONFIG.directAis.udc.returnControlIDs,
                [
                    buildAisCondition('F0005.SY', 'EQUAL', APP_CONFIG.udcSystemCode),
                    buildAisCondition('F0005.RT', 'EQUAL', APP_CONFIG.udcRecordType),
                    buildAisCondition('F0005.KY', 'EQUAL', padUdcKey(cleanSrp1))
                ],
                '1'
            ));
            return rows.length ? getRowValue(rows[0], ['F0005.DL01', 'DL01', 'sDescription001']) : '';
        } catch (error) {
            appendAisLog('[WARN] No se pudo leer UDC 41|S1 ' + cleanSrp1 + ': ' + error.message);
            return '';
        }
    }

    async function getUdcDescription(systemCode, recordType, key) {
        const names = [APP_CONFIG.getUdcBsfn.name, APP_CONFIG.getUdcBsfn.fallbackName];
        let lastError = null;
        for (let index = 0; index < names.length; index += 1) {
            try {
                const response = await AISClient.bsfnRaw(buildGetUdcPayload(systemCode, recordType, key, names[index]));
                assertAisResponseOk(response, 'GetUDC ' + systemCode + '|' + recordType + ' ' + key);
                const description1 = findBsfnValueByNames(response, ['DL01', 'szDescription001', 'sDescription001', 'description001']) ||
                    findBsfnParamValue(response, APP_CONFIG.getUdcBsfn.description1ParamId);
                const description2 = findBsfnParamValue(response, APP_CONFIG.getUdcBsfn.description2ParamId);
                return [description1, description2].filter(Boolean).join(' - ');
            } catch (error) {
                lastError = error;
            }
        }
        throw lastError || new Error('No se pudo ejecutar GetUDC.');
    }

    function buildGetUdcPayload(systemCode, recordType, key, name) {
        return {
            name: name || APP_CONFIG.getUdcBsfn.name,
            isAsync: false,
            inParams: [{
                id: APP_CONFIG.getUdcBsfn.languageParamId,
                value: resolveUserLanguage()
            }, {
                id: APP_CONFIG.getUdcBsfn.systemCodeParamId,
                value: systemCode
            }, {
                id: APP_CONFIG.getUdcBsfn.recordTypeParamId,
                value: recordType
            }, {
                id: APP_CONFIG.getUdcBsfn.keyParamId,
                value: key
            }]
        };
    }

    function resolveUserLanguage() {
        if (APP_CONFIG.userLanguage) return APP_CONFIG.userLanguage;
        try {
            if (typeof getUserLang === 'function') return text(getUserLang());
            if (window.top && typeof window.top.getUserLang === 'function') return text(window.top.getUserLang());
        } catch (error) {
            appendAisLog('[WARN] No se pudo resolver idioma de usuario: ' + error.message);
        }
        return '';
    }

    function findBsfnParamValue(source, paramId) {
        if (!source || typeof source !== 'object') return '';
        const directKeys = [String(paramId), 'id_' + paramId, 'param' + paramId];
        for (let index = 0; index < directKeys.length; index += 1) {
            if (source[directKeys[index]] != null) return text(AISClient.val(source[directKeys[index]]));
        }

        const arrayKeys = ['outParams', 'output', 'outputs', 'parameters', 'params'];
        for (let listIndex = 0; listIndex < arrayKeys.length; listIndex += 1) {
            const list = source[arrayKeys[listIndex]];
            if (!Array.isArray(list)) continue;
            for (let itemIndex = 0; itemIndex < list.length; itemIndex += 1) {
                const item = list[itemIndex];
                if (item && String(item.id || item.name || item.parameterId) === String(paramId)) {
                    return text(AISClient.val(item.value != null ? item.value : item));
                }
            }
        }

        const keys = Object.keys(source);
        for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
            const value = source[keys[keyIndex]];
            if (value && typeof value === 'object') {
                const nested = findBsfnParamValue(value, paramId);
                if (nested) return nested;
            }
        }
        return '';
    }

    function findBsfnValueByNames(source, names) {
        if (!source || typeof source !== 'object') return '';
        const keys = Object.keys(source);
        for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
            for (let nameIndex = 0; nameIndex < names.length; nameIndex += 1) {
                if (String(keys[keyIndex]).toUpperCase() === String(names[nameIndex]).toUpperCase()) {
                    return text(AISClient.val(source[keys[keyIndex]]));
                }
            }
        }

        const arrayKeys = ['outParams', 'output', 'outputs', 'parameters', 'params'];
        for (let listIndex = 0; listIndex < arrayKeys.length; listIndex += 1) {
            const list = source[arrayKeys[listIndex]];
            if (!Array.isArray(list)) continue;
            for (let itemIndex = 0; itemIndex < list.length; itemIndex += 1) {
                const item = list[itemIndex];
                const itemName = item && (item.name || item.alias || item.longName || item.id);
                for (let nameIndex = 0; nameIndex < names.length; nameIndex += 1) {
                    if (String(itemName).toUpperCase() === String(names[nameIndex]).toUpperCase()) {
                        return text(AISClient.val(item.value != null ? item.value : item));
                    }
                }
            }
        }

        for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
            const value = source[keys[keyIndex]];
            if (value && typeof value === 'object') {
                const nested = findBsfnValueByNames(value, names);
                if (nested) return nested;
            }
        }
        return '';
    }

    function assertAisResponseOk(response, context) {
        if (!response) throw new Error(context + ': AIS no devolvio respuesta.');
        if (response.status === 'ERROR' || response.exception) {
            throw new Error(context + ': ' + (response.message || response.exception || 'Error AIS'));
        }
        if (Array.isArray(response.sysErrors) && response.sysErrors.length) {
            throw new Error(context + ': ' + JSON.stringify(response.sysErrors));
        }
    }

    function padUdcKey(value) {
        return text(value).padEnd(10, ' ');
    }

    function buildAisCondition(controlId, operator, value) {
        return {
            controlId: controlId,
            operator: operator,
            value: [{
                content: text(value),
                specialValueId: 'LITERAL'
            }]
        };
    }

    function normalizeF4101Row(row) {
        return {
            itm: getRowValue(row, ['F4101.ITM', 'ITM', 'mnShortItemNo']),
            litm: getRowValue(row, ['F4101.LITM', 'LITM', 's2ndItemNumber']) || state.lastFilter,
            dsc1: getRowValue(row, ['F4101.DSC1', 'DSC1', 'sDescription001']),
            lnty: getRowValue(row, ['F4101.LNTY', 'LNTY', 'sLineType']),
            stkt: getRowValue(row, ['F4101.STKT', 'STKT', 'sStockingType']),
            aitm: getRowValue(row, ['F4101.AITM', 'AITM', 's3rdItemNumber']),
            aitmDescription: getRowValue(row, ['F4101.DSC1', 'DSC1', 'sDescription001']),
            srp1: getRowValue(row, ['F4101.SRP1', 'SRP1', 'sSalesCatalogSection']),
            srp1Description: '',
            branches: []
        };
    }

    function normalizeF4102Row(row, item) {
        return {
            mcu: getRowValue(row, ['F4102.MCU', 'MCU', 'sCostCenter']).trim(),
            name: '',
            lnty: getRowValue(row, ['F4102.LNTY', 'LNTY', 'sLineType']) || item.lnty,
            stkt: getRowValue(row, ['F4102.STKT', 'STKT', 'sStockingType']) || item.stkt,
            srp1: getRowValue(row, ['F4102.SRP1', 'SRP1', 'sSalesCatalogSection']),
            srp1Description: ''
        };
    }

    function extractAisRows(response) {
        const candidates = [
            response && response.data && response.data.gridData && response.data.gridData.rowset,
            response && response.gridData && response.gridData.rowset,
            response && response.rowset,
            response && response.fs_DATABROWSE_F4101 && response.fs_DATABROWSE_F4101.data && response.fs_DATABROWSE_F4101.data.gridData && response.fs_DATABROWSE_F4101.data.gridData.rowset,
            response && response.fs_DATABROWSE_F4102 && response.fs_DATABROWSE_F4102.data && response.fs_DATABROWSE_F4102.data.gridData && response.fs_DATABROWSE_F4102.data.gridData.rowset,
            response && response.fs_DATABROWSE_F0006 && response.fs_DATABROWSE_F0006.data && response.fs_DATABROWSE_F0006.data.gridData && response.fs_DATABROWSE_F0006.data.gridData.rowset,
            response && response.fs_DATABROWSE_F0005 && response.fs_DATABROWSE_F0005.data && response.fs_DATABROWSE_F0005.data.gridData && response.fs_DATABROWSE_F0005.data.gridData.rowset
        ];

        const dynamic = findFirstRowset(response);
        if (dynamic.length) return dynamic;

        for (let index = 0; index < candidates.length; index += 1) {
            if (Array.isArray(candidates[index])) return candidates[index];
        }

        return [];
    }

    function findFirstRowset(value) {
        if (!value || typeof value !== 'object') return [];
        if (Array.isArray(value.rowset)) return value.rowset;
        const keys = Object.keys(value);
        for (let index = 0; index < keys.length; index += 1) {
            const found = findFirstRowset(value[keys[index]]);
            if (found.length) return found;
        }
        return [];
    }

    function getRowValue(row, names) {
        if (!row) return '';
        for (let index = 0; index < names.length; index += 1) {
            const value = readRowValue(row, names[index]);
            if (value) return value;
        }
        const patterns = names.map(function (name) {
            const cleanName = name.split('.').pop();
            return new RegExp('(^|_|\\.)' + escapeRegExp(cleanName) + '($|_)', 'i');
        });
        const keys = Object.keys(row);
        for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
            if (patterns.some(function (pattern) { return pattern.test(keys[keyIndex]); })) {
                const value = text(AISClient.val(row[keys[keyIndex]]));
                if (value) return value;
            }
        }
        return '';
    }

    function readRowValue(row, name) {
        if (row[name] !== undefined) return text(AISClient.val(row[name]));
        const cleanName = name.replace('.', '_');
        if (row[cleanName] !== undefined) return text(AISClient.val(row[cleanName]));
        return '';
    }

    function applyInitialLitmParameter() {
        const litm = readInitialLitmParameter();
        if (!litm) return;
        state.litmParameter = litm;
        dom.itemFilter.value = litm;
        appendAisLog('[INFO] Parametro LITM aplicado al filtro inicial.');
    }

    function readInitialLitmParameter() {
        return readLitmFromQueryString() || readLitmFromFormInterconnect();
    }

    function readLitmFromQueryString() {
        const names = ['LITM', 'litm', 'item', 'ITEM'];
        const params = new URLSearchParams(window.location.search);
        for (let index = 0; index < names.length; index += 1) {
            const value = text(params.get(names[index]));
            if (value) return value;
        }
        return '';
    }

    function readLitmFromFormInterconnect() {
        if (typeof FISTRUCT === 'undefined' || !Array.isArray(FISTRUCT) || !FISTRUCT.length) return '';

        const names = ['LITM', 'Item', 'Item Number', 'Articulo', 'Articulo LITM'];
        for (let index = 0; index < names.length; index += 1) {
            const byId = typeof getFormInterconnectById === 'function' ? text(getFormInterconnectById(names[index])) : '';
            if (byId) return byId;

            const byDesc = typeof getFormInterconnectByDesc === 'function' ? text(getFormInterconnectByDesc(names[index])) : '';
            if (byDesc) return byDesc;
        }

        for (let index = 0; index < FISTRUCT.length; index += 1) {
            const entry = FISTRUCT[index] || {};
            const id = text(entry.id).toUpperCase();
            const description = text(entry.description).toUpperCase();
            if (id === 'LITM' || description === 'LITM' || description.indexOf('LITM') >= 0) {
                const value = text(entry.value);
                if (value) return value;
            }
        }

        return FISTRUCT.length === 1 ? text(FISTRUCT[0].value) : '';
    }

    function applyDefaultSelection(previouslySelectedItem) {
        if (!state.items.length) {
            state.selectedType = '';
            state.selectedItemId = '';
            state.selectedBranchId = '';
            return;
        }
        if (previouslySelectedItem && findItem(previouslySelectedItem)) selectItem(previouslySelectedItem, true, true);
        else selectItem(state.items[0].litm, true, true);
    }

    function normalizeItems(result) {
        const rows = extractItemRows(result);
        appendAisLog('[INFO] Items normalizados: ' + rows.length);
        return rows.map(function (item) {
            const normalized = {
                litm: text(item.litm || item.LITM),
                dsc1: text(item.dsc1 || item.DSC1),
                lnty: text(item.lnty || item.LNTY),
                stkt: text(item.stkt || item.STKT),
                aitm: text(item.aitm || item.AITM),
                aitmDescription: text(item.aitmDescription || item.AITM_DESCRIPTION || item.aitmDsc1),
                srp1: text(item.srp1 || item.SRP1),
                srp1Description: text(item.srp1Description || item.SRP1_DESCRIPTION),
                branches: []
            };
            const branches = Array.isArray(item.branches) ? item.branches : [];
            normalized.branches = branches.map(function (branch) {
                return {
                    mcu: text(branch.mcu || branch.MCU),
                    name: text(branch.name || branch.dl01 || branch.DL01 || branch.description),
                    lnty: text(branch.lnty || branch.LNTY || normalized.lnty),
                    stkt: text(branch.stkt || branch.STKT || normalized.stkt),
                    srp1: text(branch.srp1 || branch.SRP1),
                    srp1Description: text(branch.srp1Description || branch.SRP1_DESCRIPTION)
                };
            });
            annotateUniqueBranchSrp1(normalized);
            return normalized;
        });
    }

    function extractItemRows(result) {
        const candidates = [
            result && result.items,
            result && result.data && result.data.items,
            result && result.output && result.output.items,
            result && result.outputs && result.outputs.items,
            result && result.data && result.data.output && result.data.output.items,
            result && result.data && result.data.data && result.data.data.items
        ];

        for (let index = 0; index < candidates.length; index += 1) {
            if (Array.isArray(candidates[index])) return candidates[index];
        }

        if (Array.isArray(result)) return result;
        return [];
    }

    function annotateUniqueBranchSrp1(item) {
        const branches = item.branches || [];
        const counts = {};
        branches.forEach(function (branch) {
            const key = branch.srp1 || '';
            counts[key] = (counts[key] || 0) + 1;
        });
        branches.forEach(function (branch) {
            branch.hasUniqueSrp1 = branches.length > 1 && counts[branch.srp1 || ''] === 1;
        });
    }

    function fallbackItems(filter) {
        const normalized = normalizeItems({ data: { items: demoData } });
        if (!filter) return normalized;
        const needle = filter.toLowerCase();
        return normalized.filter(function (item) {
            return item.litm.toLowerCase().indexOf(needle) >= 0 || item.dsc1.toLowerCase().indexOf(needle) >= 0;
        });
    }

    function renderTree() {
        dom.treeRoot.innerHTML = '';
        dom.treeCount.textContent = String(state.items.length);
        dom.emptyState.hidden = state.loading || state.items.length > 0;
        dom.summaryText.textContent = state.items.length + ' item(s) cargado(s)';

        state.items.forEach(function (item) {
            const itemWrapper = document.createElement('div');
            itemWrapper.className = 'tree-item';
            const expanded = state.expandedItems[item.litm] !== false;

            itemWrapper.appendChild(createTreeButton({
                type: 'item',
                label: item.litm + ' - ' + safeDisplay(item.dsc1),
                meta: item.srp1 ? 'SRP1 ' + item.srp1 : 'SRP1 vacio',
                selected: state.selectedType === 'item' && state.selectedItemId === item.litm,
                expanded: expanded,
                hasChildren: item.branches.length > 0,
                onClick: function () {
                    state.expandedItems[item.litm] = !expanded;
                    selectItem(item.litm, false);
                }
            }));

            const childGroup = document.createElement('div');
            childGroup.className = 'tree-children';
            childGroup.hidden = !expanded;
            childGroup.setAttribute('role', 'group');

            item.branches.forEach(function (branch) {
                childGroup.appendChild(createTreeButton({
                    type: 'branch',
                    label: branch.mcu + ' - ' + safeDisplay(branch.name),
                    meta: branch.srp1 ? 'SRP1 ' + branch.srp1 : 'SRP1 vacio',
                    selected: state.selectedType === 'branch' && state.selectedItemId === item.litm && state.selectedBranchId === branch.mcu,
                    warning: branch.hasUniqueSrp1,
                    onClick: function () { selectBranch(item.litm, branch.mcu); }
                }));
            });

            itemWrapper.appendChild(childGroup);
            dom.treeRoot.appendChild(itemWrapper);
        });
    }

    function createTreeButton(options) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tree-node';
        button.setAttribute('role', 'treeitem');
        button.setAttribute('aria-selected', options.selected ? 'true' : 'false');
        if (options.hasChildren) button.setAttribute('aria-expanded', options.expanded ? 'true' : 'false');
        button.addEventListener('click', options.onClick);
        button.appendChild(span('toggle-mark', options.hasChildren ? (options.expanded ? '-' : '+') : ''));

        const type = document.createElement('span');
        type.className = options.warning ? 'warning-mark' : 'node-type';
        type.textContent = options.warning ? '' : (options.type === 'item' ? 'I' : 'P');
        if (options.warning) type.title = 'SRP1 unico frente al resto de sucursales';
        button.appendChild(type);
        button.appendChild(span('node-label', options.label));
        button.appendChild(span('node-meta', options.meta || ''));
        return button;
    }

    function selectItem(litm, keepExpansion, skipRender) {
        state.selectedType = 'item';
        state.selectedItemId = litm;
        state.selectedBranchId = '';
        if (!keepExpansion) state.expandedItems[litm] = state.expandedItems[litm] !== false;
        if (!skipRender) {
            renderTree();
            renderSelection();
        }
    }

    function selectBranch(litm, mcu) {
        state.selectedType = 'branch';
        state.selectedItemId = litm;
        state.selectedBranchId = mcu;
        state.expandedItems[litm] = true;
        renderTree();
        renderSelection();
    }

    function renderSelection() {
        const item = findItem(state.selectedItemId);
        const branch = item ? findBranch(item, state.selectedBranchId) : null;
        const selected = state.selectedType === 'branch' ? branch : item;
        const isItem = state.selectedType === 'item';

        dom.syncButton.disabled = !item || !isItem || state.loading;
        document.querySelectorAll('[data-item-only]').forEach(function (element) { element.hidden = !isItem; });

        if (!selected) {
            dom.detailTitle.textContent = 'Seleccione un item o sucursal';
            dom.detailSubtitle.textContent = 'El detalle aparece al elegir un nodo del arbol.';
            setDetail('-', '-', '-', '-', '-', '-');
            renderBranches(null);
            return;
        }

        dom.detailTitle.textContent = isItem ? item.litm + ' - ' + safeDisplay(item.dsc1) : branch.mcu + ' - ' + safeDisplay(branch.name);
        dom.detailSubtitle.textContent = isItem ? 'Detalle de articulo desde P4101|W4101E.' : 'Detalle de sucursal/planta desde P41026|W41026E.';
        setDetail(selected.lnty, selected.stkt, item.aitm, item.aitmDescription, selected.srp1, selected.srp1Description);
        renderBranches(item);
    }

    function setDetail(lnty, stkt, aitm, aitmDescription, srp1, srp1Description) {
        dom.fieldLnty.textContent = valueOrDash(lnty);
        dom.fieldStkt.textContent = valueOrDash(stkt);
        dom.fieldAitm.textContent = valueOrDash(aitm);
        dom.fieldAitmDescription.textContent = valueOrDash(aitmDescription);
        dom.fieldSrp1.textContent = valueOrDash(srp1);
        dom.fieldSrp1Description.textContent = valueOrDash(srp1Description);
    }

    function renderBranches(item) {
        dom.branchRows.innerHTML = '';
        if (!item) {
            dom.syncStatus.textContent = 'Seleccione un item';
            dom.branchRows.innerHTML = '<tr><td colspan="4">Sin seleccion.</td></tr>';
            return;
        }
        const branches = item.branches || [];
        const differentCount = branches.filter(function (branch) { return branch.srp1 !== item.srp1; }).length;
        dom.syncStatus.textContent = differentCount + ' de ' + branches.length + ' planta(s) requieren actualizacion';

        if (!branches.length) {
            dom.branchRows.innerHTML = '<tr><td colspan="4">El item no tiene sucursales cargadas.</td></tr>';
            return;
        }

        branches.forEach(function (branch) {
            const row = document.createElement('tr');
            const status = branch.srp1 === item.srp1 ? 'Correcto' : 'Actualizar a ' + valueOrDash(item.srp1);
            row.innerHTML =
                '<td>' + escapeHtml(branch.mcu) + '</td>' +
                '<td>' + escapeHtml(branch.name) + '</td>' +
                '<td>' + escapeHtml(valueOrDash(branch.srp1)) + '</td>' +
                '<td class="' + (branch.srp1 === item.srp1 ? 'status-ok' : 'status-warning') + '">' + escapeHtml(status) + '</td>';
            dom.branchRows.appendChild(row);
        });
    }

    async function syncSelectedItemBranches() {
        const item = findItem(state.selectedItemId);
        if (!item) {
            showToast('Seleccione un item antes de actualizar.', 'error');
            return;
        }
        const branchesToUpdate = item.branches.filter(function (branch) { return branch.srp1 !== item.srp1; });
        if (!branchesToUpdate.length) {
            showToast('Todas las sucursales ya tienen el SRP1 del articulo.', 'success');
            return;
        }

        setLoading(true);
        clearMessage();
        try {
            const result = await callUpdateBranches(item, branchesToUpdate);
            const updateSummary = summarizeUpdateResult(result);
            if (!updateSummary.success) throw new Error(updateSummary.message);
            state.expandedItems[item.litm] = true;
            await loadTree();
            selectItem(item.litm, true);
            showToast(updateSummary.message, updateSummary.warning ? 'error' : 'success');
            showMessage(updateSummary.message, updateSummary.warning ? 'error' : 'success');
        } catch (error) {
            showMessage('No se pudo actualizar SRP1: ' + error.message, 'error');
            showToast('Error al actualizar SRP1.', 'error');
            appendAisLog('[ERROR] ' + error.message);
        } finally {
            setLoading(false);
        }
    }

    async function callUpdateBranches(item, branchesToUpdate) {
        if (AISClient.isLocalMode() && !AISClient.CONFIG.username) {
            branchesToUpdate.forEach(function (branch) {
                branch.srp1 = item.srp1;
                branch.srp1Description = item.srp1Description;
            });
            demoData.forEach(function (demoItem) {
                if (demoItem.litm !== item.litm) return;
                (demoItem.branches || []).forEach(function (demoBranch) {
                    if (branchesToUpdate.some(function (branch) { return branch.mcu === demoBranch.mcu; })) {
                        demoBranch.srp1 = item.srp1;
                        demoBranch.srp1Description = item.srp1Description;
                    }
                });
            });
            return { success: true, message: 'Actualizacion demo local aplicada.' };
        }

        return AISClient.callOrchestration(APP_CONFIG.updateBranchesOrchestration, {
            itemLITM: item.litm
        });
    }

    function summarizeUpdateResult(result) {
        if (!result) return { success: false, warning: false, message: 'La orquestacion no devolvio respuesta.' };
        if (result.success === false) {
            return { success: false, warning: false, message: result.message || 'La orquestacion de actualizacion devolvio error funcional.' };
        }

        const status = text(result.jde__status || result.status || result.success);
        const rows = result.DREQ_INV_UPDATE_BRANCH_SEARCH_F4102 && result.DREQ_INV_UPDATE_BRANCH_SEARCH_F4102.records;
        const continuedErrors = collectContinuedOnErrors(result);
        const baseMessage = 'Orquestacion ejecutada para ' + valueOrDash(result.itemLITM || state.selectedItemId) +
            '. Plantas revisadas: ' + valueOrDash(rows) + '.';

        if (status && status.toUpperCase() !== 'SUCCESS' && status.toLowerCase() !== 'true') {
            return { success: false, warning: false, message: baseMessage + ' Estado JDE: ' + status + '.' };
        }

        if (continuedErrors.length) {
            appendAisLog('[WARN] Errores continuados en actualizacion:\n' + continuedErrors.join('\n'));
            return {
                success: true,
                warning: true,
                message: baseMessage + ' Finalizo con ' + continuedErrors.length + ' advertencia(s). Revise Log AIS.'
            };
        }

        return { success: true, warning: false, message: baseMessage + ' Actualizacion finalizada correctamente.' };
    }

    function collectContinuedOnErrors(value) {
        const errors = [];
        collectContinuedOnErrorsFromValue(value, errors);
        return errors;
    }

    function collectContinuedOnErrorsFromValue(value, errors) {
        if (!value || typeof value !== 'object') return;
        if (Array.isArray(value)) {
            value.forEach(function (entry) { collectContinuedOnErrorsFromValue(entry, errors); });
            return;
        }
        if (Array.isArray(value.continuedOnError)) {
            value.continuedOnError.forEach(function (entry) {
                errors.push(text(entry.message || entry.userDefinedErrorText || entry.step || JSON.stringify(entry)));
            });
        }
        Object.keys(value).forEach(function (key) {
            collectContinuedOnErrorsFromValue(value[key], errors);
        });
    }

    function findItem(litm) {
        return state.items.find(function (item) { return item.litm === litm; });
    }

    function findBranch(item, mcu) {
        return (item.branches || []).find(function (branch) { return branch.mcu === mcu; });
    }

    function setLoading(isLoading) {
        state.loading = isLoading;
        dom.loadingState.hidden = !isLoading;
        dom.refreshButton.disabled = isLoading;
        dom.searchButton.disabled = isLoading;
        dom.syncButton.disabled = isLoading || state.selectedType !== 'item';
    }

    function updateEnvironmentInfo() {
        const mode = AISClient.getMode();
        const environment = AISClient.getCurrentEnvironment() || 'No resuelto';
        const user = AISClient.getCurrentUser() || 'No resuelto';
        dom.connectionBadge.textContent = mode + ' | ' + environment;
        dom.infoMode.textContent = mode;
        dom.infoEnvironment.textContent = environment;
        dom.infoUser.textContent = user;
        dom.infoVersion.textContent = AISClient.getVersion();
    }

    function openInfoDialog() {
        updateEnvironmentInfo();
        if (typeof dom.infoDialog.showModal === 'function') dom.infoDialog.showModal();
        else showMessage('Modo: ' + AISClient.getMode() + ' | Entorno: ' + AISClient.getCurrentEnvironment(), 'success');
    }

    function toggleLog() {
        dom.aisLog.hidden = !dom.aisLog.hidden;
        dom.logArrow.textContent = dom.aisLog.hidden ? '+' : '-';
    }

    function appendAisLog(line) {
        const stamp = new Date().toISOString();
        dom.aisLog.textContent = (dom.aisLog.textContent + '[' + stamp + '] ' + line + '\n').slice(-12000);
    }

    function showMessage(message, type) {
        dom.messageArea.innerHTML = '<div class="alert ' + escapeHtml(type || '') + '">' + escapeHtml(message) + '</div>';
    }

    function clearMessage() {
        dom.messageArea.innerHTML = '';
    }

    function showToast(message, type) {
        const toast = document.createElement('div');
        toast.className = 'toast ' + (type || '');
        toast.textContent = message;
        dom.toastHost.appendChild(toast);
        window.setTimeout(function () { toast.remove(); }, 4200);
    }

    function span(className, value) {
        const element = document.createElement('span');
        element.className = className;
        element.textContent = value;
        return element;
    }

    function text(value) {
        if (value == null) return '';
        if (typeof value === 'object' && value.value !== undefined) value = value.value;
        return String(value).trim();
    }

    function valueOrDash(value) {
        const clean = text(value);
        return clean || '-';
    }

    function safeDisplay(value) {
        return valueOrDash(value);
    }

    function escapeHtml(value) {
        return text(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function escapeRegExp(value) {
        return text(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
}());
