import fastf1
import pandas as pd
import json
import os

# สร้างโฟลเดอร์ cache เพื่อไม่ให้โหลดซ้ำเวลารันรอบต่อไป
os.makedirs('f1_cache', exist_ok=True)
fastf1.Cache.enable_cache('f1_cache')

# ▼▼ ตั้งค่าสนาม ปี และนักขับที่ต้องการอัดคลิปตรงนี้ ▼▼
YEAR = 2026             # ปี ค.ศ.
GP_NAME = 'Bahrain'     # ชื่อสนาม เช่น 'Bahrain', 'Suzuka', 'Monaco', 'Monza'
SESSION_TYPE = 'Q'      # 'Q' = Qualifying, 'R' = Race, 'FP1' = ซ้อม 1
DRIVER_1 = 'VER'        # รหัสนักขับคนที่ 1 (3 ตัวอักษร)
DRIVER_2 = 'LEC'        # รหัสนักขับคนที่ 2 (ใส่ None ถ้าจะอัดแค่คนเดียว)
FPS = 30                # ความละเอียดเฟรมต่อวินาที (30 หรือ 60)
# ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲

print(f"กำลังโหลดข้อมูล {YEAR} {GP_NAME} ({SESSION_TYPE})...")
session = fastf1.get_session(YEAR, GP_NAME, SESSION_TYPE)
session.load(telemetry=True, laps=True, weather=False, messages=False)

def extract_driver_lap(drv_code):
    if not drv_code:
        return None
    laps = session.laps.pick_drivers(drv_code)
    fastest = laps.pick_fastest()
    tel = fastest.get_car_data().add_distance()

    # ปรับความถี่ข้อมูลให้คงที่ตามค่า FPS (เช่น ทุกๆ 1/30 วินาที) เพื่อให้เล่นบนเว็บตรงเวลาจริงเป๊ะๆ
    tel['TimeSec'] = tel['Time'].dt.total_seconds()
    max_t = tel['TimeSec'].max()
    target_times = pd.Series([i / FPS for i in range(int(max_t * FPS) + 1)])

    df = pd.DataFrame({'TimeSec': target_times})
    for col in ['Speed', 'Throttle', 'Brake', 'RPM', 'nGear', 'DRS']:
        # ใช้การประมาณค่า (Interpolate) สำหรับค่าต่อเนื่อง และปัดเศษสำหรับเกียร์/เบรก/DRS
        interp = pd.Series(
            data=pd.np.interp(target_times, tel['TimeSec'], tel[col].astype(float))
            if hasattr(pd, 'np') else
            __import__('numpy').interp(target_times, tel['TimeSec'], tel[col].astype(float))
        )
        if col in ['nGear', 'DRS']:
            df[col] = interp.round().astype(int)
        elif col == 'Brake':
            df[col] = (interp > 0.5).astype(int) * 100
        else:
            df[col] = interp.round(1)

    # แปลงชื่อคอลัมน์ให้ตรงกับหน้าปัดบนเว็บ
    records = []
    for _, r in df.iterrows():
        records.append({
            "speed": float(r['Speed']),
            "throttle": float(r['Throttle']),
            "brake": int(r['Brake']),
            "rpm": int(r['RPM']),
            "n_gear": int(r['nGear']),
            "drs": int(r['DRS'])
        })

    drv_info = session.get_driver(drv_code)
    return {
        "code": drv_code,
        "name": f"{drv_info['FullName']} ({drv_info['TeamName']})",
        "lap_time": str(fastest['LapTime']).split('days ')[-1][:-3],
        "fps": FPS,
        "data": records
    }

output = {
    "event": f"{YEAR} {session.event['EventName']} - {SESSION_TYPE}",
    "fps": FPS,
    "driver1": extract_driver_lap(DRIVER_1),
    "driver2": extract_driver_lap(DRIVER_2)
}

filename = f"telemetry_{YEAR}_{GP_NAME}_{DRIVER_1}.json"
with open(filename, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False)

print(f"✅ สำเร็จ! สร้างไฟล์ '{filename}' เรียบร้อยแล้ว (นำไปโหลดในหน้าเว็บได้เลย)")
