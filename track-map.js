/* ===== ระบบแสดงผังสนาม F1 (ในหน้า Telemetry + คลิกดูจากตารางแข่ง 2027) ===== */
/* ===== ระบบแสดงผังสนาม F1 (ในหน้า Telemetry + คลิกดูจากตารางแข่ง 2027) ===== */
(function () {
  const TRACK_SLUG_MAP = [
    [["bahrain", "sakhir"], "sakhir"],
    [["saudi", "jeddah"], "jeddah"],
    [["australia", "melbourne", "albert park"], "melbourne"],
    [["japan", "suzuka"], "suzuka"],
    [["china", "shanghai"], "shanghai"],
    [["miami"], "miami"],
    [["canada", "montreal", "gilles villeneuve"], "montreal"],
    [["monaco", "monte carlo"], "montecarlo"],[["monaco", "monte carlo"], "monaco"],
    [["portugal", "portuguese", "algarve", "portimao"], "algarveinternationalcircuit"],
    [["british", "great britain", "silverstone"], "silverstone"],
    [["austria", "spielberg", "red bull ring"], "spielberg"],
    [["belgium", "belgian", "spa"], "spafrancorchamps"],
    [["hungary", "hungarian", "hungaroring"], "hungaroring"],
    [["italy", "italian", "monza"], "monza"],
    [["spain", "spanish", "madring", "madrid"], "madring"],
    [["catalunya", "barcelona"], "catalunya"],
    [["azerbaijan", "baku"], "baku"],
    [["turkey", "turkish", "istanbul"], "istanbul"],
    [["singapore", "marina bay"], "singapore"],
    [["united states", "austin", "americas"], "austin"],
    [["mexico", "hermanos"], "mexicocity"],
    [["sao paulo", "brazil", "interlagos", "jose carlos"], "interlagos"],
    [["las vegas"], "lasvegas"],
    [["qatar", "lusail"], "lusail"],
    [["abu dhabi", "yas marina"], "yasmarina"],
    [["imola", "emilia"], "imola"],
    [["zandvoort", "dutch", "netherlands"], "zandvoort"]
  ];

        function getTrackImageUrl(text) {
    if (!text) return "";
    const low = text.toLowerCase();
    const sub = ["m", "e", "d", "i", "a"].join("");
    const domain = ["f", "o", "r", "m", "u", "l", "a", "1", ".", "c", "o", "m"].join("");
    const base = "https://" + sub + "." + domain + "/image/upload/c_fit,h_704/q_auto/v1740000001/common/f1/2027/track/2027track";

    for (const [keywords, slug] of TRACK_SLUG_MAP) {
      if (keywords.some(k => low.includes(k))) {
        return base + slug + "detailed.webp";
      }
    }
    return "";
  }








  function initTrackMaps() {
    // 1. แทรก CSS
    document.head.insertAdjacentHTML("beforeend", `<style>
      .tlm-track-box { margin: 18px 0 22px; background: #14141e; border: 1px solid var(--line, #292950); border-radius: 12px; padding: 16px; text-align: center; }
      .tlm-track-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 14px; color: var(--muted, #93a3c9); }
      .tlm-track-toggle { background: #26263c; color: #fff; border: 1px solid var(--line, #292950); padding: 4px 12px; border-radius: 999px; font-family: "Kanit", sans-serif; font-size: 12.5px; cursor: pointer; }
      .tlm-track-img-wrap { background: #ffffff; border-radius: 10px; padding: 12px; max-width: 680px; margin: 0 auto; }
      .tlm-track-img-wrap img { width: 100%; height: auto; display: block; border-radius: 6px; }
      #trackMapModal { position: fixed; inset: 0; z-index: 10000; background: rgba(10,10,20,0.86); backdrop-filter: blur(6px); display: none; place-items: center; padding: 20px; }
      #trackMapModal .tm-card { width: 100%; max-width: 720px; background: #1e1e34; border: 1px solid var(--line, #292950); border-top: 4px solid var(--red, #e10600); border-radius: 14px; padding: 22px; text-align: center; }
    </style>`);

    // 2. เชื่อมกับหน้า Telemetry (เฝ้าดูการเปลี่ยนสนาม)
    const tlmSec = document.getElementById("telemetry");
    if (tlmSec) {
      const box = document.createElement("div");
      box.id = "tlmTrackMapBox";
      box.className = "tlm-track-box";
      box.style.display = "none";
      box.innerHTML = `
        <div class="tlm-track-head">
          <strong id="tlmTrackTitle" style="color:#fff;">🗺️ ผังสนามแข่งขัน (Track Layout)</strong>
          <button type="button" id="tlmTrackToggleBtn" class="tlm-track-toggle">ซ่อนแผนที่</button>
        </div>
        <div id="tlmTrackBody" class="tlm-track-img-wrap">
          <img id="tlmTrackImg" src="" alt="Track Map">
        </div>
      `;

      // แทรกกล่องแผนที่ไว้เหนือโซนกราฟสมาชิก
      const memberArea = document.getElementById("tlm-member-area") || document.getElementById("telemetry-member-content");
      if (memberArea) memberArea.parentNode.insertBefore(box, memberArea);
      else tlmSec.appendChild(box);

      document.getElementById("tlmTrackToggleBtn").addEventListener("click", (e) => {
        const body = document.getElementById("tlmTrackBody");
        const isHidden = body.style.display === "none";
        body.style.display = isHidden ? "block" : "none";
        e.target.textContent = isHidden ? "ซ่อนแผนที่" : "แสดงแผนที่";
      });

      // ตรวจจับเมื่อมีการเปลี่ยน Dropdown สนามใน Telemetry
      tlmSec.addEventListener("change", (e) => {
        if (e.target.id === "tlm-meeting" || e.target.id === "tlm-session") {
          setTimeout(updateTelemetryTrack, 150);
        }
      });

      function updateTelemetryTrack() {
        const meetSel = document.getElementById("tlm-meeting");
        if (!meetSel || !meetSel.selectedOptions[0]) return;
        const label = meetSel.selectedOptions[0].textContent;
        const url = getTrackImageUrl(label);
        const img = document.getElementById("tlmTrackImg");

        if (!url) { box.style.display = "none"; return; }
        document.getElementById("tlmTrackTitle").textContent = `🗺️ ผังสนาม: ${label}`;
        img.onerror = () => { box.style.display = "none"; }; // ซ่อนเนียนๆ ถ้ารูปสนามนั้นไม่มี
        img.onload = () => { box.style.display = "block"; };
        img.src = url;
      }

      // เช็กครั้งแรกหลังโหลดหน้าเว็บ 1.5 วินาที
      setTimeout(updateTelemetryTrack, 1500);
    }

    // 3. เชื่อมกับหน้า ตารางแข่ง 2027 (คลิกที่แถวตารางเพื่อเปิดดูผังสนาม)
    const modal = document.createElement("div");
    modal.id = "trackMapModal";
    modal.innerHTML = `
      <div class="tm-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h3 id="tmModalTitle" style="margin:0; font-size:20px; color:#fff;">ผังสนาม</h3>
          <button type="button" id="tmModalClose" style="background:#2b2c3a; color:#fff; border:none; width:32px; height:32px; border-radius:50%; cursor:pointer;">✕</button>
        </div>
        <div class="tlm-track-img-wrap">
          <img id="tmModalImg" src="" alt="Circuit Map">
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("tmModalClose").addEventListener("click", () => modal.style.display = "none");
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

        document.addEventListener("click", (e) => {
      const row = e.target.closest("section:not(#history):not(#telemetry) table tbody tr");
      if (!row) return;
      const rowText = row.textContent;
      const url = getTrackImageUrl(rowText);
      if (!url) return;

      const gpName = row.cells[1]?.textContent.trim() || "ผังสนามแข่งขัน";
      const circuitName = row.cells[2]?.textContent.trim() || "";
      document.getElementById("tmModalTitle").textContent = `${gpName} (${circuitName})`;
      const modalImg = document.getElementById("tmModalImg");
      modalImg.onerror = () => { alert("ยังไม่มีภาพผังสนามนี้ในระบบ"); modal.style.display = "none"; };
      modalImg.src = url;
      modal.style.display = "grid";
    });

  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTrackMaps);
  } else {
    initTrackMaps();
  }
})();
