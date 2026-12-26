/* ===== ระบบคลิกดูผลการแข่งขันทั้งสนามในหน้าประวัติศาสตร์ F1 (Jolpica API) ===== */
(function () {
  if (document.getElementById("histRaceModal")) return;

  const API_BASE = "https://api.jolpi.ca/ergast/f1";

  // 1. แทรก CSS อัตโนมัติ (ไม่ต้องไปแก้ใน style.css)
  document.head.insertAdjacentHTML("beforeend", `<style>
    #history table tbody tr,
    .history-clickable-row {
      cursor: pointer;
      transition: background 0.15s ease;
    }
    #history table tbody tr:hover,
    .history-clickable-row:hover {
      background: rgba(225, 6, 0, 0.15) !important;
    }
    #histRaceModal {
      position: fixed;
      inset: 0;
      z-index: 10001;
      background: rgba(10, 10, 20, 0.85);
      backdrop-filter: blur(6px);
      display: none;
      place-items: center;
      padding: 20px;
      font-family: "Kanit", sans-serif;
    }
    #histRaceModal .modal-card {
      width: 100%;
      max-width: 880px;
      max-height: 86vh;
      overflow-y: auto;
      background: #1e1e34;
      color: #f2f5ff;
      border: 1px solid #292950;
      border-top: 4px solid #e10600;
      border-radius: 14px;
      padding: 24px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
    }
    #histRaceModal .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid #292950;
    }
    #histRaceModal .modal-close {
      background: #2b2c3a;
      border: none;
      color: #fff;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      font-size: 16px;
      cursor: pointer;
      flex-shrink: 0;
    }
    #histRaceModal .modal-close:hover {
      background: #e10600;
    }
    #histRaceModal table {
      width: 100%;
      border-collapse: collapse;
    }
    #histRaceModal th,
    #histRaceModal td {
      padding: 10px 12px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 14.5px;
    }
    #histRaceModal th {
      color: #93a3c9;
      font-weight: 600;
      font-size: 13px;
    }
  </style>`);

  // 2. สร้างหน้าต่าง Modal
  const modal = document.createElement("div");
  modal.id = "histRaceModal";
  modal.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <div>
          <h3 id="histModalTitle" style="margin:0; font-size:21px; color:#fff;">กำลังโหลด...</h3>
          <p id="histModalSub" style="margin:4px 0 0; font-size:14px; color:#93a3c9;"></p>
        </div>
        <button type="button" id="histModalCloseBtn" class="modal-close" aria-label="ปิด">✕</button>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>อันดับ</th>
              <th>กริด</th>
              <th>นักขับ</th>
              <th>ทีม</th>
              <th>รอบ</th>
              <th>เวลา / สถานะ</th>
              <th>คะแนน</th>
            </tr>
          </thead>
          <tbody id="histModalBody"></tbody>
        </table>
      </div>
    </div>
  `;

  function mountModal() {
    if (!document.getElementById("histRaceModal")) {
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
      });
      document.getElementById("histModalCloseBtn").addEventListener("click", () => {
        modal.style.display = "none";
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountModal);
  } else {
    mountModal();
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.style.display === "grid") {
      modal.style.display = "none";
    }
  });

  async function openHistoryFullRace(year, round) {
    mountModal();
    const title = document.getElementById("histModalTitle");
    const sub = document.getElementById("histModalSub");
    const tbody = document.getElementById("histModalBody");

    modal.style.display = "grid";
    title.textContent = `กำลังโหลดผลการแข่งขัน สนามที่ ${round} (ฤดูกาล ${year})...`;
    sub.textContent = "";
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#93a3c9; padding:24px;">กำลังดึงข้อมูลทั้งสนามจากฐานข้อมูล...</td></tr>`;

    try {
      const res = await fetch(`${API_BASE}/${year}/${round}/results.json`);
      const json = await res.json();
      const race = json?.MRData?.RaceTable?.Races?.[0];

      if (!race || !race.Results) {
        title.textContent = "ไม่พบข้อมูลผลการแข่งขัน";
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:20px;">ไม่มีบันทึกข้อมูลของสนามนี้</td></tr>`;
        return;
      }

      title.textContent = `${race.raceName} (${race.season})`;
      sub.textContent = `สนาม: ${race.Circuit.circuitName} • วันที่แข่งขัน: ${race.date}`;

      tbody.innerHTML = race.Results.map(r => {
        const pos = r.positionText === "R" ? "DNF" : (r.positionText === "W" ? "DNS" : r.positionText);
        const timeOrStatus = r.Time ? r.Time.time : r.status;
        const posStyle = pos === "1" ? "color:#ffd700; font-weight:700;" : (pos === "DNF" ? "color:#ff8a85;" : "font-weight:600;");
        return `
          <tr>
            <td style="${posStyle}">${pos}</td>
            <td style="color:#93a3c9;">${r.grid === "0" ? "Pit" : r.grid}</td>
            <td><strong>${r.Driver.givenName} ${r.Driver.familyName}</strong></td>
            <td style="color:#93a3c9;">${r.Constructor.name}</td>
            <td>${r.laps}</td>
            <td style="font-variant-numeric:tabular-nums;">${timeOrStatus}</td>
            <td><strong>${r.points}</strong></td>
          </tr>
        `;
      }).join("");
    } catch (err) {
      title.textContent = "เกิดข้อผิดพลาดในการโหลดข้อมูล";
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#ff8a85; padding:20px;">ไม่สามารถเชื่อมต่อ API ได้</td></tr>`;
    }
  }

  // ดักจับการคลิกที่แถวในตารางประวัติศาสตร์
  document.addEventListener("click", (e) => {
    const row = e.target.closest("table tbody tr");
    if (!row) return;

    // เช็กว่าตารางนี้อยู่ในส่วนประวัติศาสตร์ (เช็กจาก id="history" หรือหัวตารางที่มีคำว่า "รายการ (Grand Prix)")
    const section = row.closest("section, div");
    const table = row.closest("table");
    const headerText = table?.querySelector("thead")?.textContent || "";
    const isHistoryTable = (section && section.id === "history") || headerText.includes("ผู้ชนะ (Winner)");

    if (!isHistoryTable) return;

    const roundCell = row.cells[0]?.textContent.trim();
    const container = row.closest("section") || document;
    const yearSelect = container.querySelector("select");
    const year = yearSelect ? yearSelect.value : "";

    if (year && roundCell && !isNaN(roundCell)) {
      openHistoryFullRace(year, roundCell);
    }
  });
})();
