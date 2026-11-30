# Assets — Ryokan of The Spirits
> วางไฟล์รูปและเสียงตามโครงสร้างนี้ โค้ดอ้างอิง path เหล่านี้ตรง ๆ

---

## โครงสร้าง Folder

```
assets/
├── yokai/          ← รูปตัวละคร Yokai (หลัก)
├── ui/             ← UI elements, patterns, ornaments
├── audio/          ← BGM + SFX
└── README.md       ← ไฟล์นี้
```

---

## yokai/ — Yokai Character Art

แต่ละ Yokai มี **2 ไฟล์** (male version + female version)

### Naming Convention
```
{yokainame_lowercase}_{m|f}.{ext}
```

### รายการทั้งหมด (32 ไฟล์)

มีแล้ว 24 (Tanuki ♀ เป็น `RYO_tanukiFall.mp4`) · ยังขาด: ♂ Yumekui Kitsune Shinigami Ningyo Jorogumo Fuujin · ♀ Jorogumo

| Yokai | Male | Female |
|---|---|---|
| Tenjin | `tenjin_m.png` | `tenjin_f.png` |
| Yumekui | `yumekui_m.png` | `yumekui_f.png` |
| Ryuu | `ryuu_m.png` | `ryuu_f.png` |
| Kitsune | `kitsune_m.png` | `kitsune_f.png` |
| Shinigami | `shinigami_m.png` | `shinigami_f.png` |
| Yukionna | `yukionna_m.png` | `yukionna_f.png` |
| Oni | `oni_m.png` | `oni_f.png` |
| Tanuki | `tanuki_m.png` | `tanuki_f.png` |
| Tengu | `tengu_m.png` | `tengu_f.png` |
| Ningyo | `ningyo_m.png` | `ningyo_f.png` |
| Jorogumo | `jorogumo_m.png` | `jorogumo_f.png` |
| Inugami | `inugami_m.png` | `inugami_f.png` |
| Nekomata | `nekomata_m.png` | `nekomata_f.png` |
| Hebi | `hebi_m.png` | `hebi_f.png` |
| Raijin | `raijin_m.png` | `raijin_f.png` |
| Fuujin | `fuujin_m.png` | `fuujin_f.png` |

### Format ที่รองรับ
- `.png` — แนะนำ (รองรับ transparency)
- `.gif` — ถ้าต้องการ animation
- `.webm` — ถ้าต้องการ video loop

> Path ที่โค้ดใช้: `assets/yokai/tenjin_m.png`  
> ถ้ายังไม่มีรูป → โค้ดจะแสดง placeholder div สีพื้น `--surface-low`

---

## ui/ — UI Elements

| ไฟล์ | ใช้งาน |
|---|---|
| `hero/hero.jpg` | Landing page art banner (full-bleed) · 1080px wide JPEG, crop จาก center top |
| `quiz/cloud_bg.jpg` | พื้นหลังเมฆญี่ปุ่น + ลาย asanoha — view-quiz และ view-result |
| `fx/rain_ripples_glow.webp` | วงคลื่นฝน (animated WebP พื้นใส 1280×720, 48 เฟรม 4s loop, 3.9MB) — reveal หลังวาดตุ๊กตา E7 · เส้นขาว ใช้บนพื้นมืดเท่านั้น · จากชุด effect ของเจ้าของ (มีสิทธิ์ใช้) |
| `quiz/cloud_bg.jpg` | พื้นหลังทุกอีเวนต์คำถาม E1–E10 (`#view-quiz`) · 750×1334 JPG (ต้นฉบับ `cloud_bg.png` เก็บไว้) เมฆญี่ปุ่นบนลาย asanoha โทนครีม |
| `choice/choiceevent1/{bell,omamori,pocketwatch,notebook}.png` | รูปของหาย E1 ครบ 4 บ้าน · 1000×1000 พื้นใส สไตล์สติกเกอร์ขอบขาว · bell = กระดิ่งเล็ก (ม่วง) · omamori = เครื่องรางโอมาโมริ 成就 (ฟ้า) · pocketwatch = นาฬิกาพก (เหลือง) · notebook = สมุดเล่มเล็ก (เขียว) · แสดงแบบ D: เงาสีเดียวข้างข้อความ → ข้อที่เลือกขยาย 120px ลงสี · ตอนนี้ใช้ใน `lab/choice-img-lab.html` เท่านั้น |
| `choice/choiceevent1/{name}_sm.png` | ไฟล์ที่เกมใช้จริง (E1) — ย่อจากต้นฉบับเหลือ 320px (~70–90KB) · ต้นฉบับ 1000px เก็บไว้เป็น source |
| `crowd/{name}_{m|f}.png` | เงาโยไคสำหรับฉากแขกกรู E2 — 320px สีดำทึบ เก็บแค่รูปทรง (ใช้เป็น CSS mask) ~20KB/ไฟล์ · export จาก `assets/yokai/` ด้วย canvas · 12 ตน: tengu_m nekomata_f oni_m tanuki_m yukionna_f inugami_m shinigami_f hebi_m raijin_m fuujin_f ningyo_f oni_f · เปลี่ยนรูปโยไคเมื่อไร export ใหม่ |
| `choice/choiceevent2/{door,tea,umbrella,shoes}.png` | รูปช้อย E2 โถงทางเข้า · 1000×1000 พื้นใส สติกเกอร์ขอบขาว · door = บานประตูลงกลอน (ฟ้า) · tea = ชาต้อนรับ (เขียว) · umbrella = ร่มเปียก (ม่วง) · shoes = รองเท้าเกตะ (เหลือง) · ต้นฉบับจาก Google Drive (2026-11-17) |
| `choice/choiceevent2/{name}_sm.png` | ไฟล์ที่เกมใช้จริง (E2) — 320px |
| `choice/choiceevent1/omamori_outline.png` | เครื่องรางแบบขอบขาว + เส้นดำรอบนอก — แบบที่ไม่ได้เลือก (เก็บไว้เผื่อ) |
| `event10_mist/BG.jpg` | ภาพฉาก E10 "โคมดวงสุดท้าย" (ภาพร่างชั่วคราวของเจ้าของ) · 1080×1920 JPG (ต้นฉบับ `BG.PNG` เก็บไว้) · ถนนงานเทศกาล โคม โทริอิ ท้องฟ้าพลบค่ำ · ใช้ใน key scene E10 และ E9 ชั่วคราว (`#view-key`) เส้นสั่นด้วย `#choice-boil-*` |
| `event5_porch/BG.jpg` | ภาพฉาก E5 "ฟ้าสาง" (ภาพร่างชั่วคราวของเจ้าของ) · 1080×1920 JPG (ต้นฉบับ `BG.PNG` เก็บไว้) · ระเบียงใต้ชายคา กระดิ่งลม ท้องฟ้าเช้า · ใช้ใน key scene E5 เส้นสั่นด้วย `#choice-boil-*` (เหมือน E10) |
| `doll/{name}_teru.png` | ตุ๊กตาไล่ฝนประจำ Yokai (ใช้ทั้งสองเพศ) · 1000×1000 พื้นใส · name ตัวเล็ก · มีแล้ว 13: hebi inugami kitsune nekomata ningyo oni ryuu shinigami tanuki tengu tenjin yukionna yumekui · ยังขาด: jorogumo raijin fuujin → `YOKAI_DATA[x].dollImage` |
| `share/sun_{name}.jpg` | วงหลังภูตในรูปแชร์ 16 ไฟล์ (name ตัวเล็ก) · 480×480 JPG ตัดจากภาพไล่สี 640×900 ของเจ้าของ (Google Drive, 2026-11-30) ครอปกลาง บางไฟล์กลับหัว · โค้ดตัดเป็นวงเอง |
| `share/tsurukame.png` | ลายนกกระเรียนกับเต่า 鶴亀 + เมฆขาว ทับวงหลังภูต · 600×600 พื้นใส วงอยู่กลาง รัศมี = 1/1.4 ของครึ่งด้าน · ยกออกมาจากวง `a_ _1.png` ของเจ้าของ (เก็บเฉพาะลายสีขาวกับหงอนแดง) |
| `doll/teru_body.png` | ตุ๊กตาไล่ฝน (หน้าว่าง) สำหรับ view-doll · 1000×1000 พื้นใส · ภาพลงสีมีเงา (เจ้าของส่งมา 2026-11-17, ไม่มีห่วงแขวน/โบว์แดง) วางย่อ 0.966 ให้หัวทับวงเดิมพอดี: center (482,385) r≈170 — ห้ามย้ายหัว เพราะของแต่งทุกชิ้น + ซูมขั้นวาดหน้า + `DOLL_FACE` อิงวงนี้ · ระบายได้เฉพาะพิกเซลในวงหัวที่สว่างกว่า `minLight` (เส้นขอบดำไม่โดน) |
| `doll/acc/{item}_{color}.webp` | ✅ ของแต่งตุ๊กตา (หน้าแต่งตัว E7) 41 ไฟล์ — ต้นฉบับเจ้าของวาดบนแคนวาส 1000×1000 ตรงตำแหน่งบน `teru_body.png` → ครอปเป็นกล่องเดียวกันทุกสีของชิ้นนั้น (+6px) แปลง webp q85 · กล่อง `[x,y,w,h]` + รายชื่อสีอยู่ใน `DOLL_ACCESSORIES` (index.html) — เพิ่มของใหม่ต้องครอปด้วยกล่องรวมของทุกสีแล้วใส่ box ให้ตรง · ชิ้นสีเดียวใช้ชื่อชิ้นเฉยๆ (`crown.webp`) |
| `doll/bg_rain_window.webp` | ✅ พื้นหลัง view-doll — หน้าต่างโชจิ/ฝน 1080×1920 (webp q80, 175KB) |
| `goldfish/{red\|black\|rare}_{body\|tail}.png` | ✅ ปลาทอง (มินิเกมหลัง E9) เจ้าของวาด 256×256 พื้นใส · **หัวหันขวา** · ตัวกับหางแยกไฟล์ วางซ้อนกันตรงตำแหน่ง · จุดกลางตัว 48% 55% · จุดหมุนหาง 34% 57% · ปลาเล็ก/ปลาอ้วนใช้รูปแดงย่อ/ขยาย |
| `goldfish/poi_{frame\|paper\|crack1\|crack2\|torn}.png` | ✅ กระชอนกระดาษ 1000×1000 พื้นใส ซ้อนกันตรงตำแหน่ง · กลางวง 42.5% 45.5% · จุดจับด้าม ≈ 68% 66% (`GF.grip`) · crack1/crack2 = รอยร้าวตามความเปื่อย · torn = ขาด |
| `goldfish/bg.jpg` | ✅ พื้นหลังซุ้มตักปลามองจากบน 1080×1920 (เจ้าของวาด) — ใช้ทั้ง view-goldfish และภาพฉากตอนลุงต้อนรับ · JPG 230KB (ต้นฉบับ `bg.png` 3MB เก็บไว้) |
| `goldfish/uncle.png` | ✅ ลุงร้านปลา 1000×1000 พื้นใส — รูปยืนตอนต้อนรับ (VN) + ไอคอนวงกลมบนการ์ดจบ |
| `goldfish/bg_trace*.png` | มอคอัพให้เจ้าของเทรซ — เกมไม่ได้ใช้ ลบได้ |
| `food/{Name}.PNG` | ของกินบนชั้นเบนโตะ (`#bento-palette` สองแถว) 26 อย่าง · ~1000×1000 พื้นใส (บางรูปไม่จัตุรัส ใช้ได้) · Onigiri, Karaage␠, Ebi tempura, Hamburg, Sashimi, Shake (แซลมอนย่าง), Saba, Tako wiener, Tamako, Shoronpo, Nigiri (จริงๆ เป็นซูชิม้วน → ป้าย まきずし), Sushi_salmon, Sushi_hamachi, Sushi_otoro, Takoyaki, Fried_pumpkin, Fried_lotusroot, Eggplant, Flower_carrot, Tomato, Lettuce, Sakuramochi, Lemon, Oba leaf, Ume boshi, Pickled_ginger · ชุด 2026-11-30 ชื่อใช้ `_` + `.png` ตาม Drive · ชื่อมีช่องว่าง → ใส่ `%20` ใน url (`Karaage .PNG` มีช่องว่างท้ายชื่อ) · เพิ่มอย่างใหม่ = เพิ่ม `.shelf-item` ใน index.html |
| `food/bento/{Body,Cover,BGmaipai}.PNG` | กล่องเบนโตะ (drop zone) · ฝากล่อง (มุมบน) · พื้นหลังลายไม้ |
| `seigaiha.svg` | Seigaiha (鱗) scale pattern — overlay opacity 0.18 |
| `ornament_divider.svg` | Gold line + ✦ + line divider |
| `logo/logo.svg` | ✅ โลโก้ตัวอักษร "Ryokan of The Spirits" แบบ C ด้ายแดง (2026-11-29) · เวกเตอร์ viewBox 900×470 · ตัวอักษร Cormorant Garamond Italic Bold (OFL) แปลงเป็นเส้นแล้ว · จุด i สองตัว = ไฟวิญญาณ · ด้ายแดงงอกจากหางตัว n ผูกปม แล้วร้อยเข้าหัวตัว s · แสงชมพูเป็น SVG filter (`#glow`) · ยังไม่ได้ใส่ในหน้าแลนดิ้ง (เจ้าของจะแต่งต่อเอง) |
| `logo/logo.png` | ภาพเรนเดอร์ 2700×1410 พื้นใส (×3) |
| `logo/logo.psd` | ไฟล์ Photoshop 2700×1410 แยก 7 เลเยอร์พิกเซลพื้นใส (ล่าง→บน): Glow · Red thread · Ryokan · of The · of The rules · Spirits · Spirit flames · เลเยอร์ตัวอักษรไม่มีแสง ส่วน Glow เป็นแสงรวมของทุกชิ้น ซ่อน/เปลี่ยนสีได้ |
| `logo/layers/{glow,word-ryokan,word-of-the,of-the-rules,word-spirits,red-thread,spirit-flames}.svg` | เวกเตอร์แยกทีละชิ้น ขนาดผืนเท่ากันทุกไฟล์ → Place Embedded ใน Photoshop แล้วซ้อนตรงตำแหน่ง ได้เป็น smart object แบบเวกเตอร์ · สร้างจาก `lab/logo-type-build.js` (แบบ A–D อยู่ใน `lab/logo/type-*.svg`) |
| `logo/art/logo.svg` | ✅ โลโก้แบบภาพวาด (ดวงจันทร์ เมฆ ซากุระ โคม) เวกเตอร์ 3064×2080 (2026-11-30) · แต่ละชิ้นเป็น `<g id>`: moon · clouds · sakura · text · lantern · sparkles |
| `logo/art/logo.png` | ภาพเรนเดอร์ 3064×2080 พื้นใส |
| `logo/art/logo.psd` | Photoshop 3064×2080 แยก 6 เลเยอร์ (ล่าง→บน): Moon · Clouds · Sakura · Text · Lantern · Sparkles · ดวงจันทร์ต่อเต็มเสี้ยวใต้เมฆ ซ่อนเมฆได้ · ตรงที่ชิ้นซ้อนกัน ส่วนที่ถูกบังไปอยู่กับชิ้นหน้า |
| `logo/art/layers/{moon,clouds,sakura,text,lantern,sparkles}.svg` | เวกเตอร์ทีละชิ้น ผืนเท่ากัน → Place Embedded ใน Photoshop ได้ smart object เวกเตอร์ |
| `logo/sakura-ring/logo.svg` | ✅ โลโก้วงแหวนซากุระ (วงทอง กิ่งซากุระ โบว์พู่ เมฆทอง) วาดเวกเตอร์ใหม่ทั้งหมด 365×256 ขยายได้ไม่จำกัด (2026-11-30) · ชิ้นละ `<g id>`: ring · clouds · branch · text · bow · flowers · petals |
| `logo/sakura-ring/logo.png` | ภาพเรนเดอร์ 2920×2048 พื้นใส |
| `logo/sakura-ring/logo.psd` | Photoshop 2920×2048 แยก 7 เลเยอร์ (ล่าง→บน): Ring · Clouds · Branch · Text · Bow & Tassel · Flowers · Petals & Sparkles · แต่ละชิ้นวาดเต็ม ไม่มีส่วนแหว่งใต้ชิ้นอื่น |
| `logo/final/logo_full.png` | ✅ โลโก้ตัวจริงที่เจ้าของแต่งเสร็จ (จาก Drive 2026-11-30) 3064×2080 พื้นใส — ต้นฉบับ |
| `logo/final/logo.webp` | ที่ใช้บนแลนดิ้ง: ตัดขอบใส ย่อเหลือ 1000×667 (~160KB) |
| `logo/sakura-ring/layers/*.svg` | เวกเตอร์ทีละชิ้น ผืนเท่ากัน → Place Embedded ใน Photoshop ได้ smart object เวกเตอร์ |

---

## audio/ — BGM & SFX

| ไฟล์ | ใช้งาน |
|---|---|
| `bgm_main.mp3` | Background music — loop ตลอด |
| `sfx_click.mp3` | เสียงกดปุ่ม / เลือกคำตอบ |
| `sfx_reveal.mp3` | เสียงเผย Yokai บน result page |
| `sfx_page.mp3` | เสียง transition ระหว่าง view |

> โค้ดใช้ AudioContext stub จนกว่าจะมีไฟล์จริง — ไม่มี error ถ้าไฟล์ยังไม่อยู่

---

## หมายเหตุ

- **ห้ามเปลี่ยน path หรือชื่อไฟล์** โดยไม่อัปเดต `YOKAI_DATA` ใน `index.html` และ `CONTEXT_FOR_CLAUDECODE.md` ด้วย
- ขนาดที่แนะนำ: Yokai art **780×780px** หรือ **390×780px** (portrait)
- ไม่ต้องมีรูปจริงก่อน build — placeholder จะแสดงแทน
