/**
 * instrument-forms.js — LabDigital v3
 * Instrument-specific form generators for each instrument type
 */

// ─── Helpers ───────────────────────────────
function getAutoDateTime() {
  const n = new Date();
  const tz = n.getTimezoneOffset();
  const local = new Date(n.getTime() - tz * 60000);
  return { today: local.toISOString().slice(0, 10), now: local.toISOString().slice(0, 16) };
}

function imUnitField(ins) {
  if (ins.units && ins.units.length > 1) {
    const opts = ins.units.map(u => `<option value="${u}">${u}</option>`).join('');
    return `<div class="form-group"><label>Instrument (Unit) <span class="req">*</span></label><select id="im-unit" required><option value="">-- Pilih --</option>${opts}</select></div>`;
  }
  const v = ins.units?.[0] || ins.noSeri || '';
  return `<input type="hidden" id="im-unit" value="${v}"><div class="form-group"><label>Instrument</label><input type="text" value="${escHtml(ins.lamrd || ins.noSeri || '')}" readonly class="readonly-input"/></div>`;
}

function imCommon(pfSampel, pfAnalis) {
  const dt = getAutoDateTime();
  return `
    <div class="form-divider full-width">📋 Record Info</div>
    <div class="form-group"><label>Analyst <span class="req">*</span></label><input type="text" id="im-analyst" value="${escHtml(pfAnalis || currentUser?.name || '')}" required readonly class="readonly-input"/></div>
    <div class="form-group"><label>Timestamp</label><input type="datetime-local" id="im-timestamp" value="${dt.now}" readonly class="readonly-input"/></div>
    <div class="form-group"><label>Sample ID</label><input type="text" id="im-sampel" placeholder="SMP/2603/0001" value="${escHtml(pfSampel || '')}"/></div>
    <div class="form-group full-width"><label>Remarks</label><textarea id="im-remarks" rows="2" placeholder="Catatan tambahan…"></textarea></div>`;
}

function calcStdDev(arr) {
  const n = arr.length; if (n < 2) return 0;
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  return Math.sqrt(arr.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (n - 1));
}

function calcBalanceStdDev(stdType) {
  const vals = [1, 2, 3].map(i => parseFloat(document.getElementById(`im-std${stdType}-${i}`)?.value)).filter(v => !isNaN(v));
  const out = document.getElementById(`im-std${stdType}-sd`);
  if (out) out.value = vals.length >= 2 ? calcStdDev(vals).toFixed(6) : '';
}

function togglePHCSection() {
  const isPH = document.querySelector('input[name="phcType"]:checked')?.value === 'ph';
  const p = document.getElementById('phSection'), c = document.getElementById('condSection');
  if (p) p.style.display = isPH ? '' : 'none';
  if (c) c.style.display = isPH ? 'none' : '';
}

// ─── NMR ───────────────────────────────────
function formFieldsNMR(ins) {
  const dt = getAutoDateTime();
  return `
    <div class="form-divider full-width">🧲 NMR Measurement</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Date <span class="req">*</span></label><input type="date" id="im-date" value="${dt.today}" required/></div>
    <div class="form-group"><label>Parameter Pengujian <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter yang diuji"/></div>
    <div class="form-group"><label>Deviation SFC Low</label><input type="number" id="im-dev-low" step="0.001" placeholder="0.000"/></div>
    <div class="form-group"><label>Deviation SFC Middle</label><input type="number" id="im-dev-mid" step="0.001" placeholder="0.000"/></div>
    <div class="form-group"><label>Deviation SFC High</label><input type="number" id="im-dev-high" step="0.001" placeholder="0.000"/></div>
    <div class="form-group full-width"><label>Magnetic-field Ramp Rate of Droplet Size Distribution</label><input type="text" id="im-mag-ramp" placeholder="Ramp rate value"/></div>`;
}

// ─── HPLC ──────────────────────────────────
function formFieldsHPLC(ins) {
  const dt = getAutoDateTime();
  return `
    <div class="form-divider full-width">🔩 HPLC Parameters</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Date <span class="req">*</span></label><input type="date" id="im-date" value="${dt.today}" required/></div>
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter pengujian"/></div>
    <div class="form-group"><label>Column</label><input type="text" id="im-column" placeholder="Nama/tipe kolom"/></div>
    <div class="form-group"><label>Mobile Phase (A) %</label><input type="number" id="im-mp-a" step="0.1" min="0" max="100" placeholder="%"/></div>
    <div class="form-group"><label>Mobile Phase (B) %</label><input type="number" id="im-mp-b" step="0.1" min="0" max="100" placeholder="%"/></div>
    <div class="form-group"><label>Flow Rate (mL/min)</label><input type="number" id="im-flow-rate" step="0.01" placeholder="mL/min"/></div>
    <div class="form-group"><label>Column Oven (T °C)</label><input type="number" id="im-col-oven" step="0.1" placeholder="°C"/></div>
    <div class="form-group"><label>Detector</label><select id="im-detector"><option value="UV">UV</option><option value="RID">RID</option></select></div>
    <div class="form-group"><label>Wavelength (nm)</label><input type="number" id="im-wavelength" step="0.1" placeholder="nm"/></div>
    <div class="form-group"><label>Pressure Pump Before (kgf/cm²)</label><input type="number" id="im-pressure-before" step="0.01" placeholder="kgf/cm²"/></div>
    <div class="form-group"><label>Pressure Pump After (kgf/cm²)</label><input type="number" id="im-pressure-after" step="0.01" placeholder="kgf/cm²"/></div>
    <div class="form-group"><label>Baseline Check</label><select id="im-baseline"><option value="Pass">Pass</option><option value="Failed">Failed</option></select></div>
    <div class="form-group"><label>Noise</label><input type="number" id="im-noise" step="0.001" placeholder="Noise"/></div>
    <div class="form-group"><label>Drift</label><input type="number" id="im-drift" step="0.001" placeholder="Drift"/></div>`;
}

// ─── Spektrofotometer UV-Vis ───────────────
function formFieldsUVVis(ins) {
  const dt = getAutoDateTime();
  return `
    <div class="form-divider full-width">🌐 Spektrofotometer UV-Vis</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter pengujian"/></div>
    <div class="form-group"><label>Start Time</label><input type="datetime-local" id="im-start-time" value="${dt.now}"/></div>
    <div class="form-group"><label>Finish Time</label><input type="datetime-local" id="im-finish-time"/></div>
    <div class="form-group"><label>D2 Lamp (h)</label><input type="number" id="im-d2-lamp" step="0.1" placeholder="Hours"/></div>
    <div class="form-group"><label>WI Lamp (h)</label><input type="number" id="im-wi-lamp" step="0.1" placeholder="Hours"/></div>
    <div class="form-group"><label>Initialization</label><select id="im-initialization"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── Oven & Incubator ─────────────────────
function formFieldsOvenIncubator(ins) {
  return `
    <div class="form-divider full-width">${ins.icon} ${escHtml(ins.name)}</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter pengujian"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-group"><label>Temperature Setting (°C)</label><input type="number" id="im-temp-setting" step="0.1" placeholder="°C"/></div>
    <div class="form-group"><label>Temperature Actual (°C)</label><input type="number" id="im-temp-actual" step="0.1" placeholder="°C"/></div>`;
}

// ─── Lovibond ─────────────────────────────
function formFieldsLovibond(ins) {
  return `
    <div class="form-divider full-width">🎨 Lovibond (Colorimeter)</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter pengujian"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── Hotplate ─────────────────────────────
function formFieldsHotplate(ins) {
  return `
    <div class="form-divider full-width">♨️ Hotplate Stirrer</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter pengujian"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── Analytical Balance ───────────────────
function formFieldsBalance(ins) {
  return `
    <div class="form-divider full-width">⚖️ Analytical Balance</div>
    ${imUnitField(ins)}
    <div class="form-group full-width"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter pengujian"/></div>
    <div class="form-section-sub full-width">📐 Standar 10 g <span class="req">*</span></div>
    <div class="form-group"><label>Penimbangan 1 (g)</label><input type="number" id="im-std10-1" step="0.0001" placeholder="gram" required oninput="calcBalanceStdDev('10')"/></div>
    <div class="form-group"><label>Penimbangan 2 (g)</label><input type="number" id="im-std10-2" step="0.0001" placeholder="gram" required oninput="calcBalanceStdDev('10')"/></div>
    <div class="form-group"><label>Penimbangan 3 (g)</label><input type="number" id="im-std10-3" step="0.0001" placeholder="gram" required oninput="calcBalanceStdDev('10')"/></div>
    <div class="form-group"><label>Simpangan Baku (10g)</label><input type="text" id="im-std10-sd" readonly class="readonly-input std-dev-out" placeholder="Auto"/></div>
    <div class="form-section-sub full-width">📐 Standar 200 g <span class="req">*</span></div>
    <div class="form-group"><label>Penimbangan 1 (g)</label><input type="number" id="im-std200-1" step="0.0001" placeholder="gram" required oninput="calcBalanceStdDev('200')"/></div>
    <div class="form-group"><label>Penimbangan 2 (g)</label><input type="number" id="im-std200-2" step="0.0001" placeholder="gram" required oninput="calcBalanceStdDev('200')"/></div>
    <div class="form-group"><label>Penimbangan 3 (g)</label><input type="number" id="im-std200-3" step="0.0001" placeholder="gram" required oninput="calcBalanceStdDev('200')"/></div>
    <div class="form-group"><label>Simpangan Baku (200g)</label><input type="text" id="im-std200-sd" readonly class="readonly-input std-dev-out" placeholder="Auto"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── pH Meter & Conductometer ─────────────
function formFieldsPHConductometer(ins) {
  return `
    <div class="form-divider full-width">⚡ pH Meter & Conductometer</div>
    ${imUnitField(ins)}
    <div class="form-group full-width">
      <label>Jenis Penggunaan <span class="req">*</span></label>
      <div class="toggle-group">
        <label class="toggle-option"><input type="radio" name="phcType" value="ph" checked onchange="togglePHCSection()"> <span>pH Meter</span></label>
        <label class="toggle-option"><input type="radio" name="phcType" value="cond" onchange="togglePHCSection()"> <span>Conductometer</span></label>
      </div>
    </div>
    <div id="phSection" class="full-width">
      <div class="form-section-sub full-width">🔬 Calibration of pH</div>
      <div class="form-grid-inner">
        <div class="form-group"><label>pH 4</label><input type="number" id="im-cal-ph4" step="0.01" placeholder="pH 4"/></div>
        <div class="form-group"><label>pH 7</label><input type="number" id="im-cal-ph7" step="0.01" placeholder="pH 7"/></div>
        <div class="form-group"><label>pH 10</label><input type="number" id="im-cal-ph10" step="0.01" placeholder="pH 10"/></div>
      </div>
      <div class="form-section-sub full-width">⚡ mV of pH</div>
      <div class="form-grid-inner">
        <div class="form-group"><label>mV pH 4</label><input type="number" id="im-mv-ph4" step="0.1" placeholder="mV"/></div>
        <div class="form-group"><label>mV pH 7</label><input type="number" id="im-mv-ph7" step="0.1" placeholder="mV"/></div>
        <div class="form-group"><label>mV pH 10</label><input type="number" id="im-mv-ph10" step="0.1" placeholder="mV"/></div>
      </div>
      <div class="form-grid-inner">
        <div class="form-group"><label>Slope (%)</label><input type="number" id="im-slope" step="0.1" placeholder="%"/></div>
      </div>
    </div>
    <div id="condSection" class="full-width" style="display:none;">
      <div class="form-section-sub full-width">🔬 Calibration of Conductivity (147 µS/cm)</div>
      <div class="form-grid-inner">
        <div class="form-group"><label>Ulangan 1</label><input type="number" id="im-cond-1" step="0.01" placeholder="µS/cm"/></div>
        <div class="form-group"><label>Ulangan 2</label><input type="number" id="im-cond-2" step="0.01" placeholder="µS/cm"/></div>
        <div class="form-group"><label>Ulangan 3</label><input type="number" id="im-cond-3" step="0.01" placeholder="µS/cm"/></div>
      </div>
    </div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-section-sub full-width">📊 Result (3× Ulangan)</div>
    <div class="form-group"><label>Result 1</label><input type="number" id="im-result-1" step="0.001" placeholder="Result 1"/></div>
    <div class="form-group"><label>Result 2</label><input type="number" id="im-result-2" step="0.001" placeholder="Result 2"/></div>
    <div class="form-group"><label>Result 3</label><input type="number" id="im-result-3" step="0.001" placeholder="Result 3"/></div>`;
}

// ─── GC Shimadzu 2010 Plus ────────────────
function formFieldsGCShimadzu(ins) {
  return `
    <div class="form-divider full-width">🔬 GC Shimadzu 2010 Plus</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-group"><label>Column</label><input type="text" id="im-column" placeholder="Tipe kolom"/></div>
    <div class="form-group"><label>System Check FID</label><select id="im-fid-check"><option value="Pass">Pass</option><option value="Failed">Failed</option></select></div>
    <div class="form-group"><label>Glass Insert Split</label><input type="text" id="im-glass-split" placeholder="Kondisi"/></div>
    <div class="form-group"><label>Glass Insert Splitless</label><input type="text" id="im-glass-splitless" placeholder="Kondisi"/></div>
    <div class="form-group"><label>Septum Non High Temperature</label><input type="text" id="im-septum-normal" placeholder="Kondisi"/></div>
    <div class="form-group"><label>Septum High Temperature</label><input type="text" id="im-septum-ht" placeholder="Kondisi"/></div>`;
}

// ─── GC Agilent 8890 ─────────────────────
function formFieldsGCAgilent(ins) {
  return `
    <div class="form-divider full-width">🔭 GC Agilent 8890</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-group"><label>Column</label><input type="text" id="im-column" placeholder="Tipe kolom"/></div>
    <div class="form-group"><label>Base Peak</label><select id="im-base-peak"><option value="69 m/z">69 m/z</option><option value="219 m/z">219 m/z</option></select></div>
    <div class="form-group"><label>Base Peak Status</label><select id="im-base-peak-status"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-group"><label>EM Volts (max 2500)</label><input type="number" id="im-em-volts" max="2500" step="1" placeholder="Max 2500"/></div>
    <div class="form-group"><label>EM Volts Status</label><select id="im-em-status"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-section-sub full-width">📊 Ratio of Mass</div>
    <div class="form-group"><label>70/69 m/z <small>(0.5–1.6%)</small></label><input type="number" id="im-ratio-70-69" step="0.01" placeholder="%"/></div>
    <div class="form-group"><label>220/219 m/z <small>(3.2–5.4%)</small></label><input type="number" id="im-ratio-220-219" step="0.01" placeholder="%"/></div>
    <div class="form-group"><label>503/502 m/z <small>(7.9–12.3%)</small></label><input type="number" id="im-ratio-503-502" step="0.01" placeholder="%"/></div>
    <div class="form-group"><label>18/69 m/z <small>(<20%)</small></label><input type="number" id="im-ratio-18-69" step="0.01" placeholder="%"/></div>
    <div class="form-group"><label>28/69 m/z <small>(<10%)</small></label><input type="number" id="im-ratio-28-69" step="0.01" placeholder="%"/></div>
    <div class="form-group"><label>Glass Insert</label><select id="im-glass-insert"><option value="Split">Split</option><option value="Splitless">Splitless</option></select></div>
    <div class="form-group"><label>Septum</label><input type="text" id="im-septum" placeholder="Kondisi septum"/></div>`;
}

// ─── aW-Meter ─────────────────────────────
function formFieldsAWMeter(ins) {
  return `
    <div class="form-divider full-width">💧 aW-Meter</div>
    ${imUnitField(ins)}
    <div class="form-group full-width"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-section-sub full-width">📐 Standard SAL-T 11%</div>
    <div class="form-group"><label>Ulangan 1</label><input type="number" id="im-salt11-1" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Ulangan 2</label><input type="number" id="im-salt11-2" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Ulangan 3</label><input type="number" id="im-salt11-3" step="0.001" placeholder="aW"/></div>
    <div class="form-section-sub full-width">📐 Standard SAL-T 58%</div>
    <div class="form-group"><label>Ulangan 1</label><input type="number" id="im-salt58-1" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Ulangan 2</label><input type="number" id="im-salt58-2" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Ulangan 3</label><input type="number" id="im-salt58-3" step="0.001" placeholder="aW"/></div>
    <div class="form-section-sub full-width">📐 Standard SAL-T 97%</div>
    <div class="form-group"><label>Ulangan 1</label><input type="number" id="im-salt97-1" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Ulangan 2</label><input type="number" id="im-salt97-2" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Ulangan 3</label><input type="number" id="im-salt97-3" step="0.001" placeholder="aW"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── Dropping Point ───────────────────────
function formFieldsDroppingPoint(ins) {
  return `
    <div class="form-divider full-width">🫧 Dropping Point</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── Abbemart ─────────────────────────────
function formFieldsAbbemart(ins) {
  return `
    <div class="form-divider full-width">🔍 Abbemart Refractometer</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-group"><label>Value</label><input type="number" id="im-value" step="0.0001" placeholder="Refractive index"/></div>
    <div class="form-group"><label>Temperature (°C)</label><input type="number" id="im-temperature" step="0.1" placeholder="°C"/></div>`;
}

// ─── Waterbath ─────────────────────────────
function formFieldsWaterbath(ins) {
  return `
    <div class="form-divider full-width">🌊 Waterbath</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-group"><label>Instrument Performance</label><select id="im-performance"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-group"><label>Temperature Setting (°C)</label><input type="number" id="im-temp-setting" step="0.1" placeholder="°C"/></div>
    <div class="form-group"><label>Temperature Actual (°C)</label><input type="number" id="im-temp-actual" step="0.1" placeholder="°C"/></div>`;
}

// ─── Fumehood ─────────────────────────────
function formFieldsFumehood(ins) {
  return `
    <div class="form-divider full-width">🌬️ Fumehood</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter <span class="req">*</span></label><input type="text" id="im-parameter" required placeholder="Parameter"/></div>
    <div class="form-group"><label>Unit</label><select id="im-fh-unit"><option value="Besar">Besar</option><option value="Kecil">Kecil</option></select></div>
    <div class="form-group"><label>Airflow Control</label><select id="im-airflow"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-group"><label>Lamp</label><select id="im-lamp"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>
    <div class="form-group"><label>Water</label><select id="im-water"><option value="OK">OK</option><option value="Not OK">Not OK</option></select></div>`;
}

// ─── DISPATCHER ───────────────────────────
function getSpecificFormFields(instrId, ins) {
  switch (instrId) {
    case 'NMR':  return formFieldsNMR(ins);
    case 'HPLC': return formFieldsHPLC(ins);
    case 'UV':   return formFieldsUVVis(ins);
    case 'OVN': case 'INC': return formFieldsOvenIncubator(ins);
    case 'LOV':  return formFieldsLovibond(ins);
    case 'HOT':  return formFieldsHotplate(ins);
    case 'BAL':  return formFieldsBalance(ins);
    case 'PHM':  return formFieldsPHConductometer(ins);
    case 'GCS':  return formFieldsGCShimadzu(ins);
    case 'GCA':  return formFieldsGCAgilent(ins);
    case 'AWM':  return formFieldsAWMeter(ins);
    case 'DROP': return formFieldsDroppingPoint(ins);
    case 'ABBR': return formFieldsAbbemart(ins);
    case 'WB':   return formFieldsWaterbath(ins);
    case 'FH':   return formFieldsFumehood(ins);
    default:     return formFieldsGeneric(ins);
  }
}

function formFieldsGeneric(ins) {
  const dt = getAutoDateTime();
  return `
    <div class="form-divider full-width">${ins.icon} ${escHtml(ins.name)}</div>
    ${imUnitField(ins)}
    <div class="form-group"><label>Parameter</label><input type="text" id="im-parameter" placeholder="Parameter"/></div>
    <div class="form-group"><label>Waktu Mulai</label><input type="datetime-local" id="im-start-time" value="${dt.now}"/></div>
    <div class="form-group"><label>Waktu Selesai</label><input type="datetime-local" id="im-finish-time"/></div>
    <div class="form-group"><label>Tujuan <span class="req">*</span></label><input type="text" id="im-tujuan" required placeholder="Tujuan penggunaan"/></div>
    <div class="form-group"><label>Kondisi Akhir</label><select id="im-kondisi"><option>Baik</option><option>Ada Gangguan Minor</option><option>Rusak / Perlu Perbaikan</option></select></div>`;
}

// ─── DATA COLLECTORS ──────────────────────
function collectSpecificData(instrId) {
  const gv = id => document.getElementById(id)?.value || '';
  switch (instrId) {
    case 'NMR': return { date: gv('im-date'), parameter: gv('im-parameter'), devLow: gv('im-dev-low'), devMid: gv('im-dev-mid'), devHigh: gv('im-dev-high'), magRampRate: gv('im-mag-ramp') };
    case 'HPLC': return { date: gv('im-date'), parameter: gv('im-parameter'), column: gv('im-column'), mpA: gv('im-mp-a'), mpB: gv('im-mp-b'), flowRate: gv('im-flow-rate'), colOven: gv('im-col-oven'), detector: gv('im-detector'), wavelength: gv('im-wavelength'), pressureBefore: gv('im-pressure-before'), pressureAfter: gv('im-pressure-after'), baseline: gv('im-baseline'), noise: gv('im-noise'), drift: gv('im-drift') };
    case 'UV': return { parameter: gv('im-parameter'), startTime: gv('im-start-time'), finishTime: gv('im-finish-time'), d2Lamp: gv('im-d2-lamp'), wiLamp: gv('im-wi-lamp'), initialization: gv('im-initialization') };
    case 'OVN': case 'INC': return { parameter: gv('im-parameter'), performance: gv('im-performance'), tempSetting: gv('im-temp-setting'), tempActual: gv('im-temp-actual') };
    case 'LOV': return { parameter: gv('im-parameter'), performance: gv('im-performance') };
    case 'HOT': return { parameter: gv('im-parameter'), performance: gv('im-performance') };
    case 'BAL': return { parameter: gv('im-parameter'), std10_1: gv('im-std10-1'), std10_2: gv('im-std10-2'), std10_3: gv('im-std10-3'), std10_sd: gv('im-std10-sd'), std200_1: gv('im-std200-1'), std200_2: gv('im-std200-2'), std200_3: gv('im-std200-3'), std200_sd: gv('im-std200-sd'), performance: gv('im-performance') };
    case 'PHM': {
      const type = document.querySelector('input[name="phcType"]:checked')?.value || 'ph';
      const base = { type, performance: gv('im-performance'), result1: gv('im-result-1'), result2: gv('im-result-2'), result3: gv('im-result-3') };
      if (type === 'ph') Object.assign(base, { calPH4: gv('im-cal-ph4'), calPH7: gv('im-cal-ph7'), calPH10: gv('im-cal-ph10'), mvPH4: gv('im-mv-ph4'), mvPH7: gv('im-mv-ph7'), mvPH10: gv('im-mv-ph10'), slope: gv('im-slope') });
      else Object.assign(base, { cond1: gv('im-cond-1'), cond2: gv('im-cond-2'), cond3: gv('im-cond-3') });
      return base;
    }
    case 'GCS': return { parameter: gv('im-parameter'), column: gv('im-column'), fidCheck: gv('im-fid-check'), glassSplit: gv('im-glass-split'), glassSplitless: gv('im-glass-splitless'), septumNormal: gv('im-septum-normal'), septumHT: gv('im-septum-ht') };
    case 'GCA': return { parameter: gv('im-parameter'), column: gv('im-column'), basePeak: gv('im-base-peak'), basePeakStatus: gv('im-base-peak-status'), emVolts: gv('im-em-volts'), emStatus: gv('im-em-status'), ratio70_69: gv('im-ratio-70-69'), ratio220_219: gv('im-ratio-220-219'), ratio503_502: gv('im-ratio-503-502'), ratio18_69: gv('im-ratio-18-69'), ratio28_69: gv('im-ratio-28-69'), glassInsert: gv('im-glass-insert'), septum: gv('im-septum') };
    case 'AWM': return { parameter: gv('im-parameter'), salt11_1: gv('im-salt11-1'), salt11_2: gv('im-salt11-2'), salt11_3: gv('im-salt11-3'), salt58_1: gv('im-salt58-1'), salt58_2: gv('im-salt58-2'), salt58_3: gv('im-salt58-3'), salt97_1: gv('im-salt97-1'), salt97_2: gv('im-salt97-2'), salt97_3: gv('im-salt97-3'), performance: gv('im-performance') };
    case 'DROP': return { parameter: gv('im-parameter'), performance: gv('im-performance') };
    case 'ABBR': return { parameter: gv('im-parameter'), value: gv('im-value'), temperature: gv('im-temperature') };
    case 'WB': return { parameter: gv('im-parameter'), performance: gv('im-performance'), tempSetting: gv('im-temp-setting'), tempActual: gv('im-temp-actual') };
    case 'FH': return { parameter: gv('im-parameter'), fhUnit: gv('im-fh-unit'), airflow: gv('im-airflow'), lamp: gv('im-lamp'), water: gv('im-water') };
    default: return { parameter: gv('im-parameter'), startTime: gv('im-start-time'), finishTime: gv('im-finish-time'), tujuan: gv('im-tujuan'), kondisi: gv('im-kondisi') };
  }
}

// Format specific data to flat sheet row
function formatSpecificSheetRow(instrId, data) {
  const vals = Object.values(data);
  return vals.map(v => v || '-');
}

// ─── MODAL GENERATOR ──────────────────────
function generateInstrumentModal(instrId, prefillSampel, prefillAnalis) {
  const ins = INSTRUMENTS.find(i => i.id === instrId);
  if (!ins) return '';
  const specific = getSpecificFormFields(instrId, ins);
  const common = imCommon(prefillSampel, prefillAnalis);
  return `
    <div class="instr-modal-backdrop" id="instrModalBackdrop" onclick="if(event.target===this)closeInstrModal()">
      <div class="instr-modal instr-modal-wide">
        <div class="instr-modal-header">
          <h3>${ins.icon} ${san(ins.name)} <small style="font-size:.72rem;color:#718096;font-weight:400;">(${san(ins.lamrd || ins.noSeri || ins.cat)})</small></h3>
          <button type="button" class="btn-close" onclick="closeInstrModal()">✕</button>
        </div>
        <div class="instr-modal-body">
          <form id="instrModalForm" onsubmit="submitInstrModalV2(event, '${instrId}')">
            <div class="form-grid">
              ${specific}
              ${common}
            </div>
            <div class="form-actions" style="padding:.75rem 1.4rem;border-top:1px solid var(--border);margin-top:.5rem;">
              <button type="button" class="btn-secondary" onclick="closeInstrModal()">Batal</button>
              <button type="submit" class="btn-primary">💾 Simpan Pemakaian</button>
            </div>
          </form>
        </div>
      </div>
    </div>`;
}

// ─── SUBMIT HANDLER ───────────────────────
function submitInstrModalV2(e, instrId) {
  e.preventDefault();
  const ins = INSTRUMENTS.find(i => i.id === instrId);
  if (!ins) return;
  const specificData = collectSpecificData(instrId);
  const rec = {
    id: uid(),
    instrumenId: instrId,
    instrumenNama: ins.name,
    unit: document.getElementById('im-unit')?.value || '-',
    noSeri: document.getElementById('im-unit')?.value || ins.noSeri || '-',
    noSampel: document.getElementById('im-sampel')?.value || '',
    analis: document.getElementById('im-analyst')?.value || '',
    waktuMulai: document.getElementById('im-timestamp')?.value || new Date().toISOString(),
    waktuSelesai: '',
    tujuan: specificData.parameter || specificData.tujuan || '',
    suhuOperasional: specificData.tempActual || specificData.tempSetting || '-',
    kondisiAwal: 'Baik',
    kondisiAkhir: specificData.performance || specificData.kondisi || 'Baik',
    catatan: document.getElementById('im-remarks')?.value || '',
    formData: specificData,
    recordedBy: currentUser?.name,
  };
  DB.instrumen.push(rec); save('instrumen');
  addLog('instrumen', `${ins.name} (${rec.unit}) dipakai oleh ${rec.analis} — ${rec.noSampel || rec.tujuan}`);

  // Build sheet row: common + flattened specific
  const sheetBase = [rec.id, fmtDT(rec.waktuMulai), rec.instrumenNama, rec.unit, rec.noSeri, rec.analis];
  const sheetSpec = formatSpecificSheetRow(instrId, specificData);
  const sheetEnd = [rec.catatan, rec.recordedBy];
  postToSheet('instrumen', [...sheetBase, ...sheetSpec, ...sheetEnd]);

  showToast(`✅ Pemakaian ${ins.name} tersimpan!`);
  closeInstrModal();
  renderCatalog(); renderInstrumen(); renderDashboard(); renderJobdesk();

  // Chain prompt for next instrument
  const noSampel = rec.noSampel, analis = rec.analis;
  const job = DB.jobdesk.find(j => j.noSampel === noSampel && j.analis === analis);
  if (job && noSampel) {
    const reqs = getRequiredInstruments(job.parameter);
    const next = reqs.find(inst => inst !== 'Manual' && !checkInstrumentRecorded(noSampel, inst));
    if (next) {
      setTimeout(() => {
        if (confirm(`Pemakaian ${ins.name} tersimpan.\n\nLanjut isi instrumen berikutnya:\n→ ${next}`)) {
          const nextIns = INSTRUMENTS.find(i => i.name.toLowerCase().includes(next.toLowerCase()) || next.toLowerCase().includes(i.name.toLowerCase()));
          if (nextIns) openInstrModal(nextIns.id, noSampel, analis);
        }
      }, 300);
    }
  }
}
