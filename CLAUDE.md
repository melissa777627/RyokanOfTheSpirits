# 🏮 CLAUDE.md — Ryokan of The Spirits
> Agent memory file. Read this before doing anything. Do not deviate from these rules.
> Last updated: Phase 2 — question design final (11 ข้อ), scoring redesign documented, engine รอเขียนใหม่.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Project Name** | Ryokan of The Spirits |
| **Type** | Mobile-first personality quiz web app |
| **Core Concept** | Shadow-work psychological test disguised as a soulmate quiz. Player is a Ryokan caretaker → answers questions → matched with 1 of 32 Yokai spirits. |
| **Target** | Mobile-first, max-width 480px. Must feel like a premium illustrated game, not a web form. |
| **Tech Stack** | Vanilla HTML + CSS + JavaScript — single `index.html`. No frameworks. |

---

## 2. Development Rules (NON-NEGOTIABLE)

### Rule 0 — Clarify Before Starting
- If requirements are unclear, **ask first** — offer choices or alternatives, never guess.
- If a request is likely to break the architecture or design system, **say so** and propose a better path.
- Read `CONTEXT_FOR_CLAUDECODE.md`, `DESIGN_SYSTEM.md`, and `DATA_SCHEMA.md` before every task.

### Rule 1 — Doc-Driven Development
- **NEVER write implementation code immediately.**
- Step 1: Explain your plan and how it fits the current architecture.
- Step 2: Update relevant docs if structure changes (see Rule 4).
- Step 3: Wait for user approval.
- Step 4: Only then write the actual code.

### Rule 2 — Design Consistency
- Stick strictly to the design system in Section 3. Do not invent new hex codes or spacing values.
- All colors must use CSS variables defined in `:root`. Never use raw hex in component CSS.
- If a UI element is used more than once → extract it as a reusable CSS class.
- Read `DESIGN_SYSTEM.md` for full component specs.

### Rule 3 — DRY Code
- Never write the same logic or UI structure twice.
- Scoring logic (`scoring-engine.js`), data (`questions.js`, `YOKAI_DATA`), and UI rendering must stay separate.
- Keep functions pure, small, and named clearly. No anonymous logic blocks.

### Rule 4 — Documentation Maintenance (Mandatory After Every Task)
After any task that changes design or structure, update immediately:

| What changed | Update this file |
|---|---|
| UI components, colors, layout patterns | `DESIGN_SYSTEM.md` |
| State object, scoring logic, data shape | `DATA_SCHEMA.md` |
| New views, functions, file structure | `CONTEXT_FOR_CLAUDECODE.md` |
| Asset additions / naming | `assets/README.md` |
| Project status / todo | `CLAUDE.md` Section 10 |

### Rule 5 — Fail Fast, No Silent Fallbacks
- **No fallback policy:** Do not add silent defaults, hidden fallbacks, or backward-compat shims.
- If `state.winningHouse` is missing when Stage 2 expects it → throw a visible error, do not guess.
- If a Yokai key is missing from `YOKAI_DATA` → log explicitly, do not render partial data.
- Use `guardState()` at every view entry point. Prefer loud failure over silent corruption.

### Rule 6 — Root-Cause Fixes Only
- Never patch symptoms (hardcoding values, special-case ifs, one-off overrides).
- Read the data flow in `DATA_SCHEMA.md` → find where the invariant breaks → fix there.
- Remove incorrect logic entirely. Do not leave dead code or commented-out workarounds.

### Rule 7 — Simplicity Over Cleverness
- Vanilla JS only. No libraries unless explicitly approved.
- No speculative abstractions ("this might be useful later"). Build exactly what's needed.
- Three similar lines are better than a premature abstraction.

---

## 3. Design System (Approved — "The Zen Hearth")

> Full spec in `DESIGN_SYSTEM.md`. This section is the quick-reference summary.

### Color Palette
```css
:root {
  --primary:            #B02B2B;          /* Tori Red — CTA, high-impact */
  --primary-container:  #E8A0A0;          /* gradient endpoint */
  --secondary:          #1B4F72;          /* Nami Blue — nav, supporting info */
  --bg:                 #FDF6E3;          /* Washi paper cream — base canvas */
  --surface-low:        #F5EAD0;          /* interactive layer (quiz areas) */
  --surface-lowest:     #EFE0C0;          /* floating cards, choice buttons */
  --on-surface:         #1A120A;          /* body text — NEVER use pure black */
  --outline-variant:    rgba(26,18,10,0.15); /* ghost border (a11y only) */
  --ink-enji:           #9F353A;          /* 臙脂 — Next fuda, event noren (via --cta) */
  --sel:                var(--primary);   /* selected state (was --accent-orange) */
}
```

### Typography
```
Kaisei Decol       → display, Yokai names, hero title, event headers  (Google Fonts)
M PLUS Rounded 1c  → body, buttons, choice text, UI labels            (Google Fonts)
Noto Serif JP      → kanji labels, eyebrow/scene text, watermarks     (Google Fonts)
Noto Serif Thai    → ตัวไทยของ display + kanji (fallback ในตัวแปร)    (Google Fonts)
Sarabun            → ตัวไทยของ body (fallback ในตัวแปร)               (Google Fonts)
```

### Core Design Rules
- **No-Line Rule** — No 1px solid borders for sectioning. Use background color shifts only.
- **Ghost Border fallback** — `--outline-variant` (15% opacity) for a11y only.
- **Glass & Gradient** — CTAs: gradient `--primary` → `--primary-container`. Modals: glassmorphism + `backdrop-filter: blur(20px)`.
- **Tonal Layering** — `--bg` (base) → `--surface-low` (interactive) → `--surface-lowest` (cards).
- **Ambient Shadows** — `0 8px 32px rgba(26,18,10,0.06)`. No hard drop shadows.
- **Seigaiha texture** — scale pattern overlay on `--surface-low` at ~0.18 opacity.
- **No pure black** — always use `--on-surface`.
- **No sharp corners** — everything rounded.

### Button Styles (Quick Reference)
- **Primary CTA:** gradient `--primary` → `--primary-container`, `border-radius: 3rem` (pill), scale 1.02 on hover — landing only
- **Next (お札 fuda):** หน้าคำถาม — กระดาษ `--washi-grain`, ตรา 次, กรอบ `--cta` สองชั้นเมื่อกดได้, ชิดขวา ≤280px
- **Secondary:** ghost border, `--secondary` text, `border-radius: 3rem`
- **Choice:** `--surface-lowest` bg, ghost border, left-aligned, `border-radius: 1.5rem`, radio ○ → ✓ สี `--sel`
- **FAB:** `--primary` circle, 44–48px (BGM) · เซียมซีเป็นกล่องในหน้า result ไม่ใช่ FAB

---

## 4. App Architecture — 6 Views

```
view-landing  →  view-gender  →  view-quiz (Stage 1 · E1–E5)
                                      ↓  calcHouse()
                               view-bento (pop-up Q ก่อน → ลากอาหาร)
                                      ↓
                               view-quiz (Stage 2 · E6–E10)
                                      │  หลัง E9: เลือกได้ → view-goldfish → E10
                                      ↓  outro → calcYokai()
                               view-loading  →  view-result
```

| View ID | Screen | Key Elements |
|---|---|---|
| `view-landing` | Landing Page | Art fade hero + โลโก้ภาพ (`.hero-logo` วงแสงครีม) + ปุ่ม Begin Journey · สารานุกรมภูตเอาออกไปก่อน (2026-11-30) |
| `view-gender` | Event 0 · Gender | Mirror + 3 gender card buttons |
| `view-quiz` | Quiz (Stage 1 & 2 shared) | ด้ายแดง 11 ปม + ผ้าม่านชื่ออีเวนต์ + การ์ดเรื่อง (ข้อความค่อยๆ ขึ้น) + รายการตัวเลือก ○→✓ + ปุ่มยันต์ 次 · E2 มีฉากแขกกรูก่อน (`#crowd-intro`) · E3 ไฟดับ จุดไม้ขีดส่อง (`#quiz-blackout`) · E7 ฝน |
| `view-key` | E5 / E9 / E10 Key Scene | บท lead เป็นหน้าบรรยายแบบเดิมก่อน → ภาพฉากค่อยๆ ปรากฏ (1.2s) → ม้วนกระดาษชื่อฉาก → ภาพอีเวนต์เต็มจอ + กล่องบทแบบ VN (LOG/HIDE) → ตัวเลือกกลางจอเหนือกล่องแบบเกมจีบ ไม่มีแถบเลื่อน (ยืมจาก view-quiz) · หลังตอบ E5 บทเช้าวันแรกเล่นต่อในกล่องเดิม (มีตัวเลือกตอบ "คุณ") ก่อน CHAPTER 02 |
| `view-bento` | Bento Mini-Game | (ก่อนเข้า view: narration บทเชื่อมฟ้าสาง → ฉากเบนโตะหน้าแยก) → Intro card → pop-up Q (prompt อย่างเดียว) → drag & drop food → Continue → บทพูดของแขก |
| `view-doll` | E7 Teru Teru Bozu | พื้นหลังหน้าต่างฝน · Intro card → วาดหน้า (ซูมหัว · สีฟิกซ์ + วงล้อสี, 3 ความหนา, undo/clear) → Next → แต่งตัว (แท็บ 帽 Hat/頭 Head/首 Neck/飾 Charm + ชั้นวางแบบ Bento · แตะวาง/ลากย้าย · แตะชิ้น = ↻ ✕ ✓ + จุดสี, undo) → Done reveal — cosmetic, ไม่มีผลคะแนน |
| `view-goldfish` | หลัง E9 · ตักปลาทอง 金魚すくい | (ก่อนเข้า: กล่อง VN ของ E9 ชวน → เลือก "ไปตัก" → ภาพซุ้ม + ลุงร้านปลาต้อนรับแบบ VN) · วิธีเล่น → อ่างไม้กลม 9:16 (`container-type: size`, หน่วย cqw) · จับที่ด้ามกระชอนลากลงน้ำ ค่อยๆ ลากใต้ปลาจนวงเรืองทอง ยกนิ้ว = ตัก · กระชอน 2 อัน ไม่มีเวลา · ปลา 5 แบบ (แดง/เล็กไว/อ้วนหนัก/ดำ/ปลาหายาก) · การ์ดจบ: จำนวน + บทลุงตามขั้น 0–4/5–7/8+ — cosmetic → `state.goldfish` |
| `view-loading` | Loading Screen | Kanji cycle + spirit orb (3–4 sec auto-advance) |
| `view-result` | Result Page | Hero (Yokai ทักเอง + บับเบิ้ลแตะคุย + สวิตช์เพศซ้ายล่าง) + ป้ายไม้ 3 หัวข้อ + การ์ดวาชิ 心/縁/共 (หน้าการ์ดใจความเดียว · อ่านต่อ) + เหมือนกัน/ความเข้ากัน + คู่ที่เกือบได้ (กระจกฝ้าให้ถู) + ตุ๊กตา (+ โหลปลาทองถ้าตักปลา) + กล่องเซียมซี (ใบพลิก → เขียนคำขอบนใบ กดตรา 願 ค้างเพื่อฝาก) + ยันต์แชร์ 送 (แผ่นรูปแชร์ 御朱印 เลือกใส่เบนโตะ/ตุ๊กตา → บันทึกรูป) + เล่นอีกครั้ง (แตะ 2 ที) |

---

## 5. Scoring System — 2-Stage Funnel (Approved)

```
32 Yokai
  → Event 0:     เลือกเพศ                 → pool = 16
  → E1–E5:       House Sorting (คืนพายุ)   → pool = 4 (winningHouse)
  → Bento:       pop-up Q                  → Q แรกของ Stage 2
  → E6–E10:      Yokai Selection (แขกในหมอก) → เหลือ 1 = เนื้อคู่
รวม 11 ข้อ (5 + Bento + 5)
```
Pseudocode เต็ม → `DATA_SCHEMA.md` Section 5

### Stage 1 — House Sorting (E1–E5)
- วัด **บ้านของเนื้อคู่** จากแผลที่ผู้เล่นมี (Schema Therapy × Keirsey) ไม่ใช่บ้านของผู้เล่น
- 5 คำถาม ทุกข้อมี 4 ช้อย = 4 บ้านครบ · ช้อย: บ้านหลัก **+2**, บ้านสำรอง **+1** (`SECONDARY_HOUSE`: purple↔blue, green↔yellow)
- Tie-break: บ้านหลักที่ถูกเลือกบ่อยสุด → บ้านหลักล่าสุดไล่ย้อนจาก E5 (ไม่ random)
- `calcHouse()` เรียกทันทีหลังตอบ E5

### E7 · วาดหน้าตุ๊กตาไล่ฝน (view-doll)
- ฉาก E7 ("คืนหนึ่งฝนตกไม่ยอมหยุด…") เล่นเป็น narration ก่อนทั้งสองชุด · หน้าคำถามโชว์แค่ prompt
- J/P (purple/green): ถาม E7 ก่อน → วาด · T/F (blue/yellow): วาดก่อน → ถาม (คำถาม T/F คือ "ตุ๊กตาเสร็จแล้ว แขวนตรงไหน")
- ลำดับกำหนดใน `questions.js` → `yokai[2].doll = { JP: 'after', TF: 'before' }`
- รูปที่วาดเก็บใน `state.dollImage` → หน้า result โชว์คู่กับตุ๊กตาประจำ Yokai (`YOKAI_DATA[x].dollImage`)

### Bento Intermission
- ฉากเบนโตะ ("เช้าวันแรกที่เขาพักต่อ…") เล่นเป็น narration หน้าแยก ต่อจาก lead และก่อนการ์ด "Time to prepare some bento." · pop-up โชว์แค่ prompt
- กฎเดียวกับ E7: ข้อที่มีมินิเกม เล่นฉากเป็น narration ก่อนการ์ดเสมอ
- pop-up คำถามขึ้น **ก่อน** ลากอาหาร · คำตอบ = Q แรกของ Stage 2
- ลากอาหารลงกล่องอิสระ ไม่มีผลคะแนน → Continue → บทพูดของแขก → E6

### Stage 2 — Yokai Selection (Bento + E6–E10)
- stem เดียวกันทุกบ้าน · บ้านล็อกตัวอักษรไว้ 2 ตัว เหลือ 2 แกนให้วัด
- Bento / E6 / E7 = แกนที่ 2 (`HOUSE_AXIS`: purple/green = **J/P**, blue/yellow = **T/F**) — มี 2 ชุดช้อยต่อข้อ
- E8 / E9 / E10 = **E/I** — ชุดเดียวทุกบ้าน
- แต่ละข้อ: ช้อยขั้วละ 2 ตัว · ตัดสิน **เสียงข้างมาก 3 ข้อต่อแกน** (ไม่มีเสมอ ไม่มี tie-breaker)
- ทุกช้อยติด function (Te/Ne/Pi ฯลฯ) → เก็บใน `stage2Answers` ไว้ใช้หน้า result ไม่มีผลกับคะแนน

### House → Yokai Pools
```javascript
const HOUSE_POOLS = {
  purple: ['Tenjin',    'Yumekui',  'Ryuu',     'Kitsune' ],
  green:  ['Shinigami', 'Yukionna', 'Oni',      'Tanuki'  ],
  blue:   ['Tengu',     'Ningyo',   'Jorogumo', 'Inugami' ],
  yellow: ['Nekomata',  'Hebi',     'Raijin',   'Fuujin'  ]
};
```

---

## 6. State Object (Approved)

```javascript
let state = {
  playerGender:      '',   // 'male' | 'female' | 'nonbinary'
  targetGender:      '',   // 'male' | 'female' | 'any'
  resultGenderShown: '',   // เวอร์ชันที่โชว์บน result page (toggle ได้)

  houseScores:   { purple:0, green:0, blue:0, yellow:0 },
  houseAnswers:  [],       // บ้านหลักแต่ละข้อ ตามลำดับ — tie-break
  winningHouse:  '',

  yokaiPool:     [],       // set โดย loadStage2()
  stage2Answers: [],       // [{ qid, axis, pole, fn }] — เสียงข้างมาก + function สำหรับ result
  winningYokai:  '',

  stage:         1,        // 1 = house sorting, 2 = yokai selection
  currentQ:      0,
  bentoSelected: [],
  dollImage:     '',       // PNG dataURL ตุ๊กตาที่ผู้เล่นวาด (E7) — cosmetic
  goldfish:      null,     // หลัง E9: { count, rare } · null = ไม่ได้ตัก — cosmetic
  resultGreeted: false,    // หน้า result: ภูตทักไปแล้ว (สลับเพศไม่ทักซ้ำ)
  nearCleared:   false     // หน้า result: กระจกฝ้าเช็ดแล้ว (สลับเพศยังใส)
};
```

---

## 7. Yokai Roster — 16 ตัว (×2 เพศ = 32 total)

| House | MBTI | Yokai | Emoji |
|---|---|---|---|
| 🟣 Purple (Analysts NT) | INTJ | Tenjin | 📜 |
| | INTP | Yumekui | 💤 |
| | ENTJ | Ryuu | 🐉 |
| | ENTP | Kitsune | 🦊 |
| 🟢 Green (Diplomats NF) | INFJ | Shinigami | 💀 |
| | INFP | Yukionna | ❄️ |
| | ENFJ | Oni | 👹 |
| | ENFP | Tanuki | 🍃 |
| 🔵 Blue (Sentinels SJ) | ISTJ | Tengu | 👺 |
| | ISFJ | Ningyo | 🧜 |
| | ESTJ | Jorogumo | 🕸️ |
| | ESFJ | Inugami | 🐕 |
| 🟡 Yellow (Explorers SP) | ISTP | Nekomata | 🐈‍⬛ |
| | ISFP | Hebi | 🐍 |
| | ESTP | Raijin | ⚡ |
| | ESFP | Fuujin | 🌪️ |

### Gender Logic
```
playerGender = 'female'    → targetGender = 'male'
playerGender = 'male'      → targetGender = 'female'
playerGender = 'nonbinary' → targetGender = 'any' (random + toggle)
```
Result page มีปุ่มสลับ male ↔ female version ตลอดเวลา

---

## 8. Landing Page Spec (Approved)

### Art Banner — Full-bleed fade
```css
/* รูปอาร์ตเต็มความกว้าง สูง ~70% หน้าจอ */
.art-section { position: relative; }

/* overlay fade ทับบนรูป */
.art-fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 45%,
    color-mix(in srgb, var(--bg) 22%, transparent) 70%,
    color-mix(in srgb, var(--bg) 55%, transparent) 88%, var(--bg) 100%);
  pointer-events: none;
}
```
- Nav ทับบนรูป (position absolute, z-index สูง)
- รูปจริง: `assets/ui/hero/hero.jpg`
- `.hero-content` ดึงขึ้นทับขอบล่างของรูป (`margin-top: -230px`) — โลโก้นั่งบนภาพปกที่จางเบาๆ ให้เห็นภาพหลังโลโก้ (เจ้าของขอ 2026-12-01: เดิมขาวไปจนไม่เห็นภาพ)

### Hero Content (ต่อจาก fade)
- Eyebrow: "✦ A Spirit Awaits ✦" (Noto Serif JP, gold, letter-spacing 4px)
- Title: "Ryokan of The **Spirits**" (Kaisei Decol, คำว่า Spirits = สีแดง)
- Kanji: "妖怪の宿"
- ปุ่ม "Begin Journey" ใต้คันจิทันที (`.hero-cta`)
- Gold ornamental divider (line + ✦ + line)
- Body text: italic, line-height 1.85 — อยู่ล่างสุด (สลับกับปุ่ม 2026-12-01)

---

## 9. Project Files

| File | Status | Purpose |
|---|---|---|
| `CLAUDE.md` | ✅ | Master rules + architecture |
| `CONTEXT_FOR_CLAUDECODE.md` | ✅ | Quick-start context for every Claude session |
| `DESIGN_SYSTEM.md` | ✅ | "Zen Hearth" — colors, fonts, components |
| `DATA_SCHEMA.md` | ✅ | State object, YOKAI_DATA structure, scoring pseudocode |
| `scoring-engine.js` | ✅ | Pure scoring functions (no UI) |
| `questions.js` | ✅ | 11 ข้อ FINAL (ไทย) + บทเชื่อมฉาก ตาม DATA_SCHEMA §4 |
| `thai-break.js` | ✅ | ตัดบรรทัดภาษาไทย (pure) — รายการคำห้ามแยก/ห้ามขึ้นต้น/ห้ามจบบรรทัด · ข้อความไทยทุกจุดต้องผ่าน `thaiBreakable()` |
| `README.md` | ✅ | Asset naming guide + folder structure |
| `.claude/agents/spirit-psychologist.md` | ✅ | Subagent: MBTI/psychometrics — เขียน/ตรวจ/จำลองคำถาม + เนื้อหาผลลัพธ์ (read-only, เสนอร่างเท่านั้น) |
| `.claude/agents/ryokan-storyteller.md` | ✅ | Subagent: นักเขียนนิยายไทย — ขัดเกลาฉาก/ช้อย/บทพูดให้สละสลวย พีเรียดเบาๆ อ่านง่าย โดยไม่เปลี่ยนสิ่งที่คำถามวัด (read-only, เสนอร่างเท่านั้น) |
| `.claude/agents/thai-line-editor.md` | ✅ | Subagent: บรรณาธิการภาษาไทย — เกลาบทพูด/ช้อยที่ร่างแล้วให้เป็นภาษาที่คนพูดจริง อ่านรอบเดียวเข้าใจ ไม่เหมือนแปลมา (ใช้หลัง storyteller · read-only) |
| `assets/yokai/` | ✅ | Yokai art — `{name}_{m|f}.png` × 32 ครบ (2026-12-01) |
| `assets/ui/` | ⬜ | hero_art, seigaiha, ornament_divider |
| `assets/audio/` | ⬜ | BGM + SFX |
| `index.html` | ✅ Step 1–2 | Shell + CSS tokens + Landing page |

---

## 10. Current Status

### ✅ Done
- Design system, style guide, design system doc ครบ
- Scoring redesign approved + documented (DATA_SCHEMA §5) — need-based houses +2/+1, Stage 2 เสียงข้างมากรายแกน
- เนื้อหาคำถาม 11 ข้อ + บทเชื่อมฉาก + ข้อความปิด FINAL (ภาษาไทย, ต้นฉบับอยู่ใน memory)
- Data schema + state object approved
- Yokai roster 16 ตัว confirmed
- 2-stage scoring architecture approved
- Gender routing logic approved
- Landing page design approved (art fade + paper stamp)

### ⬜ Todo
- [ ] `index.html` ทุก view (รอ plan mode)
- [ ] Wire scoring-engine.js เข้า UI
- [ ] Bento drag & drop
- [x] เขียน `scoring-engine.js` ใหม่ตาม DATA_SCHEMA §5 + `validateQuestions()` + `guardState()` แบบ throw
- [x] Result page ย้ายจาก lab V30 เข้าตัวจริง (2026-11-03): ป้ายไม้วอลนัท · การ์ดวาชิ · ภูตทัก · กระจกฝ้า · กล่องเซียมซี + ใบพลิก (คำทำนายไทย) · ซองแชร์ · สวิตช์เพศ · เล่นอีกครั้งแตะ 2 ที
- [ ] ลบโฟลเดอร์ `lab/` (ตัวทดลองหน้า result) เมื่อเจ้าของไม่ใช้แล้ว — ไม่ได้อยู่ใน git
- [ ] Loading animation
- [ ] BGM/SFX audio manager (stub ก่อน)
- [x] ลบปุ่มเทส `devRandomResult()` + `.dev-shortcut` แล้ว (2026-11-30)
- [x] รูปแชร์ (2026-11-17 จาก lab/ema-lab): หน้า 御朱印 1080×1920 วาดลง canvas เอง (ไม่ใช้ html2canvas) · ตราไทป์ในแถวคำบรรยาย · เลือกใส่ "เบนโตะที่ฉันทำให้เขา" / "ตุ๊กตาไล่ฝนของเรา" · แชร์ไฟล์ได้ = share sheet ไม่ได้ = ดาวน์โหลด PNG
- [x] คำขอบนใบเซียมซี (2026-11-17): เขียนต่อท้ายคำทำนาย กดตรา 願 ค้าง 1.6 วิ · เก็บใน localStorage เครื่องผู้เล่น ไม่มี backend · เปิดอ่าน/ถอนได้จากกระบอกเซียมซี
- [ ] ลองคำขอ + รูปแชร์บนมือถือจริง: คีย์บอร์ดบังช่องเขียนคำขอไหม · กดตราค้างด้วยนิ้ว · ปุ่มแชร์รูปเปิด share sheet / บันทึกลงเครื่องได้จริง
- [x] รูปแชร์ของ Tanuki ♀: เปลี่ยนจาก mp4 พื้นขาวเป็น `tanuki_f.png` พื้นโปร่ง (2026-12-01)
- [x] เขียน `questions.js` ใหม่ตาม DATA_SCHEMA §4 (ข้อความภาษาไทย 11 ข้อ + lead/afterArrange/outro)
- [ ] แปลคำถามเป็น EN (ทีหลัง)
- [x] โลโก้ตัวอักษร (2026-11-29): เจ้าของเลือกแบบ C ด้ายแดง แสงชมพู ทำแค่ไทโป แล้วจะแต่งต่อเองใน Photoshop · ไฟล์อยู่ `assets/ui/logo/` (svg + png + psd 7 เลเยอร์ + svg แยกชิ้น) · ตัวสร้างอยู่ `lab/logo-type-build.js`
- [x] โลโก้แบบภาพวาดเป็นเวกเตอร์ (2026-11-30): `assets/ui/logo/art/` (svg + png + psd 6 เลเยอร์ + svg แยกชิ้น) · ตัวสร้างอยู่ใน `lab/` (ไม่อยู่ใน git) · เจ้าของจะเกลาขอบใน Photoshop
- [x] โลโก้วงแหวนซากุระ วาดเวกเตอร์ใหม่ทั้งหมด (2026-11-30): `assets/ui/logo/sakura-ring/` (svg + png + psd 7 เลเยอร์ + svg แยกชิ้น) · ตัวอักษร Cormorant Upright (OFL) บางลง + ตัว y วาดเอง · ตัวสร้าง `lab/logo2/build.py` (ไม่อยู่ใน git)
- [x] ใส่โลโก้บนแลนดิ้ง (2026-11-30): ไฟล์จากเจ้าของ (Drive) `assets/ui/logo/final/logo_full.png` → ย่อ `logo.webp` 1000px · `<h1 class="hero-logo">` alt = ชื่อเกม · วงแสงครีมด้านหลังยกตัวหนังสือสีเข้มออกจากรูปฮีโร่ + ค่อยๆ ลอยขึ้น · สารานุกรมภูต (lorebook) เอาออกไปก่อน
- [x] UI: pop-up Bento ก่อนลากอาหาร, หน้าบรรยาย lead/outro (ดีไซน์ชั่วคราว), progress 11 ขั้น
- [x] วาดหน้าตุ๊กตาไล่ฝน E7 (view-doll) — 2 ขั้น: วาดหน้า (ซูมหัว) → แต่งตัว (ของแต่ง 4 หมวด, undo)
- [x] ของแต่งตุ๊กตาจริง 18 ชิ้น 41 สี (`assets/ui/doll/acc/`) · เลย์เอาต์แบบ picrew: ตุ๊กตาเต็มจอ + แผ่นวาชิล่าง (แท็บรูป 帽 頭 首 飾 → จุดสี → กริด 5 ช่อง ✓) + ยันต์ 次/完 · แตะใส่/แตะถอด/ลากย้าย/หมุน (ปุ่มจับบน-ล่าง)/เปลี่ยนสี · พื้นหลังหน้าต่างฝน (2026-11-17)
- [x] ลากบน iPhone (2026-12-01): กดค้างขึ้นสีฟ้า (เลือกข้อความ) + ของหลุดมือ → ปิดการเลือก/เมนูกดค้างทั้ง `#view-bento` `#view-doll` · ชั้นวางเบนโตะตัดสินลาก/เลื่อนจากทิศแรก แล้วกัน iOS แย่งนิ้ว
- [ ] ลองลากเบนโตะ/ตุ๊กตาบน iPhone อีกรอบหลังแก้ (2026-12-01)
- [ ] ลองแต่งตัวตุ๊กตาบนมือถือจริง: ปุ่มจับหมุนชิ้นที่ชิดขอบบน (มงกุฎ) โดนกรอบตัด — ใช้ปุ่มล่างแทนได้
- [x] ชั้นวาง Bento: แถบเลื่อน + ลูกกลิ้งเมาส์เลื่อนข้าง (PC) + ปุ่ม Undo
- [x] อาหารเบนโตะเพิ่ม 12 อย่างจาก Drive (2026-11-30) → 26 อย่าง: まきずし サーモン はまち おおとろ たこやき かぼちゃ れんこん なす にんじん トマト レタス ガリ · ตัวละครเพิ่ม 8 รูป (♀ Hebi Kitsune Raijin Ryuu Tenjin · ♂ Ryuu Tenjin Yukionna) + ตุ๊กตา Ryuu Tenjin
- [x] ชั้นวาง Bento สองแถว 14 อย่าง (+ハンバーグ しゃけ タコさんウインナー ショウロンポウ さくらもち) + มือชี้ปัด ↔ + ขอบขวาจาง · ของที่วางแล้วลากย้ายได้ / ลากออกนอกกล่อง = เอาออก (ตุ๊กตาด้วย) (2026-11-03)
- [x] E4 ห้องต้องห้าม: ช้อยซ่อนหลังประตูบานเลื่อน (Split Reveal) · ภาพประตู CSS ชั่วคราว
- [ ] รูปประตูบานเลื่อนจริง (E4)
- [x] รูปตุ๊กตาไล่ฝนประจำ Yokai (`assets/ui/doll/{name}_teru.png`) ครบ 16 + ตัวละครครบ 32 จาก Drive (2026-12-01): ใหม่ ♂ Yumekui Kitsune Shinigami Ningyo Jorogumo Fuujin · ♀ Jorogumo Tanuki · อัปเดต ♀ Fuujin ♂ Ryuu · เงาฉากแขกกรู `crowd/fuujin_f.png` export ใหม่
- [x] BG เมฆ `assets/ui/quiz/cloud_bg.jpg` ทุกอีเวนต์คำถาม (E3 เลิกใช้ภาพโคมไฟ เหลือแค่ glass)
- [x] รูปช้อย E2 (ประตู ชา ร่ม รองเท้า) `assets/ui/choice/choiceevent2/*_sm.png` แสดงแบบเดียวกับ E1 (2026-11-17)
- [ ] การ์ดช้อยข้ออื่นยังไม่มีรูป
- [x] ย้ายงานแล็บเข้าเกมจริง เฟส 1 (2026-11-03): หน้าคำถามใหม่ — ด้ายแดง 11 ปม, ผ้าม่านชื่ออีเวนต์, ข้อความค่อยๆ ขึ้น, ตัวเลือกแบบ ○→✓, ปุ่มยันต์ 次 + ตราซากุระ, สีแดงแทนส้ม, รูปของหาย E1 (เงา → กางออก + เส้นยึกยือ)
- [x] เฟส 2 ประตู E4 ใหม่ (เปิดทีละบาน, บานที่ฟังแล้วจาง, ข้อความค่อยๆ ได้ยิน) · เฟส 4 ฝน E7 · เฟส 5 ฉากแขกกรู E2 + SKIP ทุกคน (2026-11-03)
- [x] เฟส 3 E5/E10 แบบ VN (`#view-key`): ม้วนกระดาษ, กล่องบรรยาย/คำพูด "???", LOG/HIDE, แสงฟ้าสาง/หมอก, ภาพ E10 + เส้นสั่น (2026-11-03)
- [x] ภาพฉาก E5 `assets/ui/event5_porch/BG.jpg` (ภาพร่างชั่วคราว 1080×1920 + เส้นสั่น)
- [x] E9 เทศกาลโคมเป็นหน้า VN (2026-11-03): บรรยายถึง "รุ่งเช้าฟ้าเปิดจริงๆ อย่างที่ลุ้นกันไว้" แล้วเข้า VN · กล่อง VN รองรับ `{ say, auto }` / `{ slow }` · ภาพยืม E10 ไปก่อน · คันจิ 満月 ชั่วคราว
- [ ] ภาพฉาก E9 ของตัวเอง (ตอนนี้ใช้ภาพงานเทศกาลของ E10)
- [x] บทเช้าวันแรก (`bento.lead`) เล่นต่อในกล่อง VN ของ E5 พร้อมตัวเลือกตอบ (ป้าย "คุณ") → CHAPTER 02 → เบนโตะ (เจ้าของเลือกลำดับ ก, 2026-11-03) · ประตู E4: คำแนะนำเงียบลง, 「 」 ไม่ชนข้อความ
- [x] ลดแรมรูป (2026-11-03): เงาฉากแขกกรู `assets/ui/crowd/` 320px (~50MB → ~5MB แรม, 5.8MB → 0.3MB โหลด) + โหลดล่วงหน้า · รูป E1 `*_sm.png` 320px (~15MB → ~1.6MB แรม)
- [x] เกลาก่อนพรีเซนต์ (2026-11-30): ภาพฉาก VN E5/E9/E10 + ซุ้มปลาทอง + เมฆ เป็น JPG (3MB → 0.2–0.4MB, ต้นฉบับ PNG เก็บไว้) · โหลดล่วงหน้า 1 ข้อ (`preloadAhead`) · ฉาก VN เปิดเมื่อภาพพร้อมแล้วเท่านั้น (เลิกจอมืดมีแสงลอยก่อนภาพมา) · แสงฉากเก่าดับทันทีไม่ค่อยๆ จางทับฉากใหม่ · ปุ่ม 次 กดซ้ำ/Enter ระหว่างประทับตราไม่ error แล้ว
- [x] UI ในเกมเป็นไทยล้วน (2026-11-30, อาจารย์ติอังกฤษปนไทย): หน้าเลือกเพศ, การ์ดเบนโตะ/ตุ๊กตา, ปุ่ม ย้อน/ล้าง/ไปต่อ/เสร็จแล้ว, ย้อนอ่าน/ซ่อน/ปิด/ข้าม → `UI_TEXT` · คงอังกฤษ: tap to continue, loading, ป้าย Event/CHAPTER, แลนดิ้ง
- [ ] ปุ่มเลือกเพศ 3 รูปมีคำ male / non-binary / Female ในภาพ — เจ้าของแก้ในภาพเองถ้าต้องการ
- [x] ชื่อตัวภูต 32 ชื่อ (2026-11-30): `YOKAI_DATA[x].male/female.given` เป็นอักษรโรมัน (Kai / Saki) · หัวใหญ่หน้า result + รูปแชร์ + คู่ที่เกือบได้ · บรรทัดล่าง = ชนิดภูต คันจิ · ชื่อไทย · whyLead ใช้ `{name}`
- [x] รูปแชร์ (2026-12-01): วงไล่สีประจำภูต 16 ภาพ + ลายนกกระเรียนกับเต่า แทนวงแดง · ภาพต้นฉบับจาก Drive ของเจ้าของ (เลือกวงใหม่ = แทนไฟล์ `assets/ui/share/sun_{name}.jpg`)
- [ ] ลองบนมือถือรุ่นเก่า: เส้นสั่นเต็มจอ E10 — ถ้ากระตุกค่อยย่อภาพ/ลดเฟรม
- [x] E3 ฟ้าผ่า: ไฟดับทีละดวง → มืด → ปัดจุดไม้ขีด นิ้วจับก้าน ไฟอยู่เหนือนิ้ว ส่องอ่านช้อย (`q.blackout`, เลิกม่านดำ `.quiz-black-in`) · ตัวอย่างใน `lab/lightning-lab.html` V7 (2026-11-03)
- [ ] ลอง E3 บนมือถือจริง: ระยะไฟ/นิ้ว, ปัดจุดไม้ขีด, หน้าเลื่อนเองตอนลากใกล้ขอบ
- [ ] ข้อความร่างรออนุมัติ: คอมเมนต์ฉากแขกกรู 6 อัน, ตึง/โครม/ตุ้บ, คันจิ 暁 / 最後の灯
- [x] มินิเกมตักปลาทองหลัง E9 เข้าเกมจริง รอบ 1 (2026-11-17): ชวนในกล่อง VN ของ E9 (`{ branch }`) → ลุงร้านปลาต้อนรับ (`{ uncle }` + รูปลุง) → `#view-goldfish` → `state.goldfish` · รูปปลา/กระชอน/พื้นหลัง/ลุง เจ้าของวาด (`assets/ui/goldfish/`) · ตัวทดลองอยู่ `lab/goldfish-lab.html`
- [ ] ⚠ ข้อความร่างรออนุมัติ: `QUESTIONS.goldfish` ทั้งก้อน (คำชวน, บทลุง, วิธีเล่น, บับเบิ้ลภูตระหว่างเล่น, บทลุงตอนจบ 3 ขั้น)
- [x] โหลปลาทองหน้า result (2026-11-17): `.result-bowl` ที่พื้นหน้าตุ๊กตา เฉพาะเมื่อตักปลา · `.fish-bowl` ใช้ร่วมกับโหลในเกม · ปุ่มสุ่มผลลัพธ์สุ่มปลาด้วย
- [ ] ตักปลาทองรอบ 2: บทภูตหน้า result 48 บท (16 ตัว × ขั้น 0–4/5–7/8+) + บทปลาหายาก 16 บท → storyteller → thai-line-editor → อนุมัติ → บับเบิ้ล (เฉพาะเมื่อ `state.goldfish`)
- [ ] ลองตักปลาบนมือถือจริง (ความไวปลา, กระดาษเปื่อย/ขาด, จับด้าม)
- [x] หน้า result ใหม่ (2026-10-27): บับเบิ้ลแตะคุย + การ์ดปัด 3 ใบ + คู่ที่เกือบได้บอกเหตุผล + ตุ๊กตาแปะ · เลิกบทพูดหลัง loading (memory/near)
- [x] บับเบิ้ล `lines` ครบ 16 ตัว (8 ตัวหลัง Yumekui Ryuu Shinigami Tanuki Ningyo Jorogumo Hebi Raijin อนุมัติ 2026-10-27)
- [x] การ์ด 縁 `why`/`whyLead` + 共 `life` ครบ 16 ตัว · การ์ด 心 `HOUSE_HEART` ครบ 4 บ้าน (2026-10-27)
