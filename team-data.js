const F1_MEDIA = ["https://", "media.", "formula1.com", "/image/upload"].join("");

const CAR_IMG = (team, v = "v1740000001") =>
  `${F1_MEDIA}/c_lfill,w_1080/q_auto/d_common:f1:2026:fallback:car:2026fallbackcarright.webp/${v}/common/f1/2026/${team}/2026${team}carright.webp`;

const TEAM_LOGO = (team, v = "v1740000001") =>
  `${F1_MEDIA}/c_fit,w_160/q_auto/${v}/common/f1/2026/${team}/2026${team}logowhite.webp`;

const TEAMS = {
  mercedes: {
    name: "Mercedes",
    fullName: "Mercedes-AMG PETRONAS Formula One Team",
    color: "#00a18c",
    drivers: ["russell", "antonelli"],
    car: CAR_IMG("mercedes"),
    logo: TEAM_LOGO("mercedes"),
    base: "Brackley, United Kingdom",
    chief: "Toto Wolff",
    techChief: "James Allison",
    chassis: "W17",
    powerUnit: "Mercedes AMG F1 M17",
    firstEntry: 1970,
    titles: 8,
    bio: [
      "เมอร์เซเดส-เอเอ็มจี เปโตรนาส กลับคืนสู่เวที Formula 1 ในฐานะทีมโรงงานเต็มตัวอีกครั้งในปี 2010 และก้าวขึ้นครองความยิ่งใหญ่แบบไร้เทียมทานในยุคเครื่องยนต์ไฮบริด",
      "พวกเขาสร้างประวัติศาสตร์คว้าแชมป์โลกประเภททีมผู้สร้างติดต่อกันถึง 8 สมัย ตั้งแต่ปี 2014 ถึง 2021 พร้อมปลุกปั้นยอดนักขับระดับตำนานอย่าง ลูอิส แฮมิลตัน และ นิโค รอสเบิร์ก",
      "ในยุคกติกาใหม่ปี 2026 ภายใต้การนำของ โตโต วูล์ฟฟ์ และ เจมส์ อัลลิสัน เมอร์เซเดสก้าวขึ้นมาทวงบัลลังก์ความยิ่งใหญ่ได้อีกครั้งด้วยคู่หู จอร์จ รัสเซลล์ และ คิมี่ อันโตเนลลี ที่พารถแข่ง W17 คว้าแชมป์โลกมาครองได้สำเร็จ"
    ]
  },
  ferrari: {
    name: "Ferrari",
    fullName: "Scuderia Ferrari HP",
    color: "#d5002b",
    drivers: ["leclerc", "hamilton"],
    car: CAR_IMG("ferrari"),
    logo: TEAM_LOGO("ferrari"),
    base: "Maranello, Italy",
    chief: "Benedetto Vigna (interim)",
    techChief: "Loïc Serra",
    chassis: "SF-26",
    powerUnit: "Ferrari 067 / 6",
    firstEntry: 1950,
    titles: 16,
    bio: [
      "สคูเดอเรีย เฟอร์รารี คือทีมแข่งที่เก่าแก่และประสบความสำเร็จมากที่สุดในประวัติศาสตร์ Formula 1 โดยเป็นเพียงทีมเดียวที่เข้าร่วมการแข่งขันครบทุกฤดูกาลนับตั้งแต่ปี 1950",
      "ทีมม้าลำพองจากเมืองมาราเนลโลครองสถิติแชมป์โลกประเภททีมผู้สร้างสูงสุดถึง 16 สมัย และเป็นบ้านของตำนานนักแข่งระดับโลกมากมาย",
      "ในฤดูกาล 2026 ภายใต้การคุมทัพของ เฟร็ด วาสเซอร์ และผู้อำนวยการฝ่ายเทคนิค ลออิค แซร์รา เฟอร์รารีรวมสองซูเปอร์สตาร์อย่าง ชาร์ลส์ เลอแคลร์ และแชมป์โลก 7 สมัย ลูอิส แฮมิลตัน มาผนึกกำลังลุ้นแชมป์โลกให้แฟนทิโฟซีทั่วโลก"
    ]
  },
  redbull: {
    name: "Red Bull Racing",
    fullName: "Oracle Red Bull Racing",
    color: "#1e41b8",
    drivers: ["verstappen", "hadjar"],
    car: CAR_IMG("redbullracing"),
    logo: TEAM_LOGO("redbullracing"),
    base: "Milton Keynes, United Kingdom",
    chief: "Laurent Mekies",
    techChief: "Pierre Waché",
    chassis: "RB22",
    powerUnit: "Red Bull Ford DM01",
    firstEntry: 2005,
    titles: 6,
    bio: [
      "เรดบูล เรซซิ่ง ก้าวเข้าสู่ Formula 1 ในปี 2005 และพลิกโฉมวงการด้วยการคว้าแชมป์โลกทั้งประเภทนักขับและทีมผู้สร้าง 4 สมัยซ้อนระหว่างปี 2010–2013",
      "ทีมจากมิลตันคีนส์กลับมาครองความยิ่งใหญ่ในยุคที่สองร่วมกับ แม็กซ์ เวอร์สแตพเพน ที่กวาดแชมป์โลก 4 สมัยติดต่อกันตั้งแต่ปี 2021 ถึง 2024",
      "ปี 2026 ถือเป็นก้าวประวัติศาสตร์ครั้งสำคัญของทีมภายใต้การนำของ โลรองต์ เมกีส์ และ ปิแอร์ วาเช กับการเปิดตัวเครื่องยนต์ที่พัฒนาร่วมกับ Ford เป็นครั้งแรก พร้อมดันดาวรุ่ง ไอแซค ฮัดจาร์ ขึ้นมาจับคู่กับเวอร์สแตพเพน"
    ]
  },
  mclaren: {
    name: "McLaren",
    fullName: "McLaren Formula 1 Team",
    color: "#e86f00",
    drivers: ["norris", "piastri"],
    car: CAR_IMG("mclaren"),
    logo: TEAM_LOGO("mclaren"),
    base: "Woking, United Kingdom",
    chief: "Andrea Stella",
    techChief: "Peter Prodromou",
    chassis: "MCL40",
    powerUnit: "Mercedes AMG F1 M17",
    firstEntry: 1966,
    titles: 9,
    bio: [
      "แม็คลาเรน ก่อตั้งขึ้นโดย บรูซ แม็คลาเรน ในปี 1963 และลงแข่ง F1 ครั้งแรกในปี 1966 ก่อนก้าวขึ้นเป็นหนึ่งในทีมมหาอำนาจที่คว้าแชมป์โลกทีมผู้สร้างมาแล้ว 9 สมัย",
      "ภายใต้การบริหารของ อันเดรีย สเตลลา และทีมเทคนิคที่นำโดย ปีเตอร์ โปรโดรมู ทีมจากเมืองโวคกิ้งสามารถฟื้นคืนความยิ่งใหญ่กลับมาคว้าแชมป์โลกทีมผู้สร้างได้สำเร็จอีกครั้ง และผลักดัน แลนโด นอร์ริส สู่ตำแหน่งแชมป์โลก",
      "ด้วยคู่หูนักขับความเร็วสูงอย่าง แลนโด นอร์ริส และ ออสการ์ ปิอัสตรี แม็คลาเรนยังคงเป็นตัวเต็งแถวหน้าในทุกสนามแข่งขัน"
    ]
  },
  astonmartin: {
    name: "Aston Martin",
    fullName: "Aston Martin Aramco Formula One Team",
    color: "#00705f",
    drivers: ["alonso", "stroll"],
    car: CAR_IMG("astonmartin"),
    logo: TEAM_LOGO("astonmartin"),
    base: "Silverstone, United Kingdom",
    chief: "Adrian Newey",
    techChief: "Enrico Cardile",
    chassis: "AMR26",
    powerUnit: "Honda RA626H",
    firstEntry: 2018,
    titles: 0,
    bio: [
      "แอสตัน มาร์ติน กลับคืนสู่กริดสตาร์ท Formula 1 ในปี 2021 พร้อมการลงทุนสร้างฐานบัญชาการและอุโมงค์ลมระดับโลกแห่งใหม่ที่ซิลเวอร์สโตน",
      "ในฤดูกาล 2026 ทีมยกระดับครั้งใหญ่ด้วยการจับมือเป็นทีมโรงงานเต็มตัวกับ Honda โดยมีสุดยอดนักออกแบบระดับตำนาน เอเดรียน นิวอีย์ นั่งแท่นหัวหน้าทีม ควบคู่กับ เอนริโก คาร์ดิเล ในตำแหน่งหัวหน้าฝ่ายเทคนิคหลัก",
      "นำทัพโดยแชมป์โลก 2 สมัย เฟอร์นันโด อลอนโซ จับคู่กับ แลนซ์ สโตรลล์ เพื่อไล่ล่าชัยชนะและแชมป์โลกให้ทีมสีเขียวแห่งอังกฤษ"
    ]
  },
  alpine: {
    name: "Alpine",
    fullName: "BWT Alpine Formula One Team",
    color: "#0a86c9",
    drivers: ["gasly", "colapinto"],
    car: CAR_IMG("alpine"),
    logo: TEAM_LOGO("alpine"),
    base: "Enstone, United Kingdom",
    chief: "Steve Nielsen",
    techChief: "David Sanchez",
    chassis: "A526",
    powerUnit: "Mercedes AMG F1 M17",
    firstEntry: 1986,
    titles: 2,
    bio: [
      "อัลพีน คือตัวแทนแบรนด์รถสปอร์ตในเครือเรโนลต์ที่มีฐานการผลิตแชสซีอยู่ที่เมืองเอนสโตน ประเทศอังกฤษ ซึ่งเคยสร้างประวัติศาสตร์คว้าแชมป์โลกมาแล้วในยุคเบเนตองและเรโนลต์",
      "ในฤดูกาล 2026 ภายใต้การนำของ สตีฟ นีลเซน และ เดวิด ซานเชซ อัลพีนเปิดศักราชใหม่ด้วยการหันมาใช้ขุมพลังจาก Mercedes เป็นครั้งแรก เพื่อเพิ่มศักยภาพในการต่อสู้กลุ่มหัวแถว",
      "ทีมลงสนามด้วยคู่หูนักขับฝีมือจัดจ้านอย่าง ปิแอร์ แกสลีย์ และดาวรุ่งชาวอาร์เจนตินา ฟรังโก โคลาปินโต"
    ]
  },
  williams: {
    name: "Williams",
    fullName: "Atlassian Williams Racing",
    color: "#1868db",
    drivers: ["sainz", "albon"],
    car: CAR_IMG("williams"),
    logo: TEAM_LOGO("williams"),
    base: "Grove, United Kingdom",
    chief: "James Vowles",
    techChief: "Pat Fry",
    chassis: "FW48",
    powerUnit: "Mercedes AMG F1 M17",
    firstEntry: 1978,
    titles: 9,
    bio: [
      "วิลเลียมส์ ก่อตั้งโดย เซอร์ แฟรงก์ วิลเลียมส์ และ แพทริก เฮด เป็นหนึ่งในทีมแข่งอิสระที่ยิ่งใหญ่ที่สุดตลอดกาลด้วยสถิติแชมป์โลกทีมผู้สร้าง 9 สมัย",
      "ภายใต้การนำของ เจมส์ วาวล์ส และหัวหน้าฝ่ายเทคนิค แพต ฟราย ทีมจากเมืองโกรฟกำลังเดินหน้ายกเครื่องโครงสร้างและเทคโนโลยีครั้งใหญ่เพื่อกลับคืนสู่กลุ่มหัวแถว",
      "วิลเลียมส์มีคู่หูนักขับที่แข็งแกร่งที่สุดคู่หนึ่งบนกริดอย่าง คาร์ลอส ซายน์ซ และนักขับลูกครึ่งไทย-อังกฤษ อเล็กซ์ อัลบอน"
    ]
  },
  racingbulls: {
    name: "Racing Bulls",
    fullName: "Visa Cash App Racing Bulls Formula One Team",
    color: "#4a6ee0",
    drivers: ["lawson", "lindblad"],
    car: CAR_IMG("racingbulls"),
    logo: TEAM_LOGO("racingbulls"),
    base: "Faenza, Italy",
    chief: "Alan Permane",
    techChief: "Dan Fallows",
    chassis: "VCARB 03",
    powerUnit: "Red Bull Ford DM01",
    firstEntry: 1985,
    titles: 0,
    bio: [
      "เรซซิ่ง บูลส์ มีฐานทัพอยู่ที่เมืองฟาเอนซา ประเทศอิตาลี (สืบทอดมาจาก Minardi, Toro Rosso และ AlphaTauri) ทำหน้าที่เป็นเวทีบ่มเพาะดาวรุ่งสู่ทีมชุดใหญ่ของเรดบูล",
      "ทีมเคยสร้างความประทับใจด้วยการคว้าชัยชนะในรายการ Italian Grand Prix มาแล้วถึง 2 ครั้งในปี 2008 และ 2020",
      "ฤดูกาล 2026 ทีมบริหารงานโดย อลัน เพอร์เมน และ แดน ฟอลโลว์ส ใช้ขุมพลัง Red Bull Ford และลงแข่งด้วยสองนักขับสายเลือดใหม่ เลียม ลอว์สัน และรุกกี้ชาวอังกฤษ อาร์วิด ลินด์บลัด"
    ]
  },
  haas: {
    name: "Haas F1 Team",
    fullName: "MoneyGram Haas F1 Team",
    color: "#7a828c",
    drivers: ["bearman", "camara"],
    car: CAR_IMG("haasf1team"),
    logo: TEAM_LOGO("haasf1team"),
    base: "Kannapolis, United States",
    chief: "Ayao Komatsu",
    techChief: "Andrea De Zordo",
    chassis: "VF-26",
    powerUnit: "Ferrari 067 / 6",
    firstEntry: 2016,
    titles: 0,
    bio: [
      "ฮาส เอฟวัน ทีม ก่อตั้งโดย ยีน ฮาส นักธุรกิจชาวอเมริกัน และเปิดตัวใน Formula 1 ปี 2016 ด้วยโมเดลความร่วมมือทางเทคนิคอย่างใกล้ชิดกับ Ferrari",
      "ภายใต้การบริหารของ อายาโอะ โคมัตสึ และหัวหน้าฝ่ายเทคนิค อันเดรีย เด ซอร์โด ทีมสามารถยกระดับผลงานจนกลับมาเก็บแต้มในกลุ่มกลางตารางได้อย่างสม่ำเสมอ",
      "ในฤดูกาล 2026 ฮาสเปิดโอกาสให้นักขับดาวรุ่งจากอคาเดมีเฟอร์รารีอย่าง โอลิเวอร์ แบร์แมน และ ราฟาเอล คามารา ลงวาดลวดลายร่วมกัน"
    ]
  },
  audi: {
    name: "Audi",
    fullName: "Audi F1 Team",
    color: "#b3391b",
    drivers: ["hulkenberg", "bortoleto"],
    car: CAR_IMG("audi"),
    logo: TEAM_LOGO("audi"),
    base: "Hinwil, Switzerland / Neuburg, Germany",
    chief: "Mattia Binotto",
    techChief: "James Key",
    chassis: "R26",
    powerUnit: "Audi AFR 26 Hybrid",
    firstEntry: 2026,
    titles: 0,
    bio: [
      "ออดี้ ยักษ์ใหญ่แห่งอุตสาหกรรมยานยนต์เยอรมนี เข้าเทคโอเวอร์ทีม Sauber อย่างเต็มรูปแบบและเปิดตัวในฐานะทีมโรงงาน Formula 1 อย่างเป็นทางการในฤดูกาล 2026",
      "นำทัพโดย มัตเตีย บินอตโต และ เจมส์ คีย์ ทีมพัฒนาขุมพลังไฮบริดยุคใหม่ขึ้นเองที่ศูนย์พัฒนานอยบวร์ก ประเทศเยอรมนี ผสานกับฐานผลิตแชสซีที่เมืองฮินวิล ประเทศสวิตเซอร์แลนด์",
      "ลงสนามด้วยนักขับจอมเก๋าชาวเยอรมัน นิโก ฮูลเคนเบิร์ก จับคู่กับดาวรุ่งแชมป์ Formula 2 ชาวบราซิล กาเบรียล บอร์โตเลโต"
    ]
  },
  cadillac: {
    name: "Cadillac",
    fullName: "Cadillac Formula 1 Team",
    color: "#4d525c",
    drivers: ["perez", "bottas"],
    car: CAR_IMG("cadillac"),
    logo: TEAM_LOGO("cadillac"),
    base: "Silverstone, UK / Fishers, USA",
    chief: "Marcin Budkowski",
    techChief: "Nick Chester",
    chassis: "CAD26",
    powerUnit: "Ferrari 067 / 6",
    firstEntry: 2026,
    titles: 0,
    bio: [
      "คาดิลแลค แบรนด์รถหรูระดับตำนานในเครือ General Motors สร้างประวัติศาสตร์เข้าร่วมเป็นทีมที่ 11 บนกริดสตาร์ท Formula 1 อย่างเป็นทางการในฤดูกาล 2026",
      "ภายใต้การบริหารของ มาร์ซิน บุดคอฟสกี และ นิค เชสเตอร์ คาดิลแลคเลือกใช้เครื่องยนต์จาก Ferrari ในช่วงเริ่มต้นควบคู่ไปกับการสร้างโรงงานพัฒนาขุมพลังของตนเองในสหรัฐอเมริกา",
      "ทีมตัดสินใจดึงสองนักขับระดับตัวเก๋าที่มากประสบการณ์อย่าง เซร์คิโอ เปเรซ และ วัลต์เตรี บอตทาส มาช่วยวางรากฐานสำคัญในปีแรก"
    ]
  }
};
