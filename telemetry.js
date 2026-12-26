/* ===== ระบบ Telemetry คุยข้างพิต (OpenF1 API + Chart.js + Zoom/Pan + Member Lock) ===== */
(function () {
  const OPENF1 = "https://api.openf1.org/v1";
  const CHART_LIB = "https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js";
  const HAMMER_LIB = "https://cdn.jsdelivr.net/npm/hammerjs@2.0.8/hammer.min.js";
  const ZOOM_LIB = "https://cdn.jsdelivr.net/npm/chartjs-plugin-zoom@2.0.1/dist/chartjs-plugin-zoom.min.js";

  let currentSessions = [];
  let currentDrivers = {};
  let currentLaps = [];
  let charts = { speed: null, throttle: null, brake: null, gear: null, rpm: null };

  // 1. แทรก CSS สำหรับโซน Telemetry
  document.head.insertAdjacentHTML("beforeend", `<style>
    .tlm-controls { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; background: #1e1e34; padding: 16px; border-radius: 12px; border: 1px solid var(--line, #292950); }
    .tlm-group { display: flex; flex-direction: column; gap: 6px; flex: 1 1 180px; }
    .tlm-group label { font-size: 13px; color: var(--muted, #93a3c9); }
    .tlm-select { padding: 10px 12px; border-radius: 8px; border: 1px solid var(--line, #292950); background: #14141e; color: var(--text, #f2f5ff); font: 400 15px "Kanit", sans-serif; }
    .tlm-status { font-size: 14px; color: var(--muted, #93a3c9); margin-bottom: 12px; }
    .tyre-badge { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; color: #111; }
    .tyre-SOFT { background: #ff3b30; color: #fff; }
    .tyre-MEDIUM { background: #ffcc00; }
    .tyre-HARD { background: #ffffff; }
    .tyre-INTERMEDIATE { background: #34c759; color: #fff; }
    .tyre-WET { background: #007aff; color: #fff; }
    .tyre-UNKNOWN { background: #555; color: #fff; }

    /* กล่องล็อกสำหรับคนยังไม่ล็อกอิน */
    .telemetry-pro-box { margin-top: 28px; padding: 36px 24px; border-radius: 14px; background: linear-gradient(135deg, #1e1e34 0%, #14141e 100%); border: 1px solid var(--line, #292950); border-left: 5px solid var(--red, #e10600); text-align: center; }
    .pro-badge { display: inline-block; font-size: 12px; font-weight: 600; letter-spacing: 0.8px; color: #fff; background: rgba(225, 6, 0, 0.2); border: 1px solid var(--red, #e10600); padding: 4px 12px; border-radius: 999px; margin-bottom: 14px; }
    .telemetry-pro-box h3 { font-size: 22px; margin-bottom: 8px; color: var(--text, #f2f5ff); }
    .telemetry-pro-box p { color: var(--muted, #93a3c9); font-size: 15px; max-width: 600px; margin: 0 auto 22px; line-height: 1.6; }
    .btn-pro-upgrade { display: inline-flex; align-items: center; justify-content: center; padding: 12px 28px; border-radius: 999px; border: none; background: var(--red, #e10600); color: #fff; font: 600 15px "Kanit", sans-serif; cursor: pointer; box-shadow: 0 4px 16px rgba(225, 6, 0, 0.35); transition: transform 0.2s, background 0.2s; }
    .btn-pro-upgrade:hover { background: #ff1e17; transform: translateY(-2px); }

    /* โซนกราฟสมาชิก */
    .tlm-member-box { margin-top: 32px; padding: 24px; background: #1e1e34; border: 1px solid var(--line, #292950); border-radius: 14px; }
    .tlm-compare-bar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; margin-bottom: 16px; }
    .tlm-btn { padding: 10px 22px; border-radius: 8px; border: none; background: var(--red, #e10600); color: #fff; font: 600 15px "Kanit", sans-serif; cursor: pointer; }
    .tlm-btn:hover { opacity: 0.9; }
    .tlm-btn[disabled] { opacity: 0.5; cursor: wait; }

    /* แถบปุ่มควบคุมการซูม */
    .tlm-zoom-bar { position: sticky; top: 76px; z-index: 50; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; background: rgba(20, 20, 30, 0.95); backdrop-filter: blur(8px); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--line, #292950); margin-top: 14px; box-shadow: 0 6px 20px rgba(0,0,0,0.4); }
    .tlm-zoom-hint { font-size: 13px; color: var(--muted, #93a3c9); }
    .tlm-zoom-btns { display: flex; gap: 6px; }
    .tlm-zbtn { background: #252540; color: #f2f5ff; border: 1px solid var(--line, #292950); border-radius: 6px; padding: 5px 12px; font: 500 13px "Kanit", sans-serif; cursor: pointer; transition: 0.15s; }
    .tlm-zbtn:hover { border-color: var(--red, #e10600); color: #fff; }
    .tlm-chart-wrap { position: relative; height: 260px; width: 100%; margin-top: 22px; cursor: crosshair; background: rgba(15, 15, 24, 0.45); padding: 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.04); }
    .tlm-chart-wrap.tall { height: 300px; }
  </style>`);

  function formatLapTime(sec) {
    if (!sec || isNaN(sec)) return "-";
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(3).padStart(6, "0");
    return m > 0 ? `${m}:${s}` : `${s}s`;
  }

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error("โหลดไลบรารีกราฟไม่สำเร็จ"));
      document.head.appendChild(s);
    });
  }

  let chartPromise = null;
  function loadChartLib() {
    if (window.Chart && window.ChartZoom) return Promise.resolve();
    chartPromise = chartPromise || (async () => {
      await loadScript(CHART_LIB);
      await loadScript(HAMMER_LIB);
      await loadScript(ZOOM_LIB);
    })();
    return chartPromise;
  }

  function initTelemetry() {
    const sec = document.getElementById("telemetry");
    if (!sec) return;

    sec.innerHTML = `
      <h2>Telemetry</h2>
      <p class="sub">ข้อมูลเวลาต่อรอบ ชนิดยาง และกราฟวิเคราะห์ความเร็วรายสนาม (ขับเคลื่อนด้วย OpenF1 API)</p>

      <!-- แถบเลือกปี สนาม และช่วงการแข่ง -->
      <div class="tlm-controls">
        <div class="tlm-group">
          <label for="tlm-year">ฤดูกาล (Year)</label>
          <select id="tlm-year" class="tlm-select">
            <option value="2026" selected>2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>
        <div class="tlm-group">
          <label for="tlm-meeting">สนามแข่งขัน (Grand Prix)</label>
          <select id="tlm-meeting" class="tlm-select"><option>กำลังโหลดรายชื่อสนาม...</option></select>
        </div>
        <div class="tlm-group">
          <label for="tlm-session">ช่วงการแข่งขัน (Session)</label>
          <select id="tlm-session" class="tlm-select"><option>— เลือกสนามก่อน —</option></select>
        </div>
      </div>

      <div id="tlm-status" class="tlm-status">กำลังเชื่อมต่อข้อมูล...</div>

      <!-- ส่วนที่ 1: ตารางพื้นฐาน (ดูได้ทุกคน) -->
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>อันดับ</th>
              <th>นักขับ</th>
              <th>ทีม</th>
              <th>เวลาดีที่สุด (Best Lap)</th>
              <th>Sector 1</th>
              <th>Sector 2</th>
              <th>Sector 3</th>
              <th>ยาง</th>
            </tr>
          </thead>
          <tbody id="tlm-tbody">
            <tr><td colspan="8" style="text-align:center; color:var(--muted);">กรุณารอสักครู่...</td></tr>
          </tbody>
        </table>
      </div>

      <!-- ส่วนที่ 2: กล่องล็อก (โชว์เฉพาะคนยังไม่ล็อกอิน) -->
      <div id="telemetry-lock-box" class="telemetry-pro-box">
        <div class="pro-badge">🔓 FREE FOR MEMBERS • สมาชิกเข้าดูฟรี</div>
        <h3>เจาะลึกกราฟความเร็ว คันเร่ง เบรก ตำแหน่งเกียร์ และรอบเครื่องยนต์</h3>
        <p>เข้าสู่ระบบ <strong>คุยข้างพิต</strong> ฟรี! เพื่อปลดล็อกกราฟเปรียบเทียบการขับแบบตัวต่อตัว (Head-to-Head) ครบทั้ง 5 ค่าในรอบที่เร็วที่สุด</p>
        <button type="button" onclick="window.openAuthModal && window.openAuthModal()" class="btn-pro-upgrade">
          เข้าสู่ระบบเพื่อปลดล็อกฟรี
        </button>
      </div>

      <!-- ส่วนที่ 3: กราฟเชิงลึก 5 กราฟ (ปลดล็อกเมื่อล็อกอินแล้ว) -->
      <div id="telemetry-member-content" class="tlm-member-box" style="display: none;">
        <h3 style="margin-bottom: 6px; font-size: 20px;">📊 เปรียบเทียบ Telemetry เชิงลึก (Fastest Lap Head-to-Head)</h3>
        <p style="color: var(--muted); font-size: 14px; margin-bottom: 16px;">เลือกนักขับ 2 คนเพื่อเทียบความเร็ว (Speed), คันเร่ง (Throttle), เบรก (Brake), เกียร์ (Gear) และรอบเครื่องยนต์ (RPM)</p>
        
        <div class="tlm-compare-bar">
          <div class="tlm-group">
            <label for="tlm-drv1">นักขับคนที่ 1 (เส้นสีหลัก)</label>
            <select id="tlm-drv1" class="tlm-select"></select>
          </div>
          <div class="tlm-group">
            <label for="tlm-drv2">นักขับคนที่ 2 (เส้นเปรียบเทียบ)</label>
            <select id="tlm-drv2" class="tlm-select"></select>
          </div>
          <button type="button" id="tlm-compare-btn" class="tlm-btn">เปรียบเทียบกราฟ</button>
        </div>

        <div id="tlm-chart-status" class="tlm-status"></div>

        <!-- แถบปุ่มซูม (เกาะติดด้านบนเวลาเลื่อนดูกราฟทั้ง 5 อัน) -->
        <div id="tlm-zoom-controls" class="tlm-zoom-bar" style="display: none;">
          <span class="tlm-zoom-hint">💡 <strong>วิธีซูม:</strong> ลากเมาส์คลุมช่วงโค้ง, หมุนลูกกลิ้งเมาส์ หรือคลิกค้างเพื่อเลื่อน (ทั้ง 5 กราฟจะซูมตามกันอัตโนมัติ)</span>
          <div class="tlm-zoom-btns">
            <button type="button" id="tlm-zoom-in" class="tlm-zbtn">+ ซูมเข้า</button>
            <button type="button" id="tlm-zoom-out" class="tlm-zbtn">- ซูมออก</button>
            <button type="button" id="tlm-zoom-reset" class="tlm-zbtn">↺ รีเซ็ตซูม</button>
          </div>
        </div>

        <div class="tlm-chart-wrap tall"><canvas id="tlm-speed-canvas"></canvas></div>
        <div class="tlm-chart-wrap"><canvas id="tlm-throttle-canvas"></canvas></div>
        <div class="tlm-chart-wrap"><canvas id="tlm-brake-canvas"></canvas></div>
        <div class="tlm-chart-wrap"><canvas id="tlm-gear-canvas"></canvas></div>
        <div class="tlm-chart-wrap"><canvas id="tlm-rpm-canvas"></canvas></div>
      </div>
    `;

    const yearSel = document.getElementById("tlm-year");
    const meetingSel = document.getElementById("tlm-meeting");
    const sessionSel = document.getElementById("tlm-session");
    const compareBtn = document.getElementById("tlm-compare-btn");

    yearSel.addEventListener("change", () => loadMeetings(yearSel.value));
    meetingSel.addEventListener("change", () => populateSessions(meetingSel.value));
    sessionSel.addEventListener("change", () => loadSessionData(sessionSel.value));
    compareBtn.addEventListener("click", compareDrivers);

    // ปุ่มซูมเข้า / ซูมออก / รีเซ็ต (คุมพร้อมกันทั้ง 5 กราฟ)
    document.getElementById("tlm-zoom-in").addEventListener("click", () => {
      Object.values(charts).forEach(c => c && c.zoom(1.3));
    });
    document.getElementById("tlm-zoom-out").addEventListener("click", () => {
      Object.values(charts).forEach(c => c && c.zoom(0.7));
    });
    document.getElementById("tlm-zoom-reset").addEventListener("click", () => {
      Object.values(charts).forEach(c => c && c.resetZoom());
    });

    updateAccess(window.kkpUser);
    window.addEventListener("kkp-auth-change", (e) => updateAccess(e.detail));

    loadMeetings(yearSel.value);
  }

  function updateAccess(authData) {
    const lockBox = document.getElementById("telemetry-lock-box");
    const memberBox = document.getElementById("telemetry-member-content");
    if (!lockBox || !memberBox) return;

    if (authData && authData.user) {
      lockBox.style.display = "none";
      memberBox.style.display = "block";
    } else {
      lockBox.style.display = "block";
      memberBox.style.display = "none";
    }
  }

  async function loadMeetings(year) {
    const meetingSel = document.getElementById("tlm-meeting");
    const statusEl = document.getElementById("tlm-status");
    meetingSel.innerHTML = `<option>กำลังโหลด...</option>`;
    statusEl.textContent = `กำลังดึงตารางสนามปี ${year}...`;

    try {
      const res = await fetch(`${OPENF1}/sessions?year=${year}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        meetingSel.innerHTML = `<option value="">ยังไม่มีข้อมูล Telemetry ปี ${year}</option>`;
        document.getElementById("tlm-session").innerHTML = `<option value="">— ไม่มีข้อมูล —</option>`;
        document.getElementById("tlm-tbody").innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--muted);">ยังไม่มีข้อมูล Telemetry สำหรับฤดูกาล ${year}</td></tr>`;
        statusEl.textContent = `ไม่พบข้อมูลของปี ${year}`;
        return;
      }

      currentSessions = data;
      const meetingsMap = new Map();
      data.forEach(s => {
        if (!meetingsMap.has(s.meeting_key)) {
          meetingsMap.set(s.meeting_key, {
            key: s.meeting_key,
            name: s.meeting_name || s.country_name,
            country: s.country_name
          });
        }
      });

      const meetings = Array.from(meetingsMap.values()).reverse();
      meetingSel.innerHTML = meetings.map(m => `<option value="${m.key}">${m.name} (${m.country})</option>`).join("");
      populateSessions(meetings[0].key);
    } catch (err) {
      statusEl.textContent = "ไม่สามารถเชื่อมต่อ OpenF1 API ได้ในขณะนี้";
    }
  }

  function populateSessions(meetingKey) {
    const sessionSel = document.getElementById("tlm-session");
    const filtered = currentSessions.filter(s => String(s.meeting_key) === String(meetingKey));
    sessionSel.innerHTML = filtered.map(s => `<option value="${s.session_key}">${s.session_name}</option>`).join("");

    const preferred = filtered.find(s => s.session_name === "Qualifying") || filtered.find(s => s.session_name === "Race") || filtered[filtered.length - 1];
    if (preferred) {
      sessionSel.value = preferred.session_key;
      loadSessionData(preferred.session_key);
    }
  }

  async function loadSessionData(sessionKey) {
    if (!sessionKey) return;
    const statusEl = document.getElementById("tlm-status");
    const tbody = document.getElementById("tlm-tbody");
    statusEl.textContent = "กำลังโหลดข้อมูลเวลาต่อรอบและชนิดยาง...";
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--muted);">กำลังโหลดข้อมูล...</td></tr>`;

    try {
      const [drvRes, lapRes, stintRes] = await Promise.all([
        fetch(`${OPENF1}/drivers?session_key=${sessionKey}`),
        fetch(`${OPENF1}/laps?session_key=${sessionKey}`),
        fetch(`${OPENF1}/stints?session_key=${sessionKey}`)
      ]);

      const drivers = await drvRes.json();
      const laps = await lapRes.json();
      const stints = await stintRes.json();

      currentDrivers = {};
      drivers.forEach(d => { currentDrivers[d.driver_number] = d; });
      currentLaps = Array.isArray(laps) ? laps : [];

      const bestLapsMap = {};
      currentLaps.forEach(l => {
        if (!l.lap_duration || l.is_pit_out_lap) return;
        const num = l.driver_number;
        if (!bestLapsMap[num] || l.lap_duration < bestLapsMap[num].lap_duration) {
          bestLapsMap[num] = l;
        }
      });

      const getTyre = (drvNum, lapNum) => {
        if (!Array.isArray(stints)) return "UNKNOWN";
        const found = stints.find(st => st.driver_number === drvNum && lapNum >= st.lap_start && lapNum <= (st.lap_end || 999));
        return found && found.compound ? found.compound.toUpperCase() : "UNKNOWN";
      };

      const sorted = Object.values(bestLapsMap).sort((a, b) => a.lap_duration - b.lap_duration);

      if (sorted.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--muted);">ยังไม่มีบันทึกเวลาต่อรอบในช่วงการแข่งขันนี้</td></tr>`;
        statusEl.textContent = "ไม่พบสถิติเวลาต่อรอบ";
        return;
      }

      tbody.innerHTML = sorted.map((lap, idx) => {
        const d = currentDrivers[lap.driver_number] || {};
        const name = d.full_name || d.name_acronym || `#${lap.driver_number}`;
        const team = d.team_name || "-";
        const color = d.team_colour ? `#${d.team_colour}` : "#888";
        const tyre = getTyre(lap.driver_number, lap.lap_number);
        const tyreLetter = tyre[0] || "?";

        return `
          <tr>
            <td><strong>${idx + 1}</strong></td>
            <td><span style="display:inline-block;width:4px;height:14px;background:${color};margin-right:8px;vertical-align:middle;border-radius:2px;"></span><strong>${name}</strong></td>
            <td style="color:var(--muted);">${team}</td>
            <td style="font-variant-numeric:tabular-nums;font-weight:600;color:#fff;">${formatLapTime(lap.lap_duration)}</td>
            <td style="font-variant-numeric:tabular-nums;">${formatLapTime(lap.duration_sector_1)}</td>
            <td style="font-variant-numeric:tabular-nums;">${formatLapTime(lap.duration_sector_2)}</td>
            <td style="font-variant-numeric:tabular-nums;">${formatLapTime(lap.duration_sector_3)}</td>
            <td><span class="tyre-badge tyre-${tyre}" title="${tyre}">${tyreLetter}</span></td>
          </tr>
        `;
      }).join("");

      const optionsHtml = sorted.map(lap => {
        const d = currentDrivers[lap.driver_number] || {};
        const label = `${d.name_acronym || lap.driver_number} - ${d.full_name || ""} (${formatLapTime(lap.lap_duration)})`;
        return `<option value="${lap.driver_number}">${label}</option>`;
      }).join("");

      const drv1Sel = document.getElementById("tlm-drv1");
      const drv2Sel = document.getElementById("tlm-drv2");
      drv1Sel.innerHTML = optionsHtml;
      drv2Sel.innerHTML = optionsHtml;
      if (sorted.length > 1) drv2Sel.selectedIndex = 1;

      statusEl.textContent = `แสดงข้อมูลทั้งหมด ${sorted.length} คัน (อัปเดตจาก OpenF1)`;
    } catch (err) {
      statusEl.textContent = "เกิดข้อผิดพลาดในการโหลดข้อมูลรอบวิ่ง";
    }
  }

  // ซิงค์ระยะซูมและการเลื่อนแกน X ให้ครบทั้ง 5 กราฟพร้อมกัน
  function syncAllCharts(sourceChart) {
    const { min, max } = sourceChart.scales.x;
    Object.values(charts).forEach(target => {
      if (target && target !== sourceChart) {
        target.zoomScale("x", { min, max }, "none");
      }
    });
  }

  async function compareDrivers() {
    const sessionKey = document.getElementById("tlm-session").value;
    const num1 = document.getElementById("tlm-drv1").value;
    const num2 = document.getElementById("tlm-drv2").value;
    const chartStatus = document.getElementById("tlm-chart-status");
    const zoomControls = document.getElementById("tlm-zoom-controls");
    const btn = document.getElementById("tlm-compare-btn");

    if (!sessionKey || !num1 || !num2) return;
    btn.disabled = true;
    chartStatus.textContent = "กำลังดึงข้อมูลความเร็ว คันเร่ง เบรก เกียร์ และรอบเครื่องยนต์ (อาจใช้เวลา 2-3 วินาที)...";

    try {
      await loadChartLib();

      const getFastestLapWindow = (drvNum) => {
        const valid = currentLaps.filter(l => String(l.driver_number) === String(drvNum) && l.lap_duration && !l.is_pit_out_lap && l.date_start);
        valid.sort((a, b) => a.lap_duration - b.lap_duration);
        const best = valid[0];
        if (!best) return null;
        const start = new Date(best.date_start).toISOString();
        const end = new Date(new Date(best.date_start).getTime() + (best.lap_duration * 1000)).toISOString();
        return { start, end, lap: best };
      };

      const w1 = getFastestLapWindow(num1);
      const w2 = getFastestLapWindow(num2);

      if (!w1 || !w2) {
        chartStatus.textContent = "ไม่พบช่วงเวลาของรอบวิ่งที่สมบูรณ์สำหรับนักขับที่เลือก";
        btn.disabled = false;
        return;
      }

      const [carRes1, carRes2] = await Promise.all([
        fetch(`${OPENF1}/car_data?session_key=${sessionKey}&driver_number=${num1}&date>=${w1.start}&date<=${w1.end}`),
        fetch(`${OPENF1}/car_data?session_key=${sessionKey}&driver_number=${num2}&date>=${w2.start}&date<=${w2.end}`)
      ]);

      const data1 = await carRes1.json();
      const data2 = await carRes2.json();

      if (!Array.isArray(data1) || data1.length === 0 || !Array.isArray(data2) || data2.length === 0) {
        chartStatus.textContent = "ไม่มีข้อมูล Car Telemetry สำหรับรอบนี้";
        btn.disabled = false;
        return;
      }

      const d1 = currentDrivers[num1] || { name_acronym: `#${num1}`, team_colour: "e10600" };
      const d2 = currentDrivers[num2] || { name_acronym: `#${num2}`, team_colour: "00d2be" };
      const color1 = d1.team_colour ? `#${d1.team_colour}` : "#e10600";
      let color2 = d2.team_colour ? `#${d2.team_colour}` : "#00d2be";
      if (color1.toLowerCase() === color2.toLowerCase()) color2 = "#ffffff";

      const maxLen = Math.max(data1.length, data2.length);
      const labels = Array.from({ length: maxLen }, (_, i) => `${Math.round((i / maxLen) * 100)}%`);

      // ทำลายกราฟเดิมก่อนสร้างใหม่
      Object.keys(charts).forEach(k => {
        if (charts[k]) { charts[k].destroy(); charts[k] = null; }
      });

      const zoomConfig = {
        pan: {
          enabled: true,
          mode: "x",
          onPanComplete: ({ chart }) => syncAllCharts(chart)
        },
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          drag: {
            enabled: true,
            backgroundColor: "rgba(225, 6, 0, 0.18)",
            borderColor: "#e10600",
            borderWidth: 1
          },
          mode: "x",
          onZoomComplete: ({ chart }) => syncAllCharts(chart)
        }
      };

      const buildChart = (canvasId, titleText, unitLabel, fieldName, extraOpts = {}) => {
        const ctx = document.getElementById(canvasId);
        return new Chart(ctx, {
          type: "line",
          data: {
            labels,
            datasets: [
              {
                label: `${d1.name_acronym} ${unitLabel}`,
                data: data1.map(p => p[fieldName]),
                borderColor: color1,
                borderWidth: 2,
                pointRadius: 0,
                tension: extraOpts.stepped ? 0 : 0.15,
                stepped: !!extraOpts.stepped
              },
              {
                label: `${d2.name_acronym} ${unitLabel}`,
                data: data2.map(p => p[fieldName]),
                borderColor: color2,
                borderWidth: 2,
                borderDash: [4, 3],
                pointRadius: 0,
                tension: extraOpts.stepped ? 0 : 0.15,
                stepped: !!extraOpts.stepped
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            scales: {
              x: { ticks: { color: "#93a3c9", maxTicksLimit: 12 }, grid: { color: "rgba(255,255,255,0.05)" } },
              y: {
                min: extraOpts.yMin,
                max: extraOpts.yMax,
                ticks: { color: "#93a3c9", stepSize: extraOpts.yStep },
                grid: { color: "rgba(255,255,255,0.08)" }
              }
            },
            plugins: {
              legend: { labels: { color: "#f2f5ff", font: { family: "Kanit" } } },
              title: { display: true, text: titleText, color: "#fff", font: { family: "Kanit", size: 15 } },
              zoom: zoomConfig
            }
          }
        });
      };

      // สร้างกราฟทั้ง 5 ตัว
      charts.speed = buildChart("tlm-speed-canvas", "1. เปรียบเทียบความเร็ว (Speed Trace - km/h)", "Speed (km/h)", "speed", { yMin: 0 });
      charts.throttle = buildChart("tlm-throttle-canvas", "2. จังหวะการเหยียบคันเร่ง (Throttle %)", "Throttle (%)", "throttle", { yMin: 0, yMax: 105 });
      charts.brake = buildChart("tlm-brake-canvas", "3. จังหวะการเหยียบเบรก (Brake %)", "Brake (%)", "brake", { yMin: 0, yMax: 105, stepped: true });
      charts.gear = buildChart("tlm-gear-canvas", "4. ตำแหน่งเกียร์ (Gear 1–8)", "Gear", "n_gear", { yMin: 0, yMax: 8, yStep: 1, stepped: true });
      charts.rpm = buildChart("tlm-rpm-canvas", "5. รอบเครื่องยนต์ (Engine RPM)", "RPM", "rpm", { yMin: 4000 });

      zoomControls.style.display = "flex";
      chartStatus.textContent = `✓ เปรียบเทียบ ${d1.name_acronym} (${formatLapTime(w1.lap.lap_duration)}) vs ${d2.name_acronym} (${formatLapTime(w2.lap.lap_duration)}) ครบ 5 ค่าสำเร็จ`;
    } catch (err) {
      chartStatus.textContent = "เกิดข้อผิดพลาดในการสร้างกราฟเปรียบเทียบ";
    } finally {
      btn.disabled = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTelemetry);
  } else {
    initTelemetry();
  }
})();
