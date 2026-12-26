// ข้อมูลนักขับทั้งหมดสำหรับหน้า driver.html?id=...
// แก้ stats และ bio ของแต่ละคนได้ตามต้องการ (ตอนนี้เป็น "—" รอใส่ค่าจริง)
// รูปนักขับ: ใช้ลิงก์รูปชุดเดียวกับการ์ดหน้าแรก (ขนาดใหญ่ขึ้นสำหรับหน้าโปรไฟล์)
// [โฟลเดอร์ทีม, รหัสนักขับ, เวอร์ชัน(ถ้าต่างจากปกติ)]
const IMG = (team, code, v = "v1740000001") =>
  `https://media.formula1.com/image/upload/c_lfill,w_1320/q_auto/d_common:f1:2026:fallback:driver:2026fallbackdriverright.webp/${v}/common/f1/2026/${team}/${code}/2026${team}${code}right.webp`;
const IMG_MAP = {
  russell: ["mercedes", "georus01"],       antonelli: ["mercedes", "andant01"],
  leclerc: ["ferrari", "chalec01"],        hamilton: ["ferrari", "lewham01"],
  norris: ["mclaren", "lannor01"],         piastri: ["mclaren", "oscpia01"],
  verstappen: ["redbullracing", "maxver01"], hadjar: ["redbullracing", "isahad01"],
  lawson: ["racingbulls", "lialaw01", "v1740000000"], lindblad: ["racingbulls", "arvlin01"],
  gasly: ["alpine", "piegas01"],           colapinto: ["alpine", "fracol01"],
  bearman: ["haasf1team", "olibea01"],     camara: ["haasf1team", "rafcam01"],
  hulkenberg: ["audi", "nichul01"],        bortoleto: ["audi", "gabbor01"],
  sainz: ["williams", "carsai01"],         albon: ["williams", "alealb01"],
  alonso: ["astonmartin", "feralo01"],     stroll: ["astonmartin", "lanstr01"],
  perez: ["cadillac", "serper01"],         bottas: ["cadillac", "valbot01"],
};
// ภาพเงาสำรอง ใช้เฉพาะตอนโหลดรูปไม่ขึ้น
const PLACEHOLDER = "data:image/svg+xml," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 240'>" +
  "<circle cx='100' cy='88' r='42' fill='rgba(255,255,255,.28)'/>" +
  "<path d='M20 240c0-56 36-92 80-92s80 36 80 92z' fill='rgba(255,255,255,.28)'/></svg>"
);

// ===== หัวข้อสถิติ (key ใช้ตอนกรอกข้อมูลของแต่ละคนด้านล่าง) =====
// สถิติฤดูกาล แบ่ง 3 กลุ่ม: ภาพรวม / Grand Prix / Sprint
const SEASON_GROUPS = [
  [["pos", "อันดับฤดูกาล"], ["pts", "คะแนนฤดูกาล"]],
  [["gpRaces", "จำนวนสนาม GP"], ["gpPts", "คะแนน GP"],
   ["gpWins", "ชนะ GP"], ["gpPodiums", "โพเดียม GP"],
   ["gpPoles", "โพล GP"], ["gpTop10", "ติดท็อป 10 GP"],
   ["fl", "ฟาสเตสต์แลป"], ["dnf", "DNF"]],
  [["sRaces", "สนามสปรินต์"], ["sPts", "คะแนนสปรินต์"],
   ["sWins", "ชนะสปรินต์"], ["sPodiums", "โพเดียมสปรินต์"],
   ["sPoles", "โพลสปรินต์"], ["sTop10", "ติดท็อป 10 สปรินต์"]],
];
// สถิติตลอดอาชีพ
const CAREER_KEYS = [
  ["gp", "จำนวน GP ที่ลงแข่ง"], ["pts", "คะแนนรวมอาชีพ"],
  ["best", "ผลแข่งดีที่สุด"], ["podiums", "โพเดียม"],
  ["grid", "ตำแหน่งสตาร์ทดีที่สุด"], ["poles", "โพลโพซิชัน"],
  ["titles", "แชมป์โลก"], ["dnf", "DNF"],
];

const EMPTY_BIO = "ประวัตินักขับ (แก้ข้อความนี้ใน driver-data.js)";

const DRIVERS = {
  // ===== Mercedes =====
  russell:    { first: "George",   last: "Russell",    team: "Mercedes",     number: 63, flag: "gb", nation: "สหราชอาณาจักร", color: "#00a18c" },
  antonelli:  { first: "Kimi",     last: "Antonelli",  team: "Mercedes",     number: 12, flag: "it", nation: "อิตาลี",         color: "#00a18c" },
  // ===== Ferrari =====
  leclerc:    { first: "Charles",  last: "Leclerc",    team: "Ferrari",      number: 16, flag: "mc", nation: "โมนาโก",         color: "#d5002b" },
  hamilton:   { first: "Lewis",    last: "Hamilton",   team: "Ferrari",      number: 44, flag: "gb", nation: "สหราชอาณาจักร", color: "#d5002b" },
  // ===== McLaren =====
  norris:     { first: "Lando",    last: "Norris",     team: "McLaren",      number: 4,  flag: "gb", nation: "สหราชอาณาจักร", color: "#e86f00" },
  piastri:    { first: "Oscar",    last: "Piastri",    team: "McLaren",      number: 81, flag: "au", nation: "ออสเตรเลีย",     color: "#e86f00" },
  // ===== Red Bull =====
  verstappen: { first: "Max",      last: "Verstappen", team: "Red Bull",     number: 3,  flag: "nl", nation: "เนเธอร์แลนด์",   color: "#1e41b8" },
  hadjar:     { first: "Isack",    last: "Hadjar",     team: "Red Bull",     number: 6,  flag: "fr", nation: "ฝรั่งเศส",       color: "#1e41b8" },
  // ===== Racing Bulls =====
  lawson:     { first: "Liam",     last: "Lawson",     team: "Racing Bulls", number: 30, flag: "nz", nation: "นิวซีแลนด์",     color: "#4a6ee0" },
  lindblad:   { first: "Arvid",    last: "Lindblad",   team: "Racing Bulls", number: 41, flag: "gb", nation: "สหราชอาณาจักร", color: "#4a6ee0" },
  // ===== Alpine =====
  gasly:      { first: "Pierre",   last: "Gasly",      team: "Alpine",       number: 10, flag: "fr", nation: "ฝรั่งเศส",       color: "#0a86c9" },
  colapinto:  { first: "Franco",   last: "Colapinto",  team: "Alpine",       number: 43, flag: "ar", nation: "อาร์เจนตินา",    color: "#0a86c9" },
  // ===== Haas =====
  bearman:    { first: "Oliver",   last: "Bearman",    team: "Haas",         number: 87, flag: "gb", nation: "สหราชอาณาจักร", color: "#7a828c" },
  camara:     { first: "Rafael",   last: "Câmara",     team: "Haas",         number: 50, flag: "br", nation: "บราซิล",         color: "#7a828c" },
  // ===== Audi =====
  hulkenberg: { first: "Nico",     last: "Hülkenberg", team: "Audi",         number: 27, flag: "de", nation: "เยอรมนี",        color: "#b3391b" },
  bortoleto:  { first: "Gabriel",  last: "Bortoleto",  team: "Audi",         number: 5,  flag: "br", nation: "บราซิล",         color: "#b3391b" },
  // ===== Williams =====
  sainz:      { first: "Carlos",   last: "Sainz",      team: "Williams",     number: 55, flag: "es", nation: "สเปน",           color: "#1868db" },
  albon:      { first: "Alexander",     last: "Albon",      team: "Williams",     number: 23, flag: "th", nation: "ไทย",            color: "#1868db" },
  // ===== Aston Martin =====
  alonso:     { first: "Fernando", last: "Alonso",     team: "Aston Martin", number: 14, flag: "es", nation: "สเปน",           color: "#00705f" },
  stroll:     { first: "Lance",    last: "Stroll",     team: "Aston Martin", number: 18, flag: "ca", nation: "แคนาดา",         color: "#00705f" },
  // ===== Cadillac =====
  perez:      { first: "Sergio",   last: "Pérez",      team: "Cadillac",     number: 11, flag: "mx", nation: "เม็กซิโก",       color: "#4d525c" },
  bottas:     { first: "Valtteri", last: "Bottas",     team: "Cadillac",     number: 77, flag: "fi", nation: "ฟินแลนด์",       color: "#4d525c" },
};

// ===== ตัวอย่างการกรอกข้อมูลจริง: Russell (ตัวเลขจากสกรีนช็อตที่คุณส่งมา) =====
// คนอื่นกรอกแบบเดียวกัน: Object.assign(DRIVERS.leclerc, { ... })
Object.assign(DRIVERS.russell, {
  seasonYear: 2026,
  season: {
    pos: "3rd", pts: 294,
    gpRaces: 23, gpPts: 260, gpWins: 3, gpPodiums: 9, gpPoles: 6, gpTop10: 19, fl: 2, dnf: 3,
    sRaces: 6, sPts: 34, sWins: 3, sPodiums: 3, sPoles: 3, sTop10: 5,
  },
  career: {
    gp: 175, pts: 1327, best: "1 (x8)", podiums: 33,
    grid: "1 (x14)", poles: 14, titles: 0, dnf: 23,
  },
  dob: "15/02/1998",
  pob: "King's Lynn, England",
  // ชีวประวัติเขียนเองด้วยถ้อยคำของเรา (ไม่ได้ก๊อปมาจากเว็บอื่น) แก้เพิ่มเติมได้ตามใจ
  bio: [
    "จอร์จ รัสเซลล์ นักขับชาวอังกฤษ เกิดที่คิงส์ลินน์ เมืองนอร์ฟอล์ก เริ่มต้นจากสนามโกคาร์ตก่อนไต่ระดับสู่การแข่งรถล้อเปิดอย่างรวดเร็ว",
    "เขาคว้าแชมป์ GP3 ในปี 2017 และแชมป์ Formula 2 ในปี 2018 ติดต่อกัน ก่อนก้าวสู่ Formula 1 ในปี 2019 กับทีม Williams และขึ้นโพเดียมครั้งแรกในปี 2021",
    "ปี 2020 เขาได้รับโอกาสลงแทน Lewis Hamilton ที่ Mercedes ในสนามซาคีร์ และทำผลงานจนเกือบคว้าชัย ก่อนย้ายมาเป็นนักขับประจำของ Mercedes ตั้งแต่ปี 2022 และคว้าชัยชนะครั้งแรกในรายการ São Paulo Grand Prix ปีเดียวกัน",
  ],
});

// ===== Arvid Lindblad =====
Object.assign(DRIVERS.lindblad, {
  seasonYear: 2026,
  season: {
    pos: "11th", pts: 38,
    gpRaces: 23, gpPts: 37, gpWins: 0, gpPodiums: 0, gpPoles: 0, gpTop10: 11, fl: 0, dnf: 4,
    sRaces: 6, sPts: 1, sWins: 0, sPodiums: 0, sPoles: 0, sTop10: 3,
  },
  career: {
    gp: 22, pts: 38, best: "6 (x1)", podiums: 0,
    grid: "5 (x1)", poles: 0, titles: 0, dnf: 5,
  },
  dob: "08/08/2007",
  pob: "London, England",
  bio: [
    "อาร์วิด ลินด์บลัด นักขับดาวรุ่งชาวอังกฤษเชื้อสายสวีเดน-อินเดีย เกิดที่กรุงลอนดอน และเป็นหนึ่งในเพชรเม็ดงามของโครงการ Red Bull Junior Team",
    "เขาสร้างชื่ออย่างรวดเร็วในระดับเยาวชน ทั้งผลงานยอดเยี่ยมใน Italian F4, Formula 3 และการเลื่อนชั้นขึ้นสู่ Formula 2 ตั้งแต่อายุยังน้อย",
    "ด้วยความเร็วที่โดดเด่นเกินวัย ลินด์บลัดได้รับโอกาสก้าวขึ้นสู่เวที Formula 1 ในฤดูกาล 2026 กับทีม Racing Bulls และสามารถทำผลงานเก็บแต้มได้หลายสนามตั้งแต่ฤดูกาลแรก",
  ],
});

// ===== Oliver Bearman =====
Object.assign(DRIVERS.bearman, {
  seasonYear: 2026,
  season: {
    pos: "13th", pts: 24,
    gpRaces: 23, gpPts: 20, gpWins: 0, gpPodiums: 0, gpPoles: 0, gpTop10: 5, fl: 0, dnf: 6,
    sRaces: 6, sPts: 4, sWins: 0, sPodiums: 0, sPoles: 0, sTop10: 2,
  },
  career: {
    gp: 50, pts: 72, best: "4 (x1)", podiums: 0,
    grid: "6 (x1)", poles: 0, titles: 0, dnf: 9,
  },
  dob: "08/05/2005",
  pob: "Chelmsford, England",
  bio: [
    "โอลิเวอร์ แบร์แมน นักขับชาวอังกฤษ เกิดที่เมืองเชล์มสฟอร์ด เติบโตมาจากโครงการ Ferrari Driver Academy และกวาดแชมป์ Italian F4 กับ ADAC F4 ในปี 2021",
    "เขาแจ้งเกิดอย่างเต็มตัวใน Formula 1 ปี 2024 เมื่อถูกเรียกตัวกะทันหันให้ลงขับแทน คาร์ลอส ซายน์ซ ที่ทีม Ferrari ในรายการ Saudi Arabian Grand Prix และจบการแข่งขันในอันดับที่ 7 ได้อย่างน่าประทับใจ",
    "จากผลงานอันยอดเยี่ยม แบร์แมนจึงได้รับสัญญาเป็นนักขับตัวจริงของทีม Haas และก้าวขึ้นมาเป็นกำลังสำคัญในการเก็บคะแนนสะสมให้กับทีมอย่างต่อเนื่อง",
  ],
});

// ===== Rafael Câmara =====
Object.assign(DRIVERS.camara, {
  seasonYear: 2026,
  season: {
    pos: "25th", pts: 0,
    gpRaces: 4, gpPts: 0, gpWins: 0, gpPodiums: 0, gpPoles: 0, gpTop10: 0, fl: 0, dnf: 0,
    sRaces: 0, sPts: 0, sWins: 0, sPodiums: 0, sPoles: 0, sTop10: 0,
  },
  career: {
    gp: 4, pts: 0, best: "15 (x1)", podiums: 0,
    grid: "11 (x1)", poles: 0, titles: 0, dnf: 0,
  },
  dob: "05/05/2005",
  pob: "Recife, Brazil",
  bio: [
    "ราฟาเอล คามารา นักขับดาวรุ่งชาวบราซิล เกิดที่เมืองเรซิเฟ เป็นผลผลิตจากโครงการพัฒนานักขับของ Ferrari Driver Academy",
    "เขาสร้างผลงานยอดเยี่ยมในระดับเยาวชนด้วยการคว้าแชมป์ Formula Regional European Championship ในปี 2024 และไต่เต้าขึ้นสู่ Formula 3 อย่างแข็งแกร่ง",
    "คามาราได้รับโอกาสลงสนามในเวที Formula 1 ฤดูกาล 2026 กับทีม Haas โดยลงแข่งไปทั้งหมด 4 กรังด์ปรีซ์และทำผลงานจบการแข่งขันได้ครบทุกสนาม",
  ],
});


// ===== คำคมประจำตัวนักขับทั้ง 22 คน =====
const DRIVER_QUOTES = {
  russell:    "I'M HERE TO WIN WORLD CHAMPIONSHIPS, NOT JUST TO TAKE PART.",
  antonelli:  "RACING FOR MERCEDES IS A BIG RESPONSIBILITY, BUT AT THE SAME TIME IT’S A GREAT OPPORTUNITY AND A PRIVILEGE.",
  leclerc:    "WHATEVER THE POSITION IS AT STAKE, YOU'VE GOT TO DO YOUR ABSOLUTE BEST AS A DRIVER WHETHER YOU'RE FIGHTING FOR THE FIFTH, FOURTH OR FIRST POSITION.",
  hamilton:   "DRIVING A SCUDERIA FERRARI HP CAR FOR THE FIRST TIME WAS ONE OF THE BEST FEELINGS OF MY LIFE.",
  norris:     "I'M READY TO BRING THE FIGHT TO EVERYONE.",
  piastri:    "I LIKE CARS, I LIKE RACING, BUT I THINK THE COMPETITION SIDE OF THINGS IS PROBABLY THE NUMBER ONE THING.",
  verstappen: "I HATE LOSING!",
  hadjar:     "I’M SOMEONE WHO FOUGHT HIS WAY TO F1 THE HARD WAY.",
  lawson:     "I'M NOT HERE TO MAKE FRIENDS. I'M HERE TO WIN - THAT'S WHAT I'M FOCUSED ON DOING.",
  lindblad:   "SINCE I STARTED THIS JOURNEY AT FIVE YEARS OLD, IT WAS ALWAYS MY GOAL TO BE IN FORMULA 1 SO IT’S A PROUD MOMENT TO TAKE THIS STEP.",
  gasly:      "THE MOMENT I LOVE THE MOST IS WHENEVER I GET IN THAT CAR, FIGHTING THE BEST 19 DRIVERS IN THE WORLD, AND THIS EXERCISE OF BEATING THEM.",
  colapinto:  "I WILL GIVE IT MY ALL TO DELIVER THE BEST POSSIBLE RESULTS.",
  bearman:    "I’M A COMPETITIVE GUY, I LIKE TO BE GOOD AT EVERYTHING I DO.",
  camara:     "",
  hulkenberg: "YOU’VE GOT TO BE THERE WHEN THE OPPORTUNITY PRESENTS ITSELF, BECAUSE THE RACE IS NOT OVER UNTIL IT’S OVER.",
  bortoleto:  "I WANT TO BE ABLE TO FIGHT FOR THINGS AND TO MAKE MY COUNTRY PROUD OF EVERYTHING I CAN ACHIEVE.",
  sainz:      "I ALWAYS PERFORM AT MY BEST WHEN I JUST DON’T CARE ABOUT THE SITUATION AND HAVE A SINGLE MENTALITY THAT IT’S JUST GO FOR IT.",
  albon:      "I’M READY TO WIN RACES, TO FIGHT FOR A CHAMPIONSHIP.",
  alonso:     "I NEVER REGRET ANYTHING.",
  stroll:     "WE’VE GROWN SO MUCH AS A TEAM AND THERE’S STILL SO MUCH MORE TO LOOK FORWARD TO.",
  perez:      "",
  bottas:     ""
};

Object.entries(DRIVERS).forEach(([id, d]) => {
  d.quote = DRIVER_QUOTES[id] || "";
});


// ค่าเริ่มต้นของทุกคน (ช่องที่ยังไม่กรอกจะแสดงเป็น "—")
Object.entries(DRIVERS).forEach(([id, d]) => {
  d.img = d.img || IMG(...IMG_MAP[id]);
  d.seasonYear = d.seasonYear || 2027;
  d.season = d.season || {};
  d.career = d.career || {};
  d.dob = d.dob || "—";
  d.pob = d.pob || "—";
  d.bio = d.bio || [EMPTY_BIO];
});

// ===== Kimi Antonelli =====
Object.assign(DRIVERS.antonelli, {
  seasonYear: 2026,
  season: {
    pos: "1st", pts: 442,
    gpRaces: 23, gpPts: 411, gpWins: 10, gpPodiums: 18, gpPoles: 7, gpTop10: 21, fl: 9, dnf: 1,
    sRaces: 6, sPts: 31, sWins: 1, sPodiums: 2, sPoles: 0, sTop10: 6,
  },
  career: {
    gp: 47, pts: 592, best: "1 (x10)", podiums: 21,
    grid: "1 (x7)", poles: 7, titles: 1, dnf: 5,
  },
  dob: "25/08/2006",
  pob: "Bologna, Italy",
  bio: [
    "อันเดรีย คิมี่ อันโตเนลลี นักขับดาวรุ่งชาวอิตาลี เกิดที่เมืองโบโลญญา เติบโตมาในครอบครัวมอเตอร์สปอร์ตและเป็นเด็กปั้นในอคาเดมีของ Mercedes ตั้งแต่อายุยังน้อย",
    "เขากวาดแชมป์ระดับเยาวชนอย่างต่อเนื่อง ทั้งแชมป์ Italian F4, ADAC Formula 4 และ Formula Regional ก่อนก้าวข้ามรุ่นสู่ Formula 2 ในปี 2024 และเลื่อนชั้นขึ้นสู่ Formula 1 กับทีม Mercedes ในปี 2025",
    "ในฤดูกาล 2026 อันโตเนลลีสร้างประวัติศาสตร์คว้าแชมป์โลก Formula 1 สมัยแรกได้สำเร็จ ด้วยผลงานอันยอดเยี่ยมตลอดฤดูกาล",
  ],
});

// ===== Lando Norris =====
Object.assign(DRIVERS.norris, {
  seasonYear: 2026,
  season: {
    pos: "4th", pts: 284,
    gpRaces: 23, gpPts: 251, gpWins: 3, gpPodiums: 7, gpPoles: 4, gpTop10: 19, fl: 2, dnf: 3,
    sRaces: 6, sPts: 33, sWins: 1, sPodiums: 4, sPoles: 1, sTop10: 6,
  },
  career: {
    gp: 174, pts: 1714, best: "1 (x14)", podiums: 51,
    grid: "1 (x20)", poles: 20, titles: 1, dnf: 18,
  },
  dob: "13/11/1999",
  pob: "Bristol, England",
  bio: [
    "แลนโด นอร์ริส นักขับชาวอังกฤษ เกิดที่เมืองบริสตอล เริ่มต้นเส้นทางสายความเร็วจากรถโกคาร์ตตั้งแต่อายุ 7 ขวบ ก่อนก้าวขึ้นคว้าแชมป์ระดับเยาวชนมากมาย รวมถึงแชมป์ FIA Formula 3 European Championship ในปี 2017",
    "เขาเลื่อนชั้นสู่ Formula 1 ในปี 2019 กับทีม McLaren และกลายเป็นกำลังหลักในการพาทีมกลับคืนสู่ความยิ่งใหญ่อีกครั้ง โดยคว้าชัยชนะครั้งแรกในชีวิตได้สำเร็จที่รายการ Miami Grand Prix ปี 2024",
    "ด้วยความเร็วที่สม่ำเสมอและทักษะการขับที่เฉียบคม นอร์ริสสามารถก้าวขึ้นคว้าแชมป์โลก Formula 1 มาครองได้สำเร็จ และยังคงเป็นหัวหอกสำคัญของ McLaren อย่างต่อเนื่อง",
  ],
});

// ===== Charles Leclerc =====
Object.assign(DRIVERS.leclerc, {
  seasonYear: 2026,
  season: {
    pos: "6th", pts: 262,
    gpRaces: 23, gpPts: 228, gpWins: 1, gpPodiums: 6, gpPoles: 0, gpTop10: 20, fl: 4, dnf: 3,
    sRaces: 6, sPts: 34, sWins: 0, sPodiums: 4, sPoles: 0, sTop10: 6,
  },
  career: {
    gp: 194, pts: 1934, best: "1 (x9)", podiums: 56,
    grid: "1 (x27)", poles: 27, titles: 0, dnf: 26,
  },
  dob: "16/10/1997",
  pob: "Monte Carlo, Monaco",
  bio: [
    "ชาร์ลส์ เลอแคลร์ นักขับชาวโมนาโก เกิดที่มอนติคาร์โล เติบโตมากับความหลงใหลในความเร็วและเป็นผลผลิตจากโครงการ Ferrari Driver Academy",
    "เขาคว้าแชมป์ GP3 ในปี 2016 และแชมป์ Formula 2 ในปี 2017 ได้ตั้งแต่ฤดูกาลแรกที่ลงแข่ง ก่อนเปิดตัวใน Formula 1 ปี 2018 กับทีม Sauber และย้ายสู่ทีมใหญ่ Scuderia Ferrari ในปี 2019",
    "เลอแคลร์ขึ้นชื่อเรื่องความเร็วในรอบควอลิฟายที่หาตัวจับยาก และสร้างความประทับใจให้แฟนม้าลำพองด้วยการคว้าชัยชนะในบ้านเกิดที่ Monaco Grand Prix ในปี 2024 รวมถึงชัยชนะที่ซิลเวอร์สโตนในฤดูกาล 2026",
  ],
});


// ===== Lewis Hamilton =====
Object.assign(DRIVERS.hamilton, {
  seasonYear: 2026,
  season: {
    pos: "5th", pts: 283,
    gpRaces: 23, gpPts: 256, gpWins: 1, gpPodiums: 7, gpPoles: 1, gpTop10: 22, fl: 2, dnf: 1,
    sRaces: 6, sPts: 27, sWins: 0, sPodiums: 3, sPoles: 1, sTop10: 6,
  },
  career: {
    gp: 403, pts: 5301.5, best: "1 (x106)", podiums: 209,
    grid: "1 (x105)", poles: 105, titles: 7, dnf: 35,
  },
  dob: "07/01/1985",
  pob: "Stevenage, England",
  bio: [
    "เซอร์ ลูอิส แฮมิลตัน นักขับชาวอังกฤษ เกิดที่เมืองสตีฟเนจ เริ่มต้นจากรถโกคาร์ตตั้งแต่อายุ 8 ขวบ และเข้าสู่โครงการพัฒนานักขับของ McLaren ตั้งแต่อายุ 13 ปี ก่อนก้าวขึ้นมาสร้างประวัติศาสตร์เป็นหนึ่งในนักขับที่ยิ่งใหญ่ที่สุดตลอดกาลของ Formula 1",
    "เขาเปิดตัวใน Formula 1 ปี 2007 และคว้าแชมป์โลกสมัยแรกได้ในปี 2008 กับ McLaren ก่อนย้ายไปสร้างยุคทองกับทีม Mercedes ตั้งแต่ปี 2013 และกวาดแชมป์โลกเพิ่มอีก 6 สมัย จนทำสถิติแชมป์โลกสูงสุดตลอดกาล 7 สมัยเทียบเท่า มิชาเอล ชูมัคเกอร์",
    "แฮมิลตันเป็นเจ้าของสถิติชนะเลิศการแข่งขัน ขึ้นโพเดียม และคว้าตำแหน่งโพลโพซิชันสูงสุดในประวัติศาสตร์ F1 ก่อนตัดสินใจย้ายมาสวมชุดแข่งสีแดงของ Scuderia Ferrari ตั้งแต่ฤดูกาล 2025 เป็นต้นมา",
  ],
});


// ===== Max Verstappen =====
Object.assign(DRIVERS.verstappen, {
  seasonYear: 2026,
  season: {
    pos: "2nd", pts: 341,
    gpRaces: 23, gpPts: 321, gpWins: 5, gpPodiums: 14, gpPoles: 3, gpTop10: 19, fl: 3, dnf: 4,
    sRaces: 6, sPts: 20, sWins: 1, sPodiums: 1, sPoles: 1, sTop10: 6,
  },
  career: {
    gp: 256, pts: 3785.5, best: "1 (x76)", podiums: 141,
    grid: "1 (x51)", poles: 51, titles: 4, dnf: 37,
  },
  dob: "30/09/1997",
  pob: "Hasselt, Belgium",
  bio: [
    "แม็กซ์ เวอร์สแตพเพน นักขับสัญชาติดัตช์ เกิดที่เมืองฮัสเซลต์ ประเทศเบลเยียม ในครอบครัวนักแข่งรถ เขาสร้างประวัติศาสตร์เป็นนักขับอายุน้อยที่สุดที่ลงแข่ง Formula 1 ด้วยวัยเพียง 17 ปี กับทีม Toro Rosso ในปี 2015",
    "ปี 2016 เขาถูกดันขึ้นสู่ทีมชุดใหญ่ Red Bull Racing และคว้าชัยชนะได้ทันทีตั้งแต่สนามแรกที่ลงขับให้ทีมในรายการ Spanish Grand Prix กลายเป็นแชมป์กรังด์ปรีซ์ที่อายุน้อยที่สุดในประวัติศาสตร์",
    "ด้วยสไตล์การขับที่ดุดันและแม่นยำ เวอร์สแตพเพนก้าวขึ้นครองความยิ่งใหญ่ด้วยการคว้าแชมป์โลก Formula 1 ติดต่อกัน 4 สมัย ตั้งแต่ปี 2021 ถึง 2024 และยังคงเป็นกำลังหลักในการลุ้นแชมป์ของ Red Bull อย่างต่อเนื่อง",
  ],
});


// ===== Isack Hadjar =====
Object.assign(DRIVERS.hadjar, {
  seasonYear: 2026,
  season: {
    pos: "8th", pts: 130,
    gpRaces: 20, gpPts: 130, gpWins: 0, gpPodiums: 3, gpPoles: 1, gpTop10: 16, fl: 0, dnf: 2,
    sRaces: 5, sPts: 0, sWins: 0, sPodiums: 0, sPoles: 0, sTop10: 2,
  },
  career: {
    gp: 43, pts: 181, best: "3 (x4)", podiums: 4,
    grid: "1 (x1)", poles: 1, titles: 0, dnf: 5,
  },
  dob: "28/09/2004",
  pob: "Paris, France",
  bio: [
    "ไอแซค ฮัดจาร์ นักขับชาวฝรั่งเศส-แอลจีเรีย เกิดที่กรุงปารีส เริ่มต้นเส้นทางสายความเร็วจากรถโกคาร์ตก่อนเข้าร่วมโครงการพัฒนานักขับเยาวชนของ Red Bull Junior Team ในปี 2022",
    "เขาทำผลงานได้อย่างโดดเด่นใน Formula 3 และก้าวขึ้นคว้ารองแชมป์ FIA Formula 2 ในปี 2024 จนได้รับโอกาสเลื่อนชั้นสู่ Formula 1 กับทีม Racing Bulls ในฤดูกาล 2025",
    "ด้วยความเร็วและฟอร์มการขับที่พัฒนาอย่างก้าวกระโดด ฮัดจาร์ถูกดึงตัวขึ้นสู่ทีมชุดใหญ่ Red Bull Racing ในปี 2026 และสร้างผลงานคว้าตำแหน่งโพลโพซิชันแรกในชีวิตได้สำเร็จ",
  ],
});

// ===== Oscar Piastri =====
Object.assign(DRIVERS.piastri, {
  seasonYear: 2026,
  season: {
    pos: "7th", pts: 200,
    gpRaces: 23, gpPts: 179, gpWins: 0, gpPodiums: 5, gpPoles: 0, gpTop10: 16, fl: 0, dnf: 1,
    sRaces: 6, sPts: 21, sWins: 0, sPodiums: 1, sPoles: 0, sTop10: 5,
  },
  career: {
    gp: 91, pts: 999, best: "1 (x9)", podiums: 31,
    grid: "1 (x6)", poles: 6, titles: 0, dnf: 8,
  },
  dob: "06/04/2001",
  pob: "Melbourne, Australia",
  bio: [
    "ออสการ์ ปิอัสตรี นักขับชาวออสเตรเลีย เกิดที่เมืองเมลเบิร์น สร้างสถิติอันน่าทึ่งในระดับเยาวชนด้วยการคว้าแชมป์ Formula Renault Eurocup (2019), FIA Formula 3 (2020) และ FIA Formula 2 (2021) ติดต่อกัน 3 ปีซ้อนตั้งแต่ปีแรกที่ลงแข่งทุกรายการ",
    "เขาเปิดตัวใน Formula 1 ปี 2023 กับทีม McLaren และทำผลงานได้อย่างโดดเด่นจนคว้ารางวัล Rookie of the Year พร้อมชัยชนะในรอบสปรินต์ที่กาตาร์",
    "ปิอัสตรีคว้าชัยชนะในรายการกรังด์ปรีซ์ครั้งแรกในชีวิตที่ Hungarian Grand Prix ปี 2024 และกลายเป็นกำลังหลักสำคัญของทีม McLaren ในการต่อสู้ลุ้นแชมป์อย่างต่อเนื่อง",
  ],
});

// ===== Liam Lawson =====
Object.assign(DRIVERS.lawson, {
  pob: "Hastings, New Zealand",
  bio: [
    "เลียม ลอว์สัน นักขับชาวนิวซีแลนด์ เกิดที่เมืองเฮสติงส์ เริ่มต้นเส้นทางมอเตอร์สปอร์ตจากรถโกคาร์ตก่อนก้าวเข้าสู่โครงการ Red Bull Junior Team ในปี 2019",
    "เขาทำผลงานโดดเด่นในหลายรายการ ทั้งรองแชมป์ DTM และอันดับ 3 ในศึก FIA Formula 2 รวมถึงเคยไปสร้างชื่อในรายการ Super Formula ของญี่ปุ่น",
    "ลอว์สันได้รับโอกาสลงขับแทนใน Formula 1 หลายครั้งก่อนคว้าที่นั่งตัวจริงเต็มฤดูกาลกับทีม Racing Bulls และกลายเป็นกำลังหลักของทีมในปัจจุบัน",
  ],
});

// ===== Arvid Lindblad =====
Object.assign(DRIVERS.lindblad, {
  pob: "London, England",
  bio: [
    "อาร์วิด ลินด์บลัด นักขับดาวรุ่งชาวอังกฤษเชื้อสายสวีเดน-อินเดีย เกิดที่กรุงลอนดอน และเป็นหนึ่งในเพชรเม็ดงามของโครงการ Red Bull Junior Team",
    "เขาสร้างชื่ออย่างรวดเร็วในระดับเยาวชน ทั้งผลงานยอดเยี่ยมใน Italian F4, Formula 3 และการเลื่อนชั้นขึ้นสู่ Formula 2 ตั้งแต่อายุยังน้อย",
    "ด้วยความเร็วที่โดดเด่นเกินวัย ลินด์บลัดได้รับโอกาสก้าวขึ้นสู่เวที Formula 1 ในฤดูกาล 2026 กับทีม Racing Bulls",
  ],
});

// ===== Pierre Gasly =====
Object.assign(DRIVERS.gasly, {
  pob: "Rouen, France",
  bio: [
    "ปิแอร์ แกสลีย์ นักขับชาวฝรั่งเศส เกิดที่เมืองรูอ็อง เริ่มต้นเส้นทางสายความเร็วจากโกคาร์ตและคว้าแชมป์ GP2 Series ได้สำเร็จในปี 2016",
    "เขาเปิดตัวใน Formula 1 ปี 2017 กับทีม Toro Rosso ก่อนถูกดันขึ้นทีมชุดใหญ่ Red Bull Racing ในปี 2019 และกลับมาสร้างปาฏิหาริย์คว้าชัยชนะครั้งแรกในชีวิตที่รายการ Italian Grand Prix ปี 2020 กับทีม AlphaTauri",
    "ตั้งแต่ปี 2023 แกสลีย์ย้ายมาร่วมทัพทีมสัญชาติฝรั่งเศสอย่าง Alpine และรับบทบาทผู้นำในการพัฒนาทีมอย่างต่อเนื่อง",
  ],
});

// ===== Franco Colapinto =====
Object.assign(DRIVERS.colapinto, {
  pob: "Pilar, Argentina",
  bio: [
    "ฟรังโก โคลาปินโต นักขับชาวอาร์เจนตินา เกิดที่เมืองปิลาร์ เริ่มต้นแข่งโกคาร์ตตั้งแต่อายุ 9 ขวบ ก่อนย้ายมาเก็บเกี่ยวประสบการณ์ในยุโรปและคว้าแชมป์ Spanish F4 ในปี 2019",
    "เขาสร้างความฮือฮาเมื่อถูกเรียกตัวขึ้นขับแทนใน Formula 1 ช่วงท้ายฤดูกาล 2024 กับทีม Williams และสามารถเก็บแต้มได้ทันทีตั้งแต่สนามที่สองที่ลงแข่งในอาเซอร์ไบจาน",
    "ด้วยฟอร์มการขับที่ดุดันและฐานแฟนคลับที่เหนียวแน่น โคลาปินโตได้รับโอกาสลงแข่งเต็มฤดูกาลใน Formula 1 กับทีม Alpine",
  ],
});

// ===== Oliver Bearman =====
Object.assign(DRIVERS.bearman, {
  pob: "Chelmsford, England",
  bio: [
    "โอลิเวอร์ แบร์แมน นักขับชาวอังกฤษ เกิดที่เมืองเชล์มสฟอร์ด เติบโตมาจากโครงการ Ferrari Driver Academy และกวาดแชมป์ Italian F4 กับ ADAC F4 ในปี 2021",
    "เขาแจ้งเกิดอย่างเต็มตัวใน Formula 1 ปี 2024 เมื่อถูกเรียกตัวกะทันหันให้ลงขับแทน คาร์ลอส ซายน์ซ ที่ทีม Ferrari ในรายการ Saudi Arabian Grand Prix และจบการแข่งขันในอันดับที่ 7 ได้อย่างน่าประทับใจ",
    "จากผลงานอันยอดเยี่ยม แบร์แมนจึงได้รับสัญญาเป็นนักขับตัวจริงของทีม Haas และก้าวขึ้นมาเป็นกำลังสำคัญของทีม",
  ],
});

// ===== Rafael Câmara =====
Object.assign(DRIVERS.camara, {
  pob: "Recife, Brazil",
  bio: [
    "ราฟาเอล คามารา นักขับดาวรุ่งชาวบราซิล เกิดที่เมืองเรซิเฟ เป็นผลผลิตจากโครงการพัฒนานักขับของ Ferrari Driver Academy",
    "เขาสร้างผลงานยอดเยี่ยมในระดับเยาวชนด้วยการคว้าแชมป์ Formula Regional European Championship ในปี 2024 และไต่เต้าขึ้นสู่ Formula 3 อย่างแข็งแกร่ง",
    "คามาราได้รับโอกาสก้าวเข้าสู่เวที Formula 1 ในฤดูกาล 2026 กับทีม Haas เพื่อสืบสานตำนานนักขับชาวบราซิลบนกริดสตาร์ท",
  ],
});

// ===== Nico Hülkenberg =====
Object.assign(DRIVERS.hulkenberg, {
  pob: "Emmerich am Rhein, Germany",
  bio: [
    "นิโก ฮูลเคนเบิร์ก นักขับจอมเก๋าชาวเยอรมัน เจ้าของแชมป์ GP2 Series ปี 2009 และแชมป์รายการระดับตำนานอย่าง Le Mans 24 Hours ในปี 2015",
    "เขาเปิดตัวใน Formula 1 ปี 2010 กับทีม Williams และสร้างชื่อจากการคว้าตำแหน่งโพลโพซิชันตั้งแต่ปีแรก ก่อนผ่านประสบการณ์กับหลายทีมทั้ง Force India, Renault และ Haas",
    "ฮูลเคนเบิร์กได้รับความไว้วางใจให้เป็นหัวหอกสำคัญในการนำทัพทีมโรงงาน Audi เข้าสู่ยุคใหม่ของ Formula 1 ในฤดูกาล 2026",
  ],
});

// ===== Gabriel Bortoleto =====
Object.assign(DRIVERS.bortoleto, {
  pob: "São Paulo, Brazil",
  bio: [
    "กาเบรียล บอร์โตเลโต นักขับชาวบราซิล เกิดที่เมืองเซาเปาโล สร้างชื่อจากการคว้าแชมป์ FIA Formula 3 ในปี 2023 และคว้าแชมป์ FIA Formula 2 ต่อเนื่องในฤดูกาลถัดมา",
    "ด้วยดีกรีแชมป์ระดับจูเนียร์ 2 รุ่นซ้อน เขาถูกดึงตัวเข้าสู่ Formula 1 ในปี 2025 กับทีม Sauber ก่อนเปลี่ยนผ่านสู่ทีมโรงงาน Audi เต็มตัวในปี 2026",
    "บอร์โตเลโตขึ้นชื่อเรื่องความนิ่งเกินอายุและการบริหารจัดการยางที่ยอดเยี่ยมตลอดระยะทางการแข่งขัน",
  ],
});

// ===== Carlos Sainz =====
Object.assign(DRIVERS.sainz, {
  pob: "Madrid, Spain",
  bio: [
    "คาร์ลอส ซายน์ซ จูเนียร์ นักขับชาวสเปน เกิดที่กรุงมาดริด ลูกชายของตำนานแชมป์แรลลี่โลก คาร์ลอส ซายน์ซ ซีเนียร์ เริ่มต้นใน F1 ปี 2015 กับทีม Toro Rosso",
    "เขาผ่านการเก็บเกี่ยวประสบการณ์กับ Renault และ McLaren ก่อนย้ายร่วมทีม Scuderia Ferrari ในปี 2021 และคว้าชัยชนะในระดับกรังด์ปรีซ์มาครองได้หลายสนาม รวมถึงชัยชนะที่สิงคโปร์และออสเตรเลีย",
    "ตั้งแต่ฤดูกาล 2025 ซายน์ซตัดสินใจรับความท้าทายใหม่ด้วยการย้ายมาร่วมทีม Williams เพื่อช่วยฟื้นฟูความยิ่งใหญ่ให้กับทีมเก่าแก่แห่งนี้",
  ],
});

// ===== Alex Albon =====
Object.assign(DRIVERS.albon, {
  pob: "London, England",
  bio: [
    "อเล็กซานเดอร์ อัลบอน อังศุสิงห์ นักขับลูกครึ่งไทย-อังกฤษ เกิดที่กรุงลอนดอน และลงแข่งขันภายใต้ธงชาติไทยในเวที Formula 1",
    "เขาเปิดตัวใน F1 ปี 2019 กับทีม Toro Rosso ก่อนถูกดันขึ้นทีมชุดใหญ่ Red Bull Racing ในช่วงกลางฤดูกาลเดียวกัน และสามารถขึ้นโพเดียมได้สำเร็จในฤดูกาล 2020",
    "อัลบอนย้ายมาร่วมทีม Williams ตั้งแต่ปี 2022 และกลายเป็นกำลังหลักที่ช่วยพาทีมเก็บแต้มสำคัญได้อย่างต่อเนื่อง",
  ],
});

// ===== Fernando Alonso =====
Object.assign(DRIVERS.alonso, {
  pob: "Oviedo, Spain",
  bio: [
    "เฟอร์นันโด อลอนโซ ยอดนักขับระดับตำนานชาวสเปน เกิดที่เมืองโอเบียโด เริ่มต้นใน Formula 1 ปี 2001 และสร้างประวัติศาสตร์คว้าแชมป์โลก 2 สมัยติดต่อกันในปี 2005 และ 2006 กับทีม Renault",
    "ตลอดเส้นทางอาชีพที่ยาวนานกว่าสองทศวรรษ เขาผ่านการขับให้ทีมชั้นนำอย่าง McLaren, Ferrari และ Alpine รวมถึงคว้าแชมป์ Le Mans 24 Hours ได้ถึง 2 สมัย",
    "อลอนโซย้ายร่วมทีม Aston Martin ตั้งแต่ปี 2023 และยังคงโชว์ความเร็วระดับแถวหน้าแม้อายุจะก้าวเข้าสู่เลขสี่แล้วก็ตาม",
  ],
});

// ===== Lance Stroll =====
Object.assign(DRIVERS.stroll, {
  pob: "Montreal, Canada",
  bio: [
    "แลนซ์ สโตรลล์ นักขับชาวแคนาดา เกิดที่เมืองมอนทรีออล คว้าแชมป์ FIA Formula 3 European Championship ในปี 2016 ก่อนก้าวขึ้นสู่ Formula 1 ในปี 2017 กับทีม Williams",
    "เขาสร้างสถิติเป็นนักขับรุกกี้ที่อายุน้อยที่สุดที่ขึ้นโพเดียมได้ในรายการ Azerbaijan Grand Prix ปี 2017 และคว้าตำแหน่งโพลโพซิชันแรกในชีวิตได้ที่ตุรกีในปี 2020",
    "สโตรลล์ลงแข่งขันให้กับทีม Aston Martin อย่างต่อเนื่อง และเป็นกำลังสำคัญในการเก็บคะแนนสะสมให้กับทีม",
  ],
});

// ===== Sergio Pérez =====
Object.assign(DRIVERS.perez, {
  pob: "Guadalajara, Mexico",
  bio: [
    "เซร์คิโอ เปเรซ นักขับชาวเม็กซิกัน เกิดที่เมืองกวาดาลาฮารา เปิดตัวใน Formula 1 ปี 2011 กับทีม Sauber และสร้างชื่อจากการเป็นนักขับที่ถนอมยางได้อย่างยอดเยี่ยม",
    "เขาคว้าชัยชนะครั้งแรกในชีวิตในรายการ Sakhir Grand Prix ปี 2020 ก่อนย้ายร่วมทีม Red Bull Racing ในปี 2021 และมีส่วนสำคัญในการช่วยทีมคว้าแชมป์โลกประเภททีมผู้สร้าง รวมถึงคว้าชัยชนะในสนามระดับตำนานอย่างโมนาโก",
    "ในฤดูกาล 2026 เปเรซกลับมาลงสนามอีกครั้งในฐานะนักขับตัวหลักของทีมน้องใหม่อย่าง Cadillac",
  ],
});

// ===== Valtteri Bottas =====
Object.assign(DRIVERS.bottas, {
  pob: "Nastola, Finland",
  bio: [
    "วัลต์เตรี บอตทาส นักขับชาวฟินแลนด์ เกิดที่เมืองนาสโตลา เริ่มต้นใน Formula 1 ปี 2013 กับทีม Williams และทำผลงานขึ้นโพเดียมได้อย่างสม่ำเสมอ",
    "ปี 2017 เขาย้ายร่วมทีม Mercedes และเป็นกำลังหลักสำคัญในการพาทีมคว้าแชมป์โลกประเภททีมผู้สร้าง 5 สมัยติดต่อกัน พร้อมคว้าชัยชนะในระดับกรังด์ปรีซ์ถึง 10 สนาม",
    "หลังเก็บเกี่ยวประสบการณ์กับ Alfa Romeo และ Sauber บอตทาสได้รับความไว้วางใจให้นำประสบการณ์ทั้งหมดมาช่วยบุกเบิกทีม Cadillac ในฤดูกาล 2026",
  ],
});


const API_ID_MAP = {
  russell: "russell",         antonelli: "antonelli",
  leclerc: "leclerc",         hamilton: "hamilton",
  norris: "norris",           piastri: "piastri",
  verstappen: "max_verstappen", hadjar: "hadjar",
  lawson: "lawson",           lindblad: "lindblad",
  gasly: "gasly",             colapinto: "colapinto",
  bearman: "bearman",         camara: "camara",
  hulkenberg: "hulkenberg",   bortoleto: "bortoleto",
  sainz: "sainz",             albon: "albon",
  alonso: "alonso",           stroll: "stroll",
  perez: "perez",             bottas: "bottas"
};

Object.entries(DRIVERS).forEach(([id, d]) => {
  d.apiId = API_ID_MAP[id] || id;
  if (!d.season || Object.keys(d.season).length === 0) {
    d.seasonYear = 2026;
  }
});
