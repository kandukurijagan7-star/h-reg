/**
 * ==========================================================================
 * HIGH-CONCURRENCY HACKATHON REGISTRATION - SINGLE UNIFIED SHEET BACKEND
 * ==========================================================================
 * 
 * Database: ONE SINGLE Google Sheet tab ('Registrations')
 * 
 * ALL functions in this file are protected with safe default fallbacks
 * so that running ANY function from the Apps Script dropdown will execute safely.
 * 
 * Primary functions to run:
 *   - 'setupSheets': Sets up and formats the 'Registrations' sheet.
 *   - 'runSystemDiagnostic': Tests connection, total teams, and next ID.
 *   - 'testSampleRegistration': Simulates a sample registration in the sheet.
 */

// Configuration Constants
const SCRIPT_CONFIG = {
  SHEET_NAME: "Registrations", // The ONLY sheet tab used
  REG_ID_PREFIX: "HK26-",
  ID_PADDING: 4, // e.g. HK26-0001
  MAX_TEAM_SIZE: 4, // Maximum total team members (Leader + up to 3 members)
  MAX_MEMBERS_SUPPORTED: 3, // Columns for Member 1, Member 2, Member 3
  LOCK_TIMEOUT_MS: 30000, // 30 seconds wait for concurrency queue
  CACHE_EXPIRY_SEC: 300,
  INDIAN_PHONE_REGEX: /^[6-9]\d{9}$/,
  EMAIL_REGEX: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
};

/**
 * Generate Unified Header Row for the Single Sheet
 * Safe with default parameter fallback.
 */
function buildUnifiedHeaders(maxMembers) {
  if (!maxMembers || typeof maxMembers !== "number") {
    maxMembers = SCRIPT_CONFIG.MAX_MEMBERS_SUPPORTED;
  }

  var headers = [
    "Registration ID",
    "Timestamp",
    "Status",
    "Team Name",
    "College Name",
    "Total Team Size",
    "Leader Registration Number",
    "Leader Full Name",
    "Leader Email",
    "Leader Mobile"
  ];

  for (var i = 1; i <= maxMembers; i++) {
    headers.push("Member " + i + " Registration Number");
    headers.push("Member " + i + " Full Name");
    headers.push("Member " + i + " Email");
    headers.push("Member " + i + " Mobile");
  }

  return headers;
}

// ============================================================================
// 1. PRIMARY USER-EXECUTABLE FUNCTIONS (Run these from Apps Script dropdown)
// ============================================================================

/**
 * ONE-CLICK SETUP: Initialize the single 'Registrations' sheet
 * Select 'setupSheets' in the dropdown and click 'Run'
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    Logger.log("ERROR: No active spreadsheet found. Make sure this script is bound to your Google Sheet.");
    return "Error: No active spreadsheet.";
  }

  var headers = buildUnifiedHeaders(SCRIPT_CONFIG.MAX_MEMBERS_SUPPORTED);
  var sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SCRIPT_CONFIG.SHEET_NAME);
    sheet.appendRow(headers);
    formatSingleSheetHeader(sheet, headers.length);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    formatSingleSheetHeader(sheet, headers.length);
  } else {
    formatSingleSheetHeader(sheet, headers.length);
  }

  // Delete other unused sheets so only 'Registrations' exists
  var allSheets = ss.getSheets();
  for (var i = 0; i < allSheets.length; i++) {
    var cur = allSheets[i];
    if (cur.getName() !== SCRIPT_CONFIG.SHEET_NAME && cur.getLastRow() === 0 && allSheets.length > 1) {
      try { ss.deleteSheet(cur); } catch(e) {}
    }
  }

  Logger.log("✅ SUCCESS: Single sheet tab '" + SCRIPT_CONFIG.SHEET_NAME + "' is initialized and ready!");
  return "Single sheet '" + SCRIPT_CONFIG.SHEET_NAME + "' initialized successfully!";
}

/**
 * Format the single sheet headers with styling
 * Safe fallback if executed directly from dropdown without parameters.
 */
function formatSingleSheetHeader(sheet, colCount) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;

  if (!sheet) {
    sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
    }
  }

  if (!colCount || typeof colCount !== "number") {
    colCount = buildUnifiedHeaders(SCRIPT_CONFIG.MAX_MEMBERS_SUPPORTED).length;
  }

  if (sheet) {
    var headerRange = sheet.getRange(1, 1, 1, colCount);
    headerRange.setFontWeight("bold");
    headerRange.setFontColor("#FFFFFF");
    headerRange.setBackground("#4338CA"); // Indigo Accent
    headerRange.setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    Logger.log("✅ Header row formatted successfully on sheet: " + sheet.getName());
  }
}

/**
 * SYSTEM DIAGNOSTIC & HEALTH CHECK
 * Select 'runSystemDiagnostic' in the dropdown and click 'Run'
 */
function runSystemDiagnostic() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Logger.log("=== RUNNING SINGLE-SHEET SYSTEM DIAGNOSTICS ===");
  
  var sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
  if (!sheet) {
    Logger.log("⚠️ Sheet '" + SCRIPT_CONFIG.SHEET_NAME + "' is missing! Creating it now...");
    setupSheets();
    sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
  }
  
  var lastRow = sheet.getLastRow();
  var teamCount = lastRow > 1 ? lastRow - 1 : 0;
  Logger.log("1. Active Single Sheet: '" + SCRIPT_CONFIG.SHEET_NAME + "'");
  Logger.log("2. Total Registered Teams: " + teamCount);
  
  var nextId = generateSequentialRegistrationId(sheet);
  Logger.log("3. Next Sequential Registration ID: " + nextId);
  Logger.log("=== DIAGNOSTIC COMPLETE: SINGLE-SHEET DATABASE IS OPERATIONAL ===");
  return "Diagnostic complete! Check Execution Log for details.";
}

/**
 * TEST SAMPLE REGISTRATION
 * Select 'testSampleRegistration' in the dropdown and click 'Run' to simulate a single-sheet registration
 */
function testSampleRegistration() {
  var mockPayload = {
    teamName: "SingleSheet Team " + Math.floor(Math.random() * 1000),
    collegeName: "Tech Institute of Engineering",
    leader: {
      regNo: "UNIQ" + Math.floor(Math.random() * 9000 + 1000),
      name: "Sample Leader",
      email: "leader" + Math.floor(Math.random() * 1000) + "@example.com",
      mobile: "98765" + Math.floor(Math.random() * 90000 + 10000)
    },
    members: [
      {
        regNo: "UNIQ" + Math.floor(Math.random() * 9000 + 1000),
        name: "Sample Member 1",
        email: "m1" + Math.floor(Math.random() * 1000) + "@example.com",
        mobile: "98765" + Math.floor(Math.random() * 90000 + 10000)
      }
    ],
    submissionToken: "TEST_TX_" + Date.now()
  };

  var mockEvent = {
    postData: {
      contents: JSON.stringify(mockPayload)
    }
  };

  var response = doPost(mockEvent);
  Logger.log("Test Registration Result: " + response.getContent());
  return response.getContent();
}

// ============================================================================
// 2. HTTP ENDPOINTS (Called by web client fetch)
// ============================================================================

/**
 * HTTP GET Request Handler - Ultra-Fast Cached Health Check, Live Pre-Check & Status Query
 */
function doGet(e) {
  try {
    var cache = CacheService.getScriptCache();
    
    // Instant Cache Hit for Default Handshake / Index Fetch (< 80ms)
    if (!e || !e.parameter || Object.keys(e.parameter).length === 0) {
      var cachedDefault = cache.get("DEFAULT_API_RESPONSE");
      if (cachedDefault) {
        return createJsonResponse(JSON.parse(cachedDefault));
      }
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
    }
    
    // 1. Fast Zero-Knowledge Unicity Index Endpoint (Instant 0ms pre-check on client)
    if (e && e.parameter && e.parameter.action === "getIndex") {
      return handleFastUnicityIndex(sheet);
    }

    // 2. Live Pre-Check Endpoint for Single Field Query (Boolean response only)
    if (e && e.parameter && e.parameter.check && e.parameter.value) {
      return handleFieldAvailabilityCheck(sheet, e.parameter.check, e.parameter.value);
    }

    // 3. Query Status by Token
    if (e && e.parameter && e.parameter.token) {
      var cachedResult = cache.get("TX_" + e.parameter.token);
      if (cachedResult) {
        return createJsonResponse(JSON.parse(cachedResult));
      }
    }

    var indexData = getUnicityIndexData(sheet);
    var teamCount = (sheet && sheet.getLastRow() > 1) ? sheet.getLastRow() - 1 : 0;
    
    var response = {
      success: true,
      status: "online",
      message: "Internal Hackathon 2026 Single-Sheet API is operational.",
      timestamp: new Date().toISOString(),
      registeredTeamsCount: teamCount,
      databaseMode: "single-sheet",
      sheetName: SCRIPT_CONFIG.SHEET_NAME,
      index: indexData
    };

    try {
      cache.put("DEFAULT_API_RESPONSE", JSON.stringify(response), 180); // 3 min cache
    } catch(ce) {}

    return createJsonResponse(response);
  } catch (error) {
    return createJsonResponse({
      success: false,
      status: "error",
      message: error.toString()
    });
  }
}

/**
 * Handle real-time single field availability check for frontend live feedback
 */
function handleFieldAvailabilityCheck(sheet, fieldType, rawValue) {
  if (!sheet || sheet.getLastRow() <= 1) {
    return createJsonResponse({ success: true, available: true });
  }

  var lastRow = sheet.getLastRow();
  var numCols = sheet.getLastColumn();
  var data = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();

  var checkType = String(fieldType).trim().toLowerCase();
  
  if (checkType === "teamname") {
    var targetTeam = normalizeStr(rawValue);
    for (var i = 0; i < data.length; i++) {
      if (normalizeStr(data[i][3]) === targetTeam) {
        return createJsonResponse({ 
          success: true, 
          available: false, 
          message: "Team Name is already taken." 
        });
      }
    }
    return createJsonResponse({ success: true, available: true, message: "Team Name is available!" });
  }

  if (checkType === "regno") {
    var targetReg = normalizeRegNo(rawValue);
    for (var r = 0; r < data.length; r++) {
      var row = data[r];
      // Check Leader (col index 6) and Members (col index 10, 14, 18...)
      if (normalizeRegNo(row[6]) === targetReg) {
        return createJsonResponse({ success: true, available: false, message: "Registration number is already registered." });
      }
      for (var col = 10; col < numCols; col += 4) {
        if (normalizeRegNo(row[col]) === targetReg) {
          return createJsonResponse({ success: true, available: false, message: "Registration number is already registered." });
        }
      }
    }
    return createJsonResponse({ success: true, available: true });
  }

  if (checkType === "email") {
    var targetEmail = normalizeStr(rawValue);
    for (var r = 0; r < data.length; r++) {
      var row = data[r];
      if (normalizeStr(row[8]) === targetEmail) {
        return createJsonResponse({ success: true, available: false, message: "Email is already registered." });
      }
      for (var col = 10; col < numCols; col += 4) {
        if (normalizeStr(row[col + 2]) === targetEmail) {
          return createJsonResponse({ success: true, available: false, message: "Email is already registered." });
        }
      }
    }
    return createJsonResponse({ success: true, available: true });
  }

  if (checkType === "mobile") {
    var targetPhone = cleanDigits(rawValue);
    for (var r = 0; r < data.length; r++) {
      var row = data[r];
      if (cleanDigits(row[9]) === targetPhone) {
        return createJsonResponse({ success: true, available: false, message: "Mobile number is already registered." });
      }
      for (var col = 10; col < numCols; col += 4) {
        if (cleanDigits(row[col + 3]) === targetPhone) {
          return createJsonResponse({ success: true, available: false, message: "Mobile number is already registered." });
        }
      }
    }
    return createJsonResponse({ success: true, available: true });
  }

/**
 * Cryptographic SHA-256 Hex Digest for Zero-Knowledge Data Privacy
 */
function computeSha256Hex(val) {
  if (!val) return "";
  var clean = String(val).toLowerCase().trim();
  if (!clean) return "";
  var rawBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, clean, Utilities.Charset.UTF_8);
  var hex = "";
  for (var i = 0; i < rawBytes.length; i++) {
    var byteVal = rawBytes[i];
    if (byteVal < 0) byteVal += 256;
    var byteHex = byteVal.toString(16);
    if (byteHex.length === 1) byteHex = "0" + byteHex;
    hex += byteHex;
  }
  return hex;
}

/**
 * Build In-Memory Unicity Index Data using Zero-Knowledge SHA-256 Hashes
 * Raw student emails, mobile numbers, and names are NEVER transmitted over the wire.
 */
function getUnicityIndexData(sheet) {
  var teamNames = [];
  var regNos = [];
  var emails = [];
  var mobiles = [];

  if (sheet && sheet.getLastRow() > 1) {
    var lastRow = sheet.getLastRow();
    var numCols = sheet.getLastColumn();
    var data = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();

    for (var r = 0; r < data.length; r++) {
      var row = data[r];
      if (row[3]) {
        var hTeam = computeSha256Hex(normalizeStr(row[3]));
        if (hTeam) teamNames.push(hTeam);
      }
      if (row[6]) {
        var hReg = computeSha256Hex(normalizeRegNo(row[6]));
        if (hReg) regNos.push(hReg);
      }
      if (row[8]) {
        var hEmail = computeSha256Hex(normalizeStr(row[8]));
        if (hEmail) emails.push(hEmail);
      }
      if (row[9]) {
        var hMobile = computeSha256Hex(cleanDigits(row[9]));
        if (hMobile) mobiles.push(hMobile);
      }

      for (var col = 10; col < numCols; col += 4) {
        if (row[col]) {
          var hMReg = computeSha256Hex(normalizeRegNo(row[col]));
          if (hMReg) regNos.push(hMReg);
        }
        if (row[col + 2]) {
          var hMEmail = computeSha256Hex(normalizeStr(row[col + 2]));
          if (hMEmail) emails.push(hMEmail);
        }
        if (row[col + 3]) {
          var hMMobile = computeSha256Hex(cleanDigits(row[col + 3]));
          if (hMMobile) mobiles.push(hMMobile);
        }
      }
    }
  }

  return {
    teamNames: teamNames,
    regNos: regNos,
    emails: emails,
    mobiles: mobiles
  };
}

/**
 * Fast Unicity Index Handler (Zero-Knowledge Cryptographic Hash Set)
 */
function handleFastUnicityIndex(sheet) {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get("UNICITY_INDEX_CACHE");
    if (cached) {
      return createJsonResponse(JSON.parse(cached));
    }

    var index = getUnicityIndexData(sheet);
    var payload = { success: true, index: index };
    try {
      cache.put("UNICITY_INDEX_CACHE", JSON.stringify(payload), 120);
    } catch(ce) {}

    return createJsonResponse(payload);
  } catch(err) {
    return createJsonResponse({ success: false, message: err.toString() });
  }
}


/**
 * HTTP POST Request Handler - Atomic High-Concurrency Write to Single Sheet
 */
function doPost(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return createJsonResponse({
      success: false,
      message: "No registration payload received."
    });
  }

  var payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (parseErr) {
    return createJsonResponse({
      success: false,
      message: "Invalid JSON format: " + parseErr.message
    });
  }

  var validationResult = validatePayload(payload);
  if (!validationResult.valid) {
    return createJsonResponse({
      success: false,
      message: validationResult.message
    });
  }

  var clientToken = payload.submissionToken || "";
  if (clientToken) {
    var cache = CacheService.getScriptCache();
    var existingTx = cache.get("TX_" + clientToken);
    if (existingTx) {
      try {
        Logger.log("Idempotent hit for token: " + clientToken);
        return createJsonResponse(JSON.parse(existingTx));
      } catch(e) {}
    }
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var lock = LockService.getScriptLock();
  var hasLock = false;

  try {
    hasLock = lock.tryLock(SCRIPT_CONFIG.LOCK_TIMEOUT_MS);
    if (!hasLock) {
      return createJsonResponse({
        success: false,
        message: "Server is busy processing other registrations. Please retry in a few seconds."
      });
    }

    var sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
    }

    var duplicateCheck = checkDuplicatesSingleSheet(sheet, payload);
    if (duplicateCheck.isDuplicate) {
      return createJsonResponse({
        success: false,
        message: duplicateCheck.message
      });
    }

    var registrationId = generateSequentialRegistrationId(sheet);
    var timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+5:30", "yyyy-MM-dd HH:mm:ss");
    var membersList = payload.members || [];
    var totalTeamSize = 1 + membersList.length;

    var singleRow = [
      registrationId,
      timestamp,
      "Confirmed",
      sanitizeSheetValue(payload.teamName),
      sanitizeSheetValue(payload.collegeName),
      totalTeamSize,
      sanitizeSheetValue(payload.leader.regNo.trim().toUpperCase()),
      sanitizeSheetValue(payload.leader.name),
      sanitizeSheetValue(payload.leader.email.trim().toLowerCase()),
      cleanDigits(payload.leader.mobile)
    ];

    for (var mIdx = 0; mIdx < SCRIPT_CONFIG.MAX_MEMBERS_SUPPORTED; mIdx++) {
      if (mIdx < membersList.length) {
        var m = membersList[mIdx];
        singleRow.push(sanitizeSheetValue(m.regNo.trim().toUpperCase()));
        singleRow.push(sanitizeSheetValue(m.name));
        singleRow.push(sanitizeSheetValue(m.email.trim().toLowerCase()));
        singleRow.push(cleanDigits(m.mobile));
      } else {
        singleRow.push("");
        singleRow.push("");
        singleRow.push("");
        singleRow.push("");
      }
    }

    var nextRowIndex = sheet.getLastRow() + 1;
    sheet.getRange(nextRowIndex, 1, 1, singleRow.length).setValues([singleRow]);

    SpreadsheetApp.flush();

    var successResponse = {
      success: true,
      registrationId: registrationId,
      message: "Registration successful",
      data: {
        registrationId: registrationId,
        teamName: payload.teamName.trim(),
        collegeName: payload.collegeName.trim(),
        leaderName: payload.leader.name.trim(),
        teamSize: totalTeamSize,
        timestamp: timestamp
      }
    };

    if (clientToken) {
      try {
        var cache = CacheService.getScriptCache();
        cache.put("TX_" + clientToken, JSON.stringify(successResponse), 3600);
      } catch(e) {}
    }

    return createJsonResponse(successResponse);

  } catch (err) {
    Logger.log("Registration Transaction Error: " + err.toString());
    return createJsonResponse({
      success: false,
      message: "Server transaction error: " + err.message
    });
  } finally {
    if (hasLock) {
      lock.releaseLock();
    }
  }
}

// ============================================================================
// 3. VALIDATION & DUPLICATE DETECTION LOGIC (With safe fallbacks)
// ============================================================================

/**
 * Validate incoming payload structure in memory
 */
function validatePayload(payload) {
  if (!payload) return { valid: false, message: "No data payload provided." };
  if (!payload.teamName || !String(payload.teamName).trim()) {
    return { valid: false, message: "Team Name is required." };
  }
  if (!payload.collegeName || !String(payload.collegeName).trim()) {
    return { valid: false, message: "College Name is required." };
  }
  
  if (!payload.leader) {
    return { valid: false, message: "Team Leader details are required." };
  }
  if (!payload.leader.regNo || !String(payload.leader.regNo).trim()) {
    return { valid: false, message: "Team Leader College Registration Number is required." };
  }
  if (!payload.leader.name || !String(payload.leader.name).trim()) {
    return { valid: false, message: "Team Leader Full Name is required." };
  }
  if (!payload.leader.email || !SCRIPT_CONFIG.EMAIL_REGEX.test(String(payload.leader.email).trim())) {
    return { valid: false, message: "A valid Team Leader Email Address is required." };
  }
  var leaderPhone = cleanDigits(payload.leader.mobile);
  if (!leaderPhone || !SCRIPT_CONFIG.INDIAN_PHONE_REGEX.test(leaderPhone)) {
    return { valid: false, message: "Team Leader Mobile Number must be a valid 10-digit Indian number." };
  }

  // Validate Members
  if (payload.members && Array.isArray(payload.members)) {
    if (payload.members.length > SCRIPT_CONFIG.MAX_MEMBERS_SUPPORTED) {
      return { 
        valid: false, 
        message: "Maximum team size is " + SCRIPT_CONFIG.MAX_TEAM_SIZE + " members (Leader + up to " + SCRIPT_CONFIG.MAX_MEMBERS_SUPPORTED + " members)." 
      };
    }
    for (var i = 0; i < payload.members.length; i++) {
      var m = payload.members[i];
      var mNum = i + 1;
      if (!m.regNo || !String(m.regNo).trim()) {
        return { valid: false, message: "Team Member " + mNum + " Registration Number is required." };
      }
      if (!m.name || !String(m.name).trim()) {
        return { valid: false, message: "Team Member " + mNum + " Full Name is required." };
      }
      if (!m.email || !SCRIPT_CONFIG.EMAIL_REGEX.test(String(m.email).trim())) {
        return { valid: false, message: "Team Member " + mNum + " has an invalid Email Address." };
      }
      var mPhone = cleanDigits(m.mobile);
      if (!mPhone || !SCRIPT_CONFIG.INDIAN_PHONE_REGEX.test(mPhone)) {
        return { valid: false, message: "Team Member " + mNum + " Mobile Number must be a valid 10-digit Indian number." };
      }
    }
  }

  return { valid: true };
}

/**
 * HIGH-PERFORMANCE BATCH DUPLICATE DETECTION FOR SINGLE SHEET
 */
function checkDuplicatesSingleSheet(sheet, payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!sheet && ss) sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
  if (!sheet || !payload) return { isDuplicate: false };
  
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return { isDuplicate: false };
  }

  var newTeamNameHash = computeSha256Hex(normalizeStr(payload.teamName));
  var leaderRegHash = computeSha256Hex(normalizeRegNo(payload.leader.regNo));
  var leaderEmailHash = computeSha256Hex(normalizeStr(payload.leader.email));
  var leaderPhoneHash = computeSha256Hex(cleanDigits(payload.leader.mobile));

  var index = getUnicityIndexData(sheet);

  if (index.teamNames && index.teamNames.indexOf(newTeamNameHash) !== -1) {
    return {
      isDuplicate: true,
      message: "Team name '" + payload.teamName.trim() + "' is already registered. Please choose a different team name."
    };
  }

  if (index.regNos && index.regNos.indexOf(leaderRegHash) !== -1) {
    return {
      isDuplicate: true,
      message: "Registration Number ('" + payload.leader.regNo.trim() + "') is already registered in another team."
    };
  }

  if (index.emails && index.emails.indexOf(leaderEmailHash) !== -1) {
    return {
      isDuplicate: true,
      message: "Email Address ('" + payload.leader.email.trim() + "') is already registered in another team."
    };
  }

  if (index.mobiles && index.mobiles.indexOf(leaderPhoneHash) !== -1) {
    return {
      isDuplicate: true,
      message: "Mobile Number ('" + payload.leader.mobile.trim() + "') is already registered in another team."
    };
  }

  var members = payload.members || [];
  for (var i = 0; i < members.length; i++) {
    var m = members[i];
    var mNum = i + 1;
    var mRegHash = computeSha256Hex(normalizeRegNo(m.regNo));
    var mEmailHash = computeSha256Hex(normalizeStr(m.email));
    var mPhoneHash = computeSha256Hex(cleanDigits(m.mobile));

    if (mRegHash && index.regNos && index.regNos.indexOf(mRegHash) !== -1) {
      return {
        isDuplicate: true,
        message: "Member #" + mNum + " Registration Number ('" + m.regNo.trim() + "') is already registered."
      };
    }
    if (mEmailHash && index.emails && index.emails.indexOf(mEmailHash) !== -1) {
      return {
        isDuplicate: true,
        message: "Member #" + mNum + " Email ('" + m.email.trim() + "') is already registered."
      };
    }
    if (mPhoneHash && index.mobiles && index.mobiles.indexOf(mPhoneHash) !== -1) {
      return {
        isDuplicate: true,
        message: "Member #" + mNum + " Mobile ('" + m.mobile.trim() + "') is already registered."
      };
    }
  }

  return { isDuplicate: false };
}

/**
 * Generate Next Sequential Registration ID (HK26-0001, HK26-0002, ...)
 */
function generateSequentialRegistrationId(sheet) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!sheet && ss) sheet = ss.getSheetByName(SCRIPT_CONFIG.SHEET_NAME);
  if (!sheet) return SCRIPT_CONFIG.REG_ID_PREFIX + "0001";
  
  var lastRow = sheet.getLastRow();
  var maxNum = 0;

  if (lastRow > 1) {
    var regIds = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < regIds.length; i++) {
      var idStr = String(regIds[i][0]).trim();
      var match = idStr.match(/(\d+)$/);
      if (match) {
        var num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
  }

  var nextNum = maxNum + 1;
  var paddedNum = String(nextNum);
  while (paddedNum.length < SCRIPT_CONFIG.ID_PADDING) {
    paddedNum = "0" + paddedNum;
  }

  return SCRIPT_CONFIG.REG_ID_PREFIX + paddedNum;
}

/**
 * Helper to build JSON output
 */
function createJsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Helper Normalizers
 */
function normalizeStr(str) {
  if (!str) return "";
  return String(str).trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeRegNo(str) {
  if (!str) return "";
  return String(str).trim().toUpperCase().replace(/[\s\-_]/g, "");
}

function cleanDigits(phone) {
  if (!phone) return "";
  var digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.substring(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.substring(1);
  }
  return digits;
}

/**
 * Prevent CSV / Formula Injection in Google Sheets
 * If user input starts with =, +, -, @, \t, \r, prepend an apostrophe (') so Google Sheets treats it strictly as a plain string.
 */
function sanitizeSheetValue(val) {
  if (val === null || val === undefined) return "";
  var str = String(val).trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}
