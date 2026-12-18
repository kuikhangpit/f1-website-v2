const $ = id => document.getElementById(id);
const id = new URLSearchParams(location.search).get("id");
const d = DRIVERS[id];

const CUSTOM_CODES = {
  "Guanyu Zhou": "guazho01",
  "Nyck de Vries": "nycdev01",
  "Kimi Antonelli": "kimant01",
  "Oliver Bearman": "olibea01",
  "Rafael Camara": "rafcam01"
};

if (!d) {
  document.body.innerHTML =
    '<p style="padding:40px">ไม่พบนักขับ <a href="index.html#drivers" style="color:#e10600">กลับหน้านักขับ</a></p>';
} else {
  document.title = `${d.first} ${d.last} | คุยข้างพิต`;
  $("hero").style.setProperty("--team", d.color);

  $("first").textContent = d.first;
  $("last").textContent = d.last;
  $("nation").textContent = d.nation;
  $("team").textContent = d.team;
  $("metaNum").textContent = d.number;

  const toTitle = str => str.trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('_');
  const cleanFirst = toTitle(d.first);
  const cleanLast = toTitle(d.last);
  const folderName = `${cleanFirst}_${cleanLast}`;
  const lookupName = `${cleanFirst.replace(/_/g, ' ')} ${cleanLast.replace(/_/g, ' ')}`;
  const driverCode = CUSTOM_CODES[lookupName] || (cleanFirst.slice(0, 3) + cleanLast.slice(0, 3)).toLowerCase() + '01';
  
  $("num").src = `f1_driver_numbers_2026/${folderName}/${driverCode}_${folderName}_numberwhite.svg`;

  $("flag").classList.add(d.flag);
  $("photo").onerror = () => { $("photo").onerror = null; $("photo").src = PLACEHOLDER; };
  $("photo").src = d.img;
  $("photo").alt = `${d.first} ${d.last}`;

  const val = (obj, k) => (obj && obj[k] != null ? obj[k] : "—");
  
  function renderStats() {
    $("seasonTitle").textContent = `${d.seasonYear} Season`;
    $("seasonStats").innerHTML = SEASON_GROUPS.map(group =>
      `<div class="stat-group">${group.map(([k, label]) =>
        `<div class="stat"><span class="s-label">${label}</span><span class="s-val">${val(d.season, k)}</span></div>`
      ).join("")}</div>`
    ).join("");
    $("careerStats").innerHTML = CAREER_KEYS.map(([k, label]) =>
      `<div class="career-row"><span class="s-label">${label}</span><span class="s-val">${val(d.career, k)}</span></div>`
    ).join("");
  }

  renderStats();
  $("dob").textContent = d.dob;
  $("pob").textContent = d.pob;
  $("bio").innerHTML = d.bio.map(p => `<p>${p}</p>`).join("");

  if (d.quote) {
    $("quoteBox").style.display = "block";
    $("quoteText").textContent = d.quote;
    $("quoteAuthor").textContent = `${d.first} ${d.last}`;
  }

  const ordinal = n => {
    const num = parseInt(n);
    if (isNaN(num)) return "—";
    const s = ["th", "st", "nd", "rd"], v = num % 100;
    return num + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  async function fetchAutoStats() {
    const hasManualSeason = Object.keys(d.season).length > 0;
    const hasManualCareer = Object.keys(d.career).length > 0;
    if (hasManualSeason && hasManualCareer) return;

    const cacheKey = `f1_stats_${id}_${d.seasonYear}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      d.dob = parsed.dob;
      d.season = parsed.season;
      d.career = parsed.career;
      $("dob").textContent = d.dob;
      renderStats();
      return;
    }

    const base = ["https://", "api.", "jolpi.ca", "/ergast/f1"].join("");
    const apiId = d.apiId || id;
    const year = d.seasonYear || 2026;
    const wait = ms => new Promise(res => setTimeout(res, ms));

    async function safeFetch(url) {
      const res = await fetch(url);
      if (!res.ok) return null;
      return res.json();
    }

    try {
      const infoData = await safeFetch(`${base}/drivers/${apiId}.json`);
      const driverInfo = infoData?.MRData?.DriverTable?.Drivers?.[0];
      if (d.dob === "—" && driverInfo?.dateOfBirth) {
        const [y, m, day] = driverInfo.dateOfBirth.split("-");
        d.dob = `${day}/${m}/${y}`;
        $("dob").textContent = d.dob;
      }

      if (!hasManualSeason) {
        await wait(300);
        const stData = await safeFetch(`${base}/${year}/drivers/${apiId}/driverStandings.json`);
        await wait(300);
        const gpData = await safeFetch(`${base}/${year}/drivers/${apiId}/results.json?limit=100`);
        await wait(300);
        const spData = await safeFetch(`${base}/${year}/drivers/${apiId}/sprint.json?limit=100`);

        const gpRaces = gpData?.MRData?.RaceTable?.Races || [];
        let gpPts = 0, gpWins = 0, gpPodiums = 0, gpPoles = 0, gpTop10 = 0, fl = 0, dnf = 0;

        gpRaces.forEach(r => {
          const res = r.Results[0];
          const pos = parseInt(res.position);
          const grid = parseInt(res.grid);
          gpPts += parseFloat(res.points);
          if (pos === 1) gpWins++;
          if (pos <= 3) gpPodiums++;
          if (grid === 1) gpPoles++;
          if (pos <= 10) gpTop10++;
          if (res.FastestLap && res.FastestLap.rank === "1") fl++;
          if (res.status !== "Finished" && !res.status.startsWith("+")) dnf++;
        });

        const spRaces = spData?.MRData?.RaceTable?.Races || [];
        let sPts = 0, sWins = 0, sPodiums = 0, sPoles = 0, sTop10 = 0;

        spRaces.forEach(r => {
          const res = r.SprintResults[0];
          const pos = parseInt(res.position);
          const grid = parseInt(res.grid);
          sPts += parseFloat(res.points);
          if (pos === 1) sWins++;
          if (pos <= 3) sPodiums++;
          if (grid === 1) sPoles++;
          if (pos <= 10) sTop10++;
        });

        const stList = stData?.MRData?.StandingsTable?.StandingsLists || [];
        const pos = stList.length > 0 ? ordinal(stList[0].DriverStandings[0].position) : "—";
        const pts = stList.length > 0 ? stList[0].DriverStandings[0].points : 0;

        d.season = {
          pos, pts,
          gpRaces: gpRaces.length, gpPts, gpWins, gpPodiums, gpPoles, gpTop10, fl, dnf,
          sRaces: spRaces.length, sPts, sWins, sPodiums, sPoles, sTop10
        };
        renderStats();
      }
      if (!hasManualCareer) {
        const WORLD_TITLES = { hamilton: 7, verstappen: 4, alonso: 2, norris: 1, antonelli: 1 };
        const titles = WORLD_TITLES[id] || 0;

        let allRaces = [], offset = 0, total = 1;
        while (offset < total) {
          await wait(300);
          const crData = await safeFetch(`${base}/drivers/${apiId}/results.json?limit=100&offset=${offset}`);
          if (!crData) break;
          total = parseInt(crData.MRData.total) || 0;
          allRaces = allRaces.concat(crData.MRData.RaceTable.Races || []);
          offset += 100;
        }

        let pts = 0, podiums = 0, poles = 0, dnf = 0;
        let bestPos = 999, bestPosCount = 0;
        let bestGrid = 999, bestGridCount = 0;

        allRaces.forEach(r => {
          const res = r.Results[0];
          const p = parseInt(res.position);
          const g = parseInt(res.grid);
          pts += parseFloat(res.points);
          if (p <= 3) podiums++;
          if (g === 1) poles++;
          if (res.status !== "Finished" && !res.status.startsWith("+")) dnf++;

          if (p < bestPos) { bestPos = p; bestPosCount = 1; }
          else if (p === bestPos) { bestPosCount++; }

          if (g > 0 && g < bestGrid) { bestGrid = g; bestGridCount = 1; }
          else if (g === bestGrid) { bestGridCount++; }
        });

        const bestText = bestPos === 999 ? "—" : (bestPosCount > 1 ? `${bestPos} (x${bestPosCount})` : `${bestPos}`);
        const gridText = bestGrid === 999 ? "—" : (bestGridCount > 1 ? `${bestGrid} (x${bestGridCount})` : `${bestGrid}`);

        d.career = {
          gp: allRaces.length,
          pts,
          best: bestText,
          podiums,
          grid: gridText,
          poles,
          titles,
          dnf
        };
        renderStats();
      }

      sessionStorage.setItem(cacheKey, JSON.stringify({
        dob: d.dob,
        season: d.season,
        career: d.career
      }));

    } catch (err) {
      console.error("รายละเอียด Error:", err);
    }
  }

  fetchAutoStats();

  const navLinks = [...document.querySelectorAll(".sub-nav-links a")];
  const setActive = hash => navLinks.forEach(a => a.classList.toggle("active", a.hash === hash));
  setActive("#statistics");
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) setActive("#" + e.target.id);
  }), { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll(".pf-section").forEach(s => io.observe(s));
}

const TRACK_TIMEZONE = "Asia/Bahrain";

function buildClock(id) {
  const svg = document.getElementById(id);
  if (!svg) return;
  svg.innerHTML = [
    '<circle class="face" cx="50" cy="50" r="47"/>',
    ...Array.from({ length: 12 }, (_, i) => `<line class="tick" x1="50" y1="7" x2="50" y2="14" transform="rotate(${i * 30} 50 50)"/>`),
    '<line class="hand hour" x1="50" y1="50" x2="50" y2="27"/>',
    '<line class="hand minute" x1="50" y1="50" x2="50" y2="16"/>',
    '<line class="hand second" x1="50" y1="60" x2="50" y2="12"/>',
    '<circle class="pin" cx="50" cy="50" r="4"/>'
  ].join('');
}

function updateClock(clockId, textId, timeZone) {
  const text = new Date().toLocaleTimeString("en-GB", { timeZone, hourCycle: "h23" });
  const [h, m, s] = text.split(":").map(Number);
  const svg = document.getElementById(clockId);
  if (!svg) return;
  const rotate = (cls, deg) =>
    svg.querySelector(cls).setAttribute("transform", `rotate(${deg} 50 50)`);
  rotate(".hour", (h % 12) * 30 + m * 0.5);
  rotate(".minute", m * 6 + s * 0.1);
  rotate(".second", s * 6);
  document.getElementById(textId).textContent = text;
}

function tick() {
  updateClock("trackClock", "trackTime", TRACK_TIMEZONE);
  updateClock("myClock", "myTime");
}

buildClock("trackClock");
buildClock("myClock");
tick();
setInterval(tick, 250);

document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I','i','J','j','C','c'].includes(e.key)) || (e.ctrlKey && ['U','u'].includes(e.key))) {
    e.preventDefault();
  }
});
