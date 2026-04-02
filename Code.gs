/**
 * LabDigital v3 — Google Apps Script (Enhanced)
 * Deploy as Web App (Execute as Me, Anyone can access)
 * 
 * SPREADSHEET: https://docs.google.com/spreadsheets/d/1kAkdMV_Z36lZCouHy6CLVq-0RsWvjVgFCAlOr_xAL98
 * 
 * Supports: READ (doGet), ADD / UPDATE / DELETE (doPost)
 */

const SS_ID = '1kAkdMV_Z36lZCouHy6CLVq-0RsWvjVgFCAlOr_xAL98';

const SHEET_HEADERS = {
  instrumen: ['ID','Waktu Mulai','Instrumen','Unit','No. Seri','Analis','Waktu Selesai','Tujuan','Suhu Operasional','Kondisi Akhir','Catatan','Dicatat Oleh','FormData','Timestamp'],
  suhu:      ['ID','Tanggal','Sesi','Ruangan','RuanganId','Suhu (°C)','Kelembaban (%)','Status','Petugas','Tindakan','Catatan','Dicatat Oleh','Timestamp'],
  jobdesk:   ['ID','Tanggal','Analis','No. Sampel','Parameter','Prioritas','Deadline','Status','Catatan','Dibuat Oleh','Timestamp'],
  sampel:    ['ID','No. Sampel','Tanggal','Jenis','Requester','Telepon','Email','Alamat','Jumlah','Volume','Suhu Masuk','Parameter','Kondisi Wadah','Kondisi Sampel','Preservasi','Penerima','Target','Status','Catatan','Dicatat Oleh','Timestamp'],
};

// ─── GET: Read data from sheets ───────────────────────────
function doGet(e) {
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);

  try {
    const action = (e && e.parameter && e.parameter.action) || 'status';
    const module = (e && e.parameter && e.parameter.module) || '';

    if (action === 'status') {
      output.setContent(JSON.stringify({
        status: 'LabDigital Apps Script is running',
        sheets: Object.keys(SHEET_HEADERS),
        timestamp: new Date().toISOString(),
      }));
      return output;
    }

    if (action === 'read') {
      if (module && SHEET_HEADERS[module]) {
        // Read single module
        const data = readSheetData(module);
        output.setContent(JSON.stringify({ success: true, module: module, data: data }));
      } else {
        // Read all modules
        const allData = {};
        Object.keys(SHEET_HEADERS).forEach(function(mod) {
          allData[mod] = readSheetData(mod);
        });
        output.setContent(JSON.stringify({ success: true, data: allData }));
      }
      return output;
    }

    output.setContent(JSON.stringify({ error: 'Unknown action: ' + action }));
  } catch (err) {
    output.setContent(JSON.stringify({ error: err.toString() }));
  }
  return output;
}

function readSheetData(module) {
  const ss = SpreadsheetApp.openById(SS_ID);
  const name = module.charAt(0).toUpperCase() + module.slice(1);
  const sheet = ss.getSheetByName(name);
  if (!sheet) return [];

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return []; // Only header or empty

  const lastCol = sheet.getLastColumn();
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const dataRange = sheet.getRange(2, 1, lastRow - 1, lastCol);
  const rows = dataRange.getValues();

  return rows.map(function(row) {
    var obj = {};
    headers.forEach(function(header, idx) {
      obj[header] = row[idx];
    });
    return obj;
  });
}

// ─── POST: Add, Update, Delete ────────────────────────────
function doPost(e) {
  const cors = ContentService.createTextOutput();
  cors.setMimeType(ContentService.MimeType.JSON);

  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action || 'add';
    const module = payload.module;
    const row = payload.row;
    const id = payload.id;

    if (!SHEET_HEADERS[module]) {
      cors.setContent(JSON.stringify({ error: 'Unknown module: ' + module }));
      return cors;
    }

    const ss = SpreadsheetApp.openById(SS_ID);
    const name = module.charAt(0).toUpperCase() + module.slice(1);
    var sheet = ss.getSheetByName(name);

    // Auto-create sheet with headers if it doesn't exist
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(SHEET_HEADERS[module]);
      var header = sheet.getRange(1, 1, 1, SHEET_HEADERS[module].length);
      header.setBackground('#D0021B').setFontColor('#FFFFFF').setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    if (action === 'add') {
      var rowWithTimestamp = row.slice();
      rowWithTimestamp.push(new Date().toLocaleString('id-ID'));
      sheet.appendRow(rowWithTimestamp);
      sheet.autoResizeColumns(1, sheet.getLastColumn());
      cors.setContent(JSON.stringify({ success: true, action: 'add', sheet: name }));
    }
    else if (action === 'update') {
      if (!id) {
        cors.setContent(JSON.stringify({ error: 'Missing id for update' }));
        return cors;
      }
      var found = findRowById(sheet, id);
      if (found > 0) {
        // Update the row data
        for (var i = 0; i < row.length; i++) {
          sheet.getRange(found, i + 1).setValue(row[i]);
        }
        // Update timestamp in last column
        sheet.getRange(found, row.length + 1).setValue(new Date().toLocaleString('id-ID'));
        cors.setContent(JSON.stringify({ success: true, action: 'update', sheet: name, row: found }));
      } else {
        cors.setContent(JSON.stringify({ error: 'ID not found: ' + id }));
      }
    }
    else if (action === 'delete') {
      if (!id) {
        cors.setContent(JSON.stringify({ error: 'Missing id for delete' }));
        return cors;
      }
      var foundRow = findRowById(sheet, id);
      if (foundRow > 0) {
        sheet.deleteRow(foundRow);
        cors.setContent(JSON.stringify({ success: true, action: 'delete', sheet: name, row: foundRow }));
      } else {
        cors.setContent(JSON.stringify({ error: 'ID not found: ' + id }));
      }
    }
    else {
      cors.setContent(JSON.stringify({ error: 'Unknown action: ' + action }));
    }
  } catch (err) {
    cors.setContent(JSON.stringify({ error: err.toString() }));
  }
  return cors;
}

function findRowById(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(1, 1, lastRow, 1).getValues();
  for (var i = 1; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 1; // 1-indexed, skip header
  }
  return -1;
}

// Utility: Initialize all sheets manually
function initSheets() {
  const ss = SpreadsheetApp.openById(SS_ID);
  Object.entries(SHEET_HEADERS).forEach(function(entry) {
    var mod = entry[0], headers = entry[1];
    var name = mod.charAt(0).toUpperCase() + mod.slice(1);
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(headers);
      var hdr = sheet.getRange(1, 1, 1, headers.length);
      hdr.setBackground('#D0021B').setFontColor('#FFFFFF').setFontWeight('bold');
      sheet.setFrozenRows(1);
      Logger.log('Created sheet: ' + name);
    } else {
      Logger.log('Sheet already exists: ' + name);
    }
  });
}
