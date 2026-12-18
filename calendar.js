// ===== ตารางแข่ง 2027 (เวลาไทย: เดือน-วัน ชั่วโมง:นาที) =====
// ชื่อสนาม, โซนเวลา, เป็นสปรินต์ไหม, แล้วตามด้วย 5 เซสชัน
const RACES = [
  ["Bahrain", "Asia/Bahrain", true, "03-12 18:30", "03-12 22:30", "03-13 19:00", "03-13 23:00", "03-14 22:00"],
  ["Saudi Arabia", "Asia/Riyadh", false, "03-19 20:30", "03-20 00:00", "03-20 20:30", "03-21 00:00", "03-22 01:00"],
  ["Australia", "Australia/Melbourne", true, "04-02 08:30", "04-02 12:30", "04-03 08:00", "04-03 12:00", "04-04 12:00"],
  ["Japan", "Asia/Tokyo", true, "04-09 09:30", "04-09 13:30", "04-10 09:00", "04-10 13:00", "04-11 13:00"],
  ["China", "Asia/Shanghai", false, "04-16 11:30", "04-16 15:00", "04-17 11:30", "04-17 15:00", "04-18 14:00"],
  ["Miami", "America/New_York", false, "04-30 23:30", "05-01 03:00", "05-01 23:30", "05-02 03:00", "05-03 03:00"],
  ["Canada", "America/Toronto", true, "05-21 23:30", "05-22 03:30", "05-22 23:00", "05-23 03:00", "05-24 02:00"],
  ["Monaco", "Europe/Monaco", true, "06-04 17:30", "06-04 21:30", "06-05 17:00", "06-05 21:00", "06-06 20:00"],
  ["Portugal", "Europe/Lisbon", false, "06-18 19:30", "06-18 23:00", "06-19 18:30", "06-19 22:00", "06-20 21:00"],
  ["Great Britain", "Europe/London", true, "07-02 18:30", "07-02 22:30", "07-03 18:00", "07-03 22:00", "07-04 21:00"],
  ["Austria", "Europe/Vienna", false, "07-09 18:30", "07-09 22:00", "07-10 17:30", "07-10 21:00", "07-11 20:00"],
  ["Belgium", "Europe/Brussels", false, "07-23 18:30", "07-23 22:00", "07-24 17:30", "07-24 21:00", "07-25 20:00"],
  ["Hungary", "Europe/Budapest", false, "07-30 18:30", "07-30 22:00", "07-31 17:30", "07-31 21:00", "08-01 20:00"],
  ["Italy", "Europe/Rome", true, "09-03 17:30", "09-03 21:30", "09-04 17:00", "09-04 21:00", "09-05 20:00"],
  ["Spain", "Europe/Madrid", false, "09-10 18:30", "09-10 22:00", "09-11 17:30", "09-11 21:00", "09-12 20:00"],
  ["Azerbaijan", "Asia/Baku", false, "09-24 15:30", "09-24 19:00", "09-25 15:30", "09-25 19:00", "09-26 18:00"],
  ["Turkey", "Europe/Istanbul", false, "10-01 17:30", "10-01 21:00", "10-02 16:30", "10-02 20:00", "10-03 19:00"],
  ["Singapore", "Asia/Singapore", false, "10-08 16:30", "10-08 20:00", "10-09 16:30", "10-09 20:00", "10-10 19:00"],
  ["United States", "America/Chicago", false, "10-23 00:30", "10-23 04:00", "10-24 00:30", "10-24 04:00", "10-25 03:00"],
  ["Mexico City", "America/Mexico_City", false, "10-30 01:30", "10-30 05:00", "10-31 00:30", "10-31 04:00", "11-01 03:00"],
  ["Brazil", "America/Sao_Paulo", true, "11-05 21:30", "11-06 01:30", "11-06 21:00", "11-07 01:00", "11-08 00:00"],
  ["Las Vegas", "America/Los_Angeles", false, "11-19 07:30", "11-19 11:00", "11-20 07:30", "11-20 11:00", "11-21 11:00"],
  ["Qatar", "Asia/Qatar", true, "12-03 20:30", "12-04 00:30", "12-04 21:00", "12-05 01:00", "12-05 23:00"],
  ["Abu Dhabi", "Asia/Dubai", true, "12-10 16:30", "12-10 20:30", "12-11 17:00", "12-11 21:00", "12-12 20:00"],
];

const SESSIONS = {
  normal: ["FP1", "FP2", "FP3", "Qualifying", "Race"],
  sprint: ["FP1", "Sprint Qualifying", "Sprint", "Qualifying", "Race"]
};
// ความยาวโดยประมาณ (นาที)
const MINUTES = { "FP1": 60, "FP2": 60, "FP3": 60, "Sprint Qualifying": 44, "Sprint": 60, "Qualifying": 60, "Race": 120 };

let ALL = RACES.flatMap(([gp, tz, sprint, ...times], i) =>
  times.map((t, n) => {
    const name = SESSIONS[sprint ? "sprint" : "normal"][n];
    const start = new Date(`2027-${t.replace(" ", "T")}:00+07:00`);
    return { round: i + 1, gp, tz, name, start, end: new Date(+start + MINUTES[name] * 60000) };
  })
);

// ===== ดึงเวลาล่าสุดจาก Jolpica API ถ้าดึงไม่ได้จะใช้ตารางด้านบน =====
let source = "เวลาที่บันทึกไว้";
const API_URL = "https://api.jolpi.ca/ergast/f1/2027.json";
const API_KEYS = {
  "FP1": "FirstPractice", "FP2": "SecondPractice", "FP3": "ThirdPractice",
  "Sprint Qualifying": "SprintQualifying", "Sprint": "Sprint", "Qualifying": "Qualifying"
};

async function loadLiveTimes() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) return;
    const races = (await res.json()).MRData.RaceTable.Races;
    let updated = 0;

    for (let round = 1; round <= RACES.length; round++) {
      const sessions = ALL.filter(s => s.round === round);
      const stored = sessions.find(s => s.name === "Race").start;
      // จับคู่สนามจากวันแข่ง (ห่างกันไม่เกิน 3 วัน)
      const race = races.find(r => Math.abs(new Date(`${r.date}T${r.time || "12:00:00Z"}`) - stored) <= 3 * 86400000);
      if (!race) continue;

      const times = sessions.map(s => {
        const x = s.name === "Race" ? race : race[API_KEYS[s.name]];
        return x && x.date && x.time ? new Date(`${x.date}T${x.time}`) : null;
      });
      if (times.includes(null)) continue; // ข้อมูลไม่ครบ ใช้ของเดิม

      sessions.forEach((s, n) => {
        s.start = times[n];
        s.end = new Date(+times[n] + MINUTES[s.name] * 60000);
      });
      updated++;
    }

    if (updated) {
      ALL.sort((a, b) => a.start - b.start);
      source = updated === RACES.length ? "เวลาจาก API" : "เวลาจาก API บางสนาม";
    }
  } catch (e) {
    console.warn("ดึงข้อมูลจาก API ไม่ได้ ใช้ตารางที่บันทึกไว้", e);
  }
}
loadLiveTimes();
setInterval(loadLiveTimes, 60 * 60 * 1000); // ดึงใหม่ทุก 1 ชั่วโมง

// เซสชันที่กำลังแข่งอยู่ หรืออันถัดไป
const currentSession = () => ALL.find(s => s.end > new Date()) || ALL[ALL.length - 1];

// ให้นาฬิกา Track Time ใช้โซนเวลาของสนามนั้น
const originalUpdateClock = updateClock;
updateClock = (clockId, textId, timeZone) =>
  originalUpdateClock(clockId, textId, clockId === "trackClock" ? currentSession().tz : timeZone);

// แถบบอกสนามและเซสชัน
document.head.insertAdjacentHTML("beforeend", `<style>
  .race-info { order: 3; width: 100%; font-size: 15px; color: var(--muted); }
  .race-info strong { color: var(--text); font-weight: 600; }
  .race-info .live { color: #ff5a55; font-weight: 600; }
</style>`);
const info = document.createElement("div");
info.className = "race-info";
document.querySelector(".topbar").appendChild(info);

function updateInfo() {
  const s = currentSession();
  const now = new Date();
  const when = s.start.toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const min = Math.ceil((s.start - now) / 60000);
  const left = `${Math.floor(min / 1440)} วัน ${Math.floor(min / 60) % 24} ชม. ${min % 60} นาที`;

  let status;
  if (now >= s.end) status = "จบฤดูกาล 2027 แล้ว";
  else if (now >= s.start) status = `<span class="live">● ตอนนี้: ${s.name}</span>`;
  else status = `เซสชันต่อไป: <strong>${s.name}</strong> · ${when} น. · อีก ${left}`;

  info.innerHTML = `สนามที่ ${s.round}: <strong>${s.gp}</strong> | ${status} <small>(${source})</small>`;
}
updateInfo();
setInterval(updateInfo, 1000);
