/* ===== หน้าปัด F1 Halo Gauge สำหรับอัดคลิป (Blue Screen + ซ่อนด้วยรหัสลับ) ===== */
(function () {
  function initHaloGauges() {
    const tlmSec = document.getElementById("telemetry");
    if (!tlmSec || document.getElementById("hg-dual-wrapper")) return;

    // 1. สร้างกล่องหน้าปัดคู่ (ซ่อนไว้ตั้งแต่เริ่มต้น คนทั่วไปมองไม่เห็น)
    const wrapper = document.createElement("div");
    wrapper.id = "hg-dual-wrapper";
    wrapper.style.cssText = "display:none; background:#0000ff; border:2px solid #292950; border-radius:14px; padding:24px; margin:20px 0;";

    const mkGaugeHTML = (idx) => `
      <div style="background:#0000ff; border-radius:14px; padding:18px; flex:1; min-width:260px; max-width:340px; text-align:center; font-family:'F1DisplayReg','Kanit',sans-serif;">
        <div style="text-align:left; margin-bottom:6px; background:rgba(15,15,25,0.85); padding:8px 12px; border-radius:8px; border-left:4px solid #e10600;">
          <div id="hg-name-${idx}" style="font-size:17px; font-weight:700; color:#fff; letter-spacing:0.8px;">DRIVER ${idx}</div>
          <div id="hg-sub-${idx}" style="font-size:12px; color:#cbd5e1;">Fastest Lap Telemetry</div>
        </div>
        <svg viewBox="0 0 300 275" style="width:100%; max-width:260px; overflow:visible;">
          <circle cx="150" cy="150" r="126" fill="rgba(14, 14, 24, 0.92)" />
          <circle cx="150" cy="150" r="115" fill="none" stroke="#252538" stroke-width="18" stroke-dasharray="542 722" stroke-dashoffset="-90" transform="rotate(90 150 150)" />
          <circle id="hg-spd-arc-${idx}" cx="150" cy="150" r="115" fill="none" stroke="#38bdf8" stroke-width="18" stroke-dasharray="0 722" stroke-dashoffset="-90" transform="rotate(90 150 150)" />
          <circle cx="150" cy="150" r="90" fill="none" stroke="#1e2923" stroke-width="18" stroke-dasharray="212 565" stroke-dashoffset="-70" transform="rotate(90 150 150)" />
          <circle id="hg-thr-arc-${idx}" cx="150" cy="150" r="90" fill="none" stroke="#00d23b" stroke-width="18" stroke-dasharray="0 565" stroke-dashoffset="-70" transform="rotate(90 150 150)" />
          <circle cx="150" cy="150" r="90" fill="none" stroke="#2a1e22" stroke-width="18" stroke-dasharray="212 565" stroke-dashoffset="-283" transform="rotate(90 150 150)" />
          <circle id="hg-brk-arc-${idx}" cx="150" cy="150" r="90" fill="none" stroke="#ff1e17" stroke-width="18" stroke-dasharray="0 565" stroke-dashoffset="-495" transform="rotate(90 150 150)" />
          <text id="hg-spd-${idx}" x="150" y="135" text-anchor="middle" fill="#ffffff" font-size="42" font-weight="700">0</text>
          <text x="150" y="155" text-anchor="middle" fill="#93a3c9" font-size="12">KMH</text>
          <text id="hg-rpm-${idx}" x="150" y="185" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="600">0</text>
          <text x="150" y="201" text-anchor="middle" fill="#93a3c9" font-size="11">RPM</text>
          <rect id="hg-drs-bg-${idx}" x="110" y="213" width="80" height="22" rx="6" fill="#262638" />
          <text id="hg-drs-txt-${idx}" x="150" y="228" text-anchor="middle" fill="#6b7280" font-size="11.5" font-weight="700">ACTIVE / DRS</text>
          <text x="136" y="260" text-anchor="end" fill="#93a3c9" font-size="13">GEAR</text>
          <text id="hg-gear-${idx}" x="150" y="262" text-anchor="start" fill="#ffffff" font-size="26" font-weight="700" font-family="KHInterferenceBold, sans-serif">-</text>

        </svg>
      </div>
    `;

    wrapper.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; padding:10px 14px; background:rgba(15,15,25,0.9); border-radius:10px;">
        <strong style="color:#fff; font-size:14px;">🎬 Studio Mode (Blue Screen) • พิมพ์ kkp เพื่อซ่อน/แสดง</strong>
        <div style="display:flex; align-items:center; gap:8px; flex:1; max-width:520px;">
          <button type="button" id="hg-play-btn" style="background:#e10600; color:#fff; border:none; padding:6px 14px; border-radius:999px; font-family:'Kanit',sans-serif; font-weight:600; cursor:pointer; white-space:nowrap;">▶ เล่น</button>
          <select id="hg-speed-mult" style="background:#26263c; color:#fff; border:1px solid #3f3f60; border-radius:6px; padding:4px 8px; font-family:'Kanit',sans-serif; font-size:13px;">
            <option value="240">0.5x</option>
            <option value="120" selected>1.0x</option>
            <option value="60">2.0x</option>
          </select>
          <input type="range" id="hg-scrubber" min="0" max="100" value="0" style="flex:1; accent-color:#e10600; cursor:pointer;">
          <span id="hg-pct-label" style="font-size:13px; color:#93a3c9; min-width:40px; text-align:right;">0%</span>
        </div>
      </div>
      <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:24px;">
        ${mkGaugeHTML(1)}
        ${mkGaugeHTML(2)}
      </div>
    `;

    const chartsWrap = document.getElementById("tlm-charts-wrap") || document.getElementById("tlm-member-area") || tlmSec;
    if (chartsWrap.parentNode && chartsWrap.id === "tlm-charts-wrap") {
      chartsWrap.parentNode.insertBefore(wrapper, chartsWrap);
    } else {
      chartsWrap.appendChild(wrapper);
    }
    // 2. ระบบซ่อน/แสดงด้วยรหัสลับคีย์บอร์ด (พิมพ์คำว่า kkp ติดกัน)
    let keyBuffer = "";
    document.addEventListener("keydown", (e) => {
      if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-3);
      if (keyBuffer === "kuy") {
        const isHidden = wrapper.style.display === "none";
        wrapper.style.display = isHidden ? "block" : "none";
        keyBuffer = "";
      }
    });

    // 3. ระบบอัปเดตตัวเลขและเล่นอนิเมชัน
    let lapData1 = [], lapData2 = [], timer = null;

    function renderSingleGauge(idx, d) {
      if (!d) return;
      const spd = Math.min(Math.max(d.speed || 0, 0), 360) / 360;
      const thr = Math.min(Math.max(d.throttle || 0, 0), 100) / 100;
      const brk = Math.min(Math.max(d.brake || 0, 0), 100) / 100;

      document.getElementById(`hg-spd-arc-${idx}`).style.strokeDasharray = `${spd * 542} 722`;
      document.getElementById(`hg-thr-arc-${idx}`).style.strokeDasharray = `${thr * 212} 565`;
      document.getElementById(`hg-brk-arc-${idx}`).style.strokeDasharray = `${brk * 212} 565`;
      document.getElementById(`hg-spd-${idx}`).textContent = Math.round(d.speed || 0);
      document.getElementById(`hg-rpm-${idx}`).textContent = Math.round(d.rpm || 0);
      document.getElementById(`hg-gear-${idx}`).textContent = d.n_gear ?? "-";

      const active = (d.drs || 0) >= 10;
      document.getElementById(`hg-drs-bg-${idx}`).setAttribute("fill", active ? "#00d23b" : "#262638");
      document.getElementById(`hg-drs-txt-${idx}`).setAttribute("fill", active ? "#ffffff" : "#6b7280");
    }

    function updateAtPercent(pct) {
      document.getElementById("hg-pct-label").textContent = pct + "%";
      if (lapData1.length) {
        const i1 = Math.min(Math.floor((pct / 100) * (lapData1.length - 1)), lapData1.length - 1);
        renderSingleGauge(1, lapData1[i1]);
      }
      if (lapData2.length) {
        const i2 = Math.min(Math.floor((pct / 100) * (lapData2.length - 1)), lapData2.length - 1);
        renderSingleGauge(2, lapData2[i2]);
      }
    }

    const scrubber = document.getElementById("hg-scrubber");
    const playBtn = document.getElementById("hg-play-btn");
    const speedSel = document.getElementById("hg-speed-mult");

    function startTimer() {
      if (timer) clearInterval(timer);
      const ms = Number(speedSel.value) || 120;
      timer = setInterval(() => {
        let next = Number(scrubber.value) + 1;
        if (next > 100) next = 0;
        scrubber.value = next;
        updateAtPercent(next);
      }, ms);
    }

    scrubber.addEventListener("input", () => {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "▶ เล่น"; }
      updateAtPercent(Number(scrubber.value));
    });

    playBtn.addEventListener("click", () => {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "▶ เล่น"; return; }
      playBtn.textContent = "⏸ หยุด";
      startTimer();
    });

    speedSel.addEventListener("change", () => { if (timer) startTimer(); });

    // 4. ดักจับข้อมูล /car_data จาก OpenF1 API
    const origFetch = window.fetch;
    window.fetch = async function (...args) {
      const res = await origFetch.apply(this, args);
      const url = String(args[0] || "");
      if (url.includes("car_data")) {
        res.clone().json().then(rows => {
          if (!Array.isArray(rows) || !rows.length) return;
          const d1Sel = document.getElementById("tlm-driver1");
          const d2Sel = document.getElementById("tlm-driver2");
          const drvNum = String(rows[0].driver_number);

          if (d1Sel && d1Sel.value === drvNum) {
            lapData1 = rows;
            document.getElementById("hg-name-1").textContent = d1Sel.selectedOptions[0]?.textContent || "DRIVER 1";
          } else if (d2Sel && d2Sel.value === drvNum) {
            lapData2 = rows;
            document.getElementById("hg-name-2").textContent = d2Sel.selectedOptions[0]?.textContent || "DRIVER 2";
          }

          if (lapData1.length || lapData2.length) {
            scrubber.value = 0;
            updateAtPercent(0);
          }
        }).catch(() => {});
      }
      return res;
    };
  }


  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHaloGauges);
  } else {
    initHaloGauges();
  }

  
})();

