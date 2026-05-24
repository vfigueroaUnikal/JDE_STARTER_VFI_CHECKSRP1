// Helper methods for application and UBE launch from custom E1 Pages hosted on the JAS server
// function to expose running an e1 application from an E1 Page for customers
// appId and formId are required

// search up through window tree (exclude the current window) to find the closet window object who has global function with given name defined
function getAPIhanddler(apiName)
{
    var currentWindow = window.parent;
    while((!currentWindow[apiName] || !currentWindow.jdeMenuParent) && currentWindow!=top )
        currentWindow = currentWindow.parent;
        
    if(currentWindow[apiName])
        return currentWindow[apiName];
    else
        return null;
}


// NOTE: The E1 Page Generator, since version 3.1, contains a copy of this file for reference purposes.
// Please manually synchronize any changes you make to this file with the copy located here:
// ..\EclipseProjects\EngineeringTools\E1PagesGenerator\Generator\reference

function runE1App(appId, formId, version, menuSysCode, taskName, formDSTmpl, formDSData)
{
    var APIhanddler = getAPIhanddler("runE1App");
    if (APIhanddler)
    {
        APIhanddler(appId, formId, version, menuSysCode, taskName, formDSTmpl, formDSData);
    }
}

function runE1AppWithUDO(appId, formId, version, menuSysCode, queryId, personalFormId)
{
    var APIhanddler = getAPIhanddler("runE1AppWithUDO");
    if (APIhanddler)
    {
        APIhanddler(appId, formId, version, menuSysCode, queryId, personalFormId);
    }
}


function runE1AppWithQuery(appId, formId, version, queryWOBNM, formDSTmpl, formDSData,adhocQueryJSON)
{
    var APIhanddler = getAPIhanddler("runE1AppWithQuery");
    if (APIhanddler)
    {
        APIhanddler(appId, formId, version, queryWOBNM, formDSTmpl, formDSData,adhocQueryJSON);
    }
}

function runE1AppFromWatchlist(appId, formId, version, watchlistId)
{
    var APIhanddler = getAPIhanddler("runE1AppFromWatchlist");
    if (APIhanddler)
    {
        APIhanddler(appId, formId, version, watchlistId);
    }
}

//Helper function to set the launchAction to promptForVersion explicitly
function runE1UBEVersion(ubeId, version, promptPO)
{
    var APIhanddler = getAPIhanddler("runE1UBE");
    if (APIhanddler)
    {    
        APIhanddler(ubeId, "promptForVersion", version, promptPO);
    }
}

//Helper function to set the launchAction to promptForBlindExecution explicitly
function runE1UBEValue(ubeId, version, promptPO)
{
    var APIhanddler = getAPIhanddler("runE1UBE");
    if (APIhanddler)
    {
        APIhanddler(ubeId, "promptForValue", version, promptPO);
    }
}

//Helper function to set the launchAction to promptForBlindExecution explicitly
//Use this when you don't want to send that parm into the runE1UBE function
function runE1UBEBlind(ubeId, version, promptPO)
{
    var APIhanddler = getAPIhanddler("runE1UBE");
    if (APIhanddler)
    {
        APIhanddler(ubeId, "promptForBlindExecution", version, promptPO);
    }
}

//Helper function to set the launchAction to promptForDS explicitly
function runE1UBEDS(ubeId, version, promptPO)
{
    var APIhanddler = getAPIhanddler("runE1UBE");
    if (APIhanddler)
    {    
        APIhanddler(ubeId, "promptForDS", version, promptPO);
    }
}

//function to expose running an e1 ube from an E1 Page for customers
//Customer must send in at least appId (which is actually the UBE name)
//Possible launch action values (promptForBlindExecution, promptForVersion, promptForValue, promptForDS)
function runE1UBE(ubeId, launchAction, version, promptPO)
{
    var APIhanddler = getAPIhanddler("runE1UBE");
    if (APIhanddler)
    {
        APIhanddler(ubeId, launchAction, version, promptPO);
    }
}

// Wrappers to support existing portal RunOWApp functions
function RunOWApp(callingFormId)
{
    var APIhanddler = getAPIhanddler("RunOWApp");
    if (APIhanddler)
    {
        APIhanddler(callingFormId);
    }
}

// Wrapper for backward compatibility of portal RunOWApp
function addRunOWAppFI(templ, values)
{
    var APIhanddler = getAPIhanddler("addRunOWAppFI");
    if (APIhanddler)
    {
        APIhanddler(templ, values);
    }
}

// Function to allow switching to another E1 Page
function goToTabByLabel(event, label)
{
    if (!label)
    {
        // The one-argument version of the function has been used.
        label = event;
        event = new Object();
    }

    var tabBar = parent.document.getElementById('tabBar');
    var CHP = parent.CHP;
    if(!tabBar)
    {
        tabBar = parent.parent.document.getElementById('tabBar'); // for E1 page in composite Page, need to search one more level up
        CHP = parent.parent.CHP;
    }
    if (tabBar)
    {
        for (var i = 0; i < tabBar.children.length; i++)
        {
            var tab = tabBar.children[i];
            var tabName;
            tabName = (tab.textContent === undefined)?tab.innerText:tab.textContent;
            if(tabName.charCodeAt(tabName.length-1) == 8226) // remove the my page symbol from the end of the string of the name of the personal composite page
                tabName = tabName.slice(0, -1);

            if ((tabName == label) || (tab.innerHTML == label))
            {
                CHP.mouseDownTab(event, tab);
                CHP.mouseUpTab(event, tab);
                return;
            }
        }
    }
}

/* Function to return icon information for a particular app/report.
 *
 * Arguments - Input:
 *   appIdArr  - array of app/report ids to lookup.  (It is ok to mix 
 *               and match between apps and reports.)
 *   formIdArr - array of formIds corresponding to the id's in appIdArr.
 *               This is a parallel array - entry appIdArr[i] should 
 *               correspond to formIdArr[i].  If there is no formId
 *               for a particular appId (e.g., when the "app" is really
 *               a report), add '' (the empty string) for that slot
 *   pCodeArr  - array of product codes for the apps/reports on which
 *               the query is being done.  
 *
 * If some fields are left blank, the service will make a best effort
 * to infer the missing fields.  E.g., if you leave product code blank
 * but supply appId and formId, the system will attempt to look up the
 * correct product code.  
 * 
 * Output Argument
 *   callback - function pointer to the user-supplied handler function.
 *              The getIcons function will terminate immediately.  Once
 *              the data has been computed, it will be passed as an 
 *              argument to the supplied callback function.
 *           
 *              The format of the argument is an array of objects in the
 *              same order as the input arrays.  Each object has two 
 *              members:  basename and ext.  The full filename is assembled 
 *              by combining:
 *                   * ROOT PATH FOR JDE_ICONS (e.g., /jde/share/images/jdeicons)
 *                   * basename
 *                   * SIZE SUFFIX (e.g., _large)
 *                   * . (the dot character)
 *                   * ext
 *   
 */
function getIcons(appIdArr, formIdArr, pCodeArr, callback, extraInfArr)
{
    var iconService = top.ICONSERVICE
    if (iconService)
    {
        iconService.getIcons(appIdArr, formIdArr, pCodeArr, callback, extraInfArr);
    }
}

function iconServiceExists()
{
    if (top.ICONSERVICE)
    {
        return true;
    }
    return false;
}

function getIconVersion()
{
    return top.ICONSERVICE.iconVersion;
}

/* This method can be used to execute an E1Task 
 *    E.g.,  runE1Task('3/G01')
 * This API will still execute tasks, even if the fastpath has been disabled.  
 * Commands such as runE1Task('G01') will not work if the fastpath is disabled.
 */
function runE1Task(str, menuContext)
{
    var APIhanddler = getAPIhanddler("doFastPath");
    if (APIhanddler)
    {
        APIhanddler(str, "E1C2", menuContext);
    }
}

/* This method retrives the currently logged in User Id 
 * - the current session must be valid
 * - display system information option must be enabled
 */
function getUserId()
{
    return top.getUserId();
}

/* This method retrives the currently logged in User Name
 * - if the current user does not have a full name then the user id is displayed
 * - show name in menu option must be enabled
 */
function getUserName()
{
    return top.getUserName();
}

/* This method retrives the currently logged in Environment 
 * - the current session must be valid
 * - display system information option must be enabled
 */
function getEnvironment()
{
    return top.getEnvironment();
}

/* This method retrives the currently logged in Role for the user 
 * - the current session must be valid
 * - display system information option must be enabled
 */
function getLoginRole()
{
    return top.getLoginRole();
}

/* This method retrives the currently logged in Role for the user 
 * - the current session must be valid
 * - display system information option must be enabled
 */
function getUserLang()
{
    return top.getUserLang();
}

/* This method retrives the user info. object. That object offers access to the following properties: 
 * - userId - object.userId
 * - fullName - object.fullName
 * - role - object.role
 * - env - object.env
 * - servicePack - object.servicePack
 * - lang - object.lang
 * - locale - object.locale
 * - addressNumber - object.addressNumber
 * - country - object.country
 * - dateFormat -object.dateFormat
 * - dateSeperator - object.dateSeperator
 * - decimalFormat - object.decimalFormat
 * - simpleDateFormat - object.simpleDateFormat
 * - timeFormat - object.timeFormat
 * - userTimeZone - object.userTimeZone
 * - dstRule - object.dstRule
 */
function getUserInfo()
{
    return top.getUserInfo();
}

// The following code is executed in the init method of Carousel, however for simplified UI mode, 
// the carousel will not be init but we have to execute the following line in order to get JDE_ICON_PREFIX
// initialized because it will be used in E1 Page to determine the scr URL of tile image
if (!top.JDE_ICON_PREFIX && parent.CARO)
{
    /* The constant should hold the WSRP-safe path to icon files, but if it is not 
       supplied, fallback to the default. */
    top.JDE_ICON_PREFIX = parent.CARO.createUrlString('/share/images/jdeicons/');
}


/* AIS Service Name constants*/
FORM_SERVICE = "/formservice.ais";
DATA_SERVICE = "/dataservice.ais";
BATCH_FORM_SERVICE = "/batchformservice.ais";
APP_STACK_SERVICE ="/appstack.ais";
PO_SERVICE ="/poservice.ais";
LOG_SERVICE ="/log.ais";
JARGON_SERVICE="/jargon.ais";
PREFERENCE_SERVICE="/preference.ais";
WATCHLIST_SERVICE="/watchlist.ais";
UDO_GETALL_SERVICE="/udomanager/getallobjects.ais";
UDO_GETKEY_SERVICE="/udomanager/getobjectbykey.ais";
MEDIA_OBJECT_TEXT="/file/gettext.ais";
MEDIA_OBJECT_UPDATETEXT="/file/updatetext.ais";
MEDIA_OBJECT_ADDTEXT="/file/addtext.ais";
MEDIA_OBJECT_DELETE="/file/delete.ais";
MEDIA_OBJECT_LIST="/file/list.ais";
SETTINGS="/settings.ais";
CAPABILITIES="/capabilities.ais";
SERVICE_VERSION_2="v2";
SERVICE_VERSION_3="v3";
DISCOVER_SERVICE = "/discover.ais";
DISCOVER_NOTIFICATIONS = "/notification/discover.ais";
MONITOR="/monitor.ais";
REPORT_EXECUTE="/report/execute.ais";
REPORT_DISCOVER = "/report/discover.ais";
REPORT_STATUS = "/report/status.ais";
MEDIA_OBJECT_UPLOAD="/file/upload.ais";
MEDIA_OBJECT_DOWNLOAD="/file/download.ais";
EXTERNAL_REST = "/external/rest.ais";
EXTERNAL_REST_REPORT = "/external/rest/report.ais";
EXTERNAL_FTP_REPORT = "/external/ftp/report.ais";
GET_OBJECT_LIST = "/utils/getObjectList.ais";
OPEN_API_CATALOG = "/open-api-catalog.ais";
OPEN_API_CATALOG3 = "/open-api-catalog3.ais";
NOTIFICATION = "/notification.ais";
DATA_SERVICE_NEXT ="/dataservice/next.ais";
APP_STACK_NEXT ="/appstack/next.ais";
EXTERNAL_OPEN_API= "/external/openapi.ais";
BUSINESS_FUNCTION_SERVICE= "/bsfnservice.ais";
DISCOVER_BUSINESS_FUNCTION = "/bsfnservice/discover.ais";
MEDIA_OBJECT_ADD_URL = "/file/addurl.ais";
MESSAGE_SERVICE = "/message.ais";
NOTIFICATION_SUBSCRIPTIONS = "/notification/subscriptions.ais";
SCHEDULER = "/scheduler.ais";
TASK_AUTHORIZATION = "/taskauthorization.ais";

// Set this to 'v2' to default to Version 2 AIS Services
var AIS_SERVICE_VERSION = "";

// Set the default AIS Service Version to V2
function setAISServiceVersionV2()
{
    AIS_SERVICE_VERSION = SERVICE_VERSION_2;
}

/*  
 * Call an AIS Service
 */
function callAISService(input, service, callback)
{
    AIS_SERVICE_VERSION = AIS_SERVICE_VERSION || "";
    if (AIS_SERVICE_VERSION == SERVICE_VERSION_2 || AIS_SERVICE_VERSION == SERVICE_VERSION_2.toUpperCase())
    {
        this.callAISServiceV2(input, service, callback);        
    }
    else
    {
        top.AISProxy.callService(input, service, callback);  
    }
}
function callAISServiceV2(input, service, callback)
{
    top.AISProxy.callService(input, service, callback, SERVICE_VERSION_2);        
}

function callAISServiceV3(input, service, callback)
{
    top.AISProxy.callService(input, service, callback, SERVICE_VERSION_3);        
}

/**
 * Call an AIS service with GET method and specified path paramters 
 * @param service - Service URI
 * @param version - Service version
 * @param path - Array of path parameters
 * @param callback 
 */
function callAISServiceGetPath(service, version, path, callback)
{
    top.AISProxy.callService(null, service, callback, version, top.AISProxy.GET, path);        
}

/**
 * Call an AIS service with POST method and specified path paramters
 * @param input 
 * @param service 
 * @param version - Service version
 * @param path 
 * @param callback 
 */
function callAISServicePath(input, service, version, path, callback)
{
    top.AISProxy.callService(input, service, callback, version, top.AISProxy.POST, path);        
}


/**
 * Call AIS File Upload Service (usually Media Object)
 * @param input - Input json for Media Object Service
 * @param filesIn - Files object from HTML upload file picker
 * @param service - Media Object Upload service (MEDIA_OBJECT_UPLOAD)
 * @param callback - callback function for handling response
 */
function callAISServiceFileUpload(input, filesIn, service, version, callback)
{
    top.AISProxy.callServiceHandleFiles(input, filesIn, false, null, service, version, callback);        
}
/**
 * Call File Download Service (usually Media Object)
 * @param input - Input json for Media Object Service
 * @param filename - Name of the file to be downloaded
 * @param service - Service Name for Media object download service (MEDIA_OBJECT_DOWNLOAD)
 * @param callback - callback function for handling response, there will be no JSON response the file will be sent to browser download
 */
function callAISServiceFileDownload(input, filename, service, version, callback)
{
    top.AISProxy.callServiceHandleFiles(input, null, true, filename, service, version, callback);        
}

/**
 * Call AIS Simple Data Service Get with table or view
 * @param table - table id
 * @param allowCache - allow caching on AIS (default false)
 * @param field - array of fields (e.g. F0101.AN8)
 * @param filter - array of filters (e.g. F0101.AN8 EQ 6001)
 * @param filterType - MATCH_ALL or MATCH_ANY
 * @param limit - maximim amount or records to return
 * @param outputType - GRID_DATA, VERSION1 or VERSION2 (defualt is GRID_DATA)
 * @param sort - array of sort orders for each field with + or - prefix (e.g -F0101.AN8 or +F0101.AN8)
 */
function SimpleGetDataService (isTable, tableOrView, allowCache, fields, filters, filterType, limit, outputType, sorts)
{
    this.isTable = isTable;
    this.tableOrView = tableOrView;
    this.$allowCache = allowCache;
    this.$field = fields;
    this.$filter = filters;
    this.$filterType = filterType;
    this.$limit = limit;
    this.$outputType = outputType;
    this.$sort = sorts;
    
    this.execute = function(callback)
    {
        top.AISProxy.callServiceSimpleDataServiceTableView(this, this.isTable, callback);
    };
}

/**
 * Call AIS Simple Form Service Get with application and optional version
 * @param appId - app id (P01012)
 * @param appVersion - version (ZJDE0001)
 * @param allowCache - allow caching on AIS (default false)
 * @param field - array of fields (e.g. F0101.AN8)
 * @param filter - array of filters (e.g. F0101.AN8 EQ 6001)
 * @param filterType - MATCH_ALL or MATCH_ANY
 * @param limit - maximim amount or records to return
 * @param outputType - GRID_DATA, VERSION1 or VERSION2 (defualt is GRID_DATA)
 * @param sort - array of sort orders for each field with + or - prefix (e.g -F0101.AN8 or +F0101.AN8)
 */
function SimpleGetFormService (appId, formId, appVersion, allowCache, fields, filters, filterType, limit, outputType, sorts)
{
    this.appId = appId;
    this.formId = formId;
    this.appVersion = appVersion;    
    this.$allowCache = allowCache;
    this.$field = fields;
    this.$filter = filters;
    this.$filterType = filterType;
    this.$limit = limit;
    this.$outputType = outputType;
    this.$sort = sorts;
    
    this.execute = function(callback)
    {
        top.AISProxy.callServiceSimpleFormService(this, callback);
    };
}

/**
 * Pass the next page link to retreive next data set for data service 
 * @param links 
 * @param callback 
 */
function callAISDataServiceNext (links, callback)
{
    if(links != null)
    {
        var queryString = links[0].href.substring(links[0].href.indexOf('?'));
        const urlParams = new URLSearchParams(queryString);
        
        var inputs = {}
        for (const [key, value] of urlParams)
        {
            inputs[key]=value;
        }


        top.AISProxy.callService(inputs, DATA_SERVICE_NEXT, callback, SERVICE_VERSION_2, top.AISProxy.GET, null);        
    }
}

/**
 * Pass the next page link to retreive next data set for app stack service 
 * @param links 
 * @param callback 
 */
function callAISAppStackNext (links, callback)
{
    if(links != null)
    {
        var queryString = links[0].href.substring(links[0].href.indexOf('?'));
        const urlParams = new URLSearchParams(queryString);
        
        var inputs = {}
        for (const [key, value] of urlParams)
        {
            inputs[key]=value;
        }


        top.AISProxy.callService(inputs, APP_STACK_NEXT, callback, SERVICE_VERSION_2, top.AISProxy.GET, null);        
    }
}

/*  
 * Call an AIS Orchestration
 */
function callAISOrchestration(orchestration, input, callback)
{
    AIS_SERVICE_VERSION = AIS_SERVICE_VERSION || "";
    if (AIS_SERVICE_VERSION == SERVICE_VERSION_2 || AIS_SERVICE_VERSION == SERVICE_VERSION_2.toUpperCase())
    {
        this.callAISOrchestrationV2(orchestration, input, callback);
    }
    else
    {
        top.AISProxy.callOrchestration(orchestration, input, callback);
    }
}
function callAISOrchestrationV2(orchestration, input, callback)
{
    //use base URL for all versions of orchestration, since V3 base url works for all versions
    top.AISProxy.callOrchestration(orchestration, input, callback);
}

/**
 * Call an orchestration that takes files as input
 * @param input - JSON input to the orchestraiton
 * @param filesIn - Files object from the HTML file picker
 * @param orchestration - Orchestration name or OMW Object Id
 * @param callback - callback function for handling response
 */
function callAISOrchestrationUploadFiles(input, filesIn, orchestration, callback)
{
    top.AISProxy.callOrchestrationHandleFiles(input, filesIn, null, orchestration, callback);        
}
/**
 * Call an orchestration expecting files as output
 * @param input - JSON input to the orchestraiton
 * @param orchestration  - Orchestration name or OMW Object Id
 * @param callback - callback function for handling response, there will be no JSON response the file will be sent to browser download
 */
function callAISOrchestrationDownloadFile(input, orchestration, callback)
{
    top.AISProxy.callOrchestrationHandleFiles(input, null, true, orchestration, callback);        
}
/**
 * Call an orchestration that takes files as input and expects a file response
 * @param input - JSON input to the orchestraiton
 * @param filesIn - Files object from the HTML file picker
 * @param orchestration - Orchestration name or OMW Object Id
 * @param callback - callback function for handling response, there will be no JSON response the file will be sent to browser download
 */
function callAISOrchestrationUploadAndDownloadFiles(input, filesIn, orchestration, callback)
{
    top.AISProxy.callOrchestrationHandleFiles(input, filesIn, true, orchestration, callback);        
}


function isAppLaunch(){
    var instance = getParameter('stackId');
        
    if(instance == null)
    {
        return false;
    }
    else
    {
        return true;
    }
}

function getParameter(name){
   if(name=(new RegExp('[?&]'+encodeURIComponent(name)+'=([^&]*)')).exec(location.search))
      return decodeURIComponent(name[1]);
}

function getResourcePath(resourcePath)
{
    //use context root and append resource path
    var path = window.location.pathname.substring(0, window.location.pathname.indexOf("/", 2)) + "/";
    
    if(resourcePath != null){
        path = path +resourcePath
    }
    return(path);
}

function formInterconnectAvailable()
{
   if(typeof FISTRUCT !== "undefined")
   {
      if(FISTRUCT != null && FISTRUCT.length > 0)
      {
        return true;
      }
      else
      {
        return false;
      }        
   }
   else
   {
      return false;
   }
}

function getFormInterconnectByDesc(description)
{
    //make sure the FI structure is available, only there when running as an app
    if(formInterconnectAvailable())
    {
        for (var i = 0; i < FISTRUCT.length; i++) 
        {
            if(FISTRUCT[i].description == description)
            {
                return FISTRUCT[i].value;
            }
        }
    }
}

function getFormInterconnectById(id)
{
    //make sure the FI structure is available, only there when running as an app
    if(formInterconnectAvailable())
    {
        for (var i = 0; i < FISTRUCT.length; i++) 
        {
            if(FISTRUCT[i].id == id)
            {
                return FISTRUCT[i].value;
            }
        }
    }
}

function launchE1Page(pageKey, pageNav) 
{
    sessionStorage.setItem(top.RIUTIL.SET_SESSION_PAGE_NAV, pageNav);
    var e1UrlCreator = top._e1URLFactory.createInstance(top._e1URLFactory.URL_TYPE_SERVICE);
    e1UrlCreator.setURI(top.RIUTIL.CAFEONE_UDO_SERVICE);
    e1UrlCreator.setParameter(top.E1UDO.PARAM_MY_PAGES_CURRENT_PAGE, pageKey);
    e1UrlCreator.setParameter(top.RIUTIL.PARAM_ACTION, top.RIUTIL.ACTION_PAGE);
    e1UrlCreator.setParameter(top.RIUTIL.PARAM_COMMAND, top.E1UDO.SET_MY_PAGES_CMD_VALUE); 
    $.ajax(
    {
        url : e1UrlCreator,
        type : "POST",
        dataType : "json",
        success : function (data)
        {
            loadPageCallback();
        },  
        error: function (exception) 
        {
            return false;
        }    
    });
}

function loadPageCallback() 
{
    var replaceUrl = top.window.location.href;
    top.window.location.replace(replaceUrl);
}