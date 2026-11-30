# DATA_SCHEMA.md — Ryokan of The Spirits
> Last updated: Phase 2 · Question design final (need-based houses + letter-axis Stage 2)
> Do not change data structures without updating this file first.

---

## 1. State Object

```js
let state = {
  // ── Event 0 ──────────────────────────────────────────
  playerGender:      '',   // 'male' | 'female' | 'nonbinary'
  targetGender:      '',   // 'male' | 'female' | 'any' (derived, see Gender Logic)
  resultGenderShown: '',   // 'male' | 'female' — เวอร์ชันที่โชว์บน Result page (toggle ได้)

  // ── Stage 1 · E1–E5 · House Sorting ──────────────────
  houseScores: {
    purple: 0,   // Analysts  NT · เยียวยา Self-Sacrifice
    green:  0,   // Diplomats NF · เยียวยา Emotional Deprivation
    blue:   0,   // Sentinels SJ · เยียวยา Abandonment
    yellow: 0    // Explorers SP · เยียวยา Unrelenting Standards
  },
  houseAnswers:    [],     // บ้านหลักของแต่ละข้อที่ตอบ ตามลำดับ (ยาว 5) — ใช้ tie-break
  winningHouse:    '',     // set หลัง calcHouse() (ตอนจบ E5)

  // ── Stage 2 · Bento + E6–E10 · Yokai Selection ───────
  yokaiPool:     [],       // HOUSE_POOLS[winningHouse] — set โดย loadStage2()
  stage2Answers: [],       // [{ qid, axis, pole, fn }] ยาว 6 — คะแนน + เก็บ function ไว้ใช้หน้า result
  winningYokai:  '',       // set หลัง calcYokai()

  // ── Progress ──────────────────────────────────────────
  stage:         1,        // 1 = house sorting, 2 = yokai selection
  currentQ:      0,        // index ภายใน stage ปัจจุบัน (0-based) · stage 2 index 0 = Bento
  bentoSelected: [],       // [{ image, x, y }] อาหารที่วางในกล่อง ล่างขึ้นบน · x/y = % ของตัวกล่อง (ไม่ใช่ drop zone) — เก็บตอนกด Continue (readBentoLayout) ใช้วาดรูปแชร์ · ไม่มีผลคะแนน
  dollImage:     '',       // PNG dataURL (ตัวตุ๊กตา + หน้าที่วาด + ของแต่ง) จาก view-doll ใน E7 — cosmetic only
  goldfish:      null,     // หลัง E9: { count, rare } จาก view-goldfish · null = เดินผ่านไม่ตัก — cosmetic only

  resultGreeted: false,    // หน้า result: ภูตทัก (lines.greet) ไปแล้ว — สลับเพศ (renderResult ใหม่) ไม่ทักซ้ำ
  nearCleared:   false     // หน้า result: กระจกฝ้าคู่ที่เกือบได้ถูกเช็ดแล้ว — สลับเพศแล้วยังใส · ทั้งคู่รีเซ็ตตอนเล่นใหม่
};
```

ตัดออกจากเวอร์ชันก่อน: `lastHouseAnswer`, `yokaiScores`, `lastYokaiAnswer` (Stage 2 ใช้เสียงข้างมากรายแกน ไม่มีเสมอ จึงไม่มี tie-breaker)

---

## 2. Gender Logic

```
playerGender = 'female'   →  targetGender = 'male'
playerGender = 'male'     →  targetGender = 'female'
playerGender = 'nonbinary'→  targetGender = 'any'
                              (random male/female at result, toggleable)

resultGenderShown = targetGender  (default)
ปุ่มสลับบน Result page → toggle resultGenderShown ระหว่าง 'male' ↔ 'female'
```

ในเนื้อเรื่อง แขกในหมอกใช้ "เขา" (กลางทุกเพศ) และแทนตัวเองว่า "ข้า" — ไม่ต้องสลับข้อความตามเพศ

---

## 3. Yokai Data Structure

แต่ละ Yokai มี **2 เวอร์ชัน** (male / female) ใน key เดียวกัน

```js
const YOKAI_DATA = {
  Tenjin: {
    house:   'purple',
    mbti:    'INTJ',          // calcYokai() จับคู่ด้วย field นี้ — ห้ามซ้ำในบ้านเดียวกัน
    name:    'Tenjin',
    kanji:   '天神',          // บรรทัดใต้ชื่อ (kanji · title) + แทนรูปตอนยังไม่มีอาร์ต (หน้า result ไม่ใช้ emoji)
    title:   'เทพแห่งปัญญา',
    almost:  '…',             // คำพูดบนการ์ด "คู่ที่เกือบได้" ตอนตัวนี้เป็นคนที่เฉียด (ข้า/เจ้า) — แนว: ให้ผู้เล่นเสียดาย/สงสัยว่าใคร/อยากเล่นอีกรอบ — ภูตเตรียม/รอ/เกือบได้เจอ แต่ผู้เล่นไม่ทันรู้ (ไม่ตัดพ้อแรง) · บังคับทุกตัว
    dollImage: '',            // ตุ๊กตาไล่ฝนประจำตัว (ทั้งสองเพศใช้รูปเดียว) — ว่าง = ยังไม่มีรูป, หน้า result โชว์เฉพาะตุ๊กตาผู้เล่น

    // เนื้อหาหน้า result — ผู้บรรยายพูดกับผู้เล่น (คุณ) ใช้ร่วมทั้งสองเพศ · null = ยังไม่เขียน (ทยอยทำ)
    // ถ้ามี object ต้องครบทุก key ไม่งั้น throw (validateYokaiData) · ดู Section 9
    why:     '...',           // การ์ด 縁 "ทำไมถึงต้องเป็นเขา?" — มี whyLead: why = ส่วนกางอ่านต่อ · ไม่มี whyLead: why อยู่หน้าการ์ดเลย
                              // null = ไม่มีการ์ดใบนี้ · ห้ามอ้างช้อยข้อเดียวเป็นข้อเท็จจริง (ไม่มีช้อยไหนที่ทุกคนในบ้านเลือกแน่)
    whyLead: '... {name} ...', // {name} = ชื่อตัวตามเพศที่โชว์ (บังคับ) · หน้าการ์ด 縁 — ประโยคเล่าเต็มๆ ไม่ใช่วลีสั้น · ห้ามซ้ำกับ why (why คือการขยายความ) · ต้องมี why
    life: {                   // การ์ด 共 "ถ้าหากได้ใช้ชีวิตร่วมกัน…" · null = ไม่มีการ์ดใบนี้
      lead:  '...',           // หน้าการ์ด — ภาพชีวิตประจำวัน 1 ประโยค
      gain:  '...',           // แถว "คุณจะได้"
      clash: '...',           // แถว "อาจกระทบกัน"
      more:  '...'            // ส่วนกาง — รับมือกับจุดกระทบยังไง (ห้ามซ้ำหน้าการ์ด)
    },
    lines: {                  // บับเบิ้ลแตะคุยข้างหัว (ข้า/เจ้า) — แตะวน poke1 → chat1 → chat2 → poke2 → mist → วนใหม่
      greet: '…',             // ทักเองครั้งเดียวตอนเข้าหน้า (0.9 วิ) — ไม่อยู่ในวงแตะ · ทิ้งไว้ 15 วิ ภูตพูด chat1/chat2 เอง
      poke1: '…', chat1: '…', chat2: '…', poke2: '…',
      mist: { yellow: '…', purple: '…', green: '…', blue: '…' }   // key = บ้านของช้อย E5 ที่ผู้เล่นตอบ (houseAnswers[4])
    },                        // null = ไม่มีบับเบิ้ล

    match: {                  // การ์ด 相 "ความเข้ากัน" (ใช้ร่วมสองเพศ) — บังคับทุกตัว
      good:   ['คุยกันถูกคอ', 'ความหลงใหล'],          // "เข้ากันดีเรื่อง" — 2 ป้ายสั้น
      adjust: 'เขาห่วงคุณนะ แต่ไม่ค่อยแสดงออกให้เห็น'  // "ต้องค่อยๆ ปรับ" — ประโยคเต็มที่บอกว่าเขาเป็นยังไง (ไม่ตำหนิผู้เล่น)
    },

    male: {
      given:       'Kochi',   // ชื่อตัว — หัวใหญ่หน้า result + รูปแชร์ · ชนิดภูต (name) ลงบรรทัดล่าง · บังคับทุกตัว ทั้งสองเพศ
      image:       'assets/yokai/tenjin_m.png',   // รองรับ .gif / .webm / .mp4 · ว่าง = โชว์ kanji แทน
      tagline:     'The God of Knowledge'
    },

    female: { /* โครงเดียวกัน */ }
  },
  // ... Yokai ที่เหลืออีก 15 ตัว ใช้ structure เดียวกัน
};
```

### Yokai Roster ครบ 16 ตัว

| House | MBTI | Name | Emoji | Thai Name |
|---|---|---|---|---|
| purple | INTJ | Tenjin | 📜 | เทพแห่งปัญญา |
| purple | INTP | Yumekui | 💤 | ปีศาจกินฝัน |
| purple | ENTJ | Ryuu | 🐉 | มังกรเทพเจ้า |
| purple | ENTP | Kitsune | 🦊 | จิ้งจอกเก้าหาง |
| green | INFJ | Shinigami | 💀 | ยมทูต |
| green | INFP | Yukionna | ❄️ | ปีศาจหิมะ |
| green | ENFJ | Oni | 👹 | ยักษ์โอนิ |
| green | ENFP | Tanuki | 🍃 | ทานุกิ |
| blue | ISTJ | Tengu | 👺 | เทนกุ |
| blue | ISFJ | Ningyo | 🧜 | เงือกญี่ปุ่น |
| blue | ESTJ | Jorogumo | 🕸️ | ปีศาจแมงมุม |
| blue | ESFJ | Inugami | 🐕 | เทพสุนัข |
| yellow | ISTP | Nekomata | 🐈‍⬛ | แมวปีศาจสองหาง |
| yellow | ISFP | Hebi | 🐍 | ปีศาจงูขาว |
| yellow | ESTP | Raijin | ⚡ | เทพสายฟ้า |
| yellow | ESFP | Fuujin | 🌪️ | เทพวายุ |

---

## 4. Question Bank Structure

รวม **11 ข้อ**: Stage 1 = 5 ข้อ (ทุกคนชุดเดียวกัน) · Stage 2 = 6 ข้อ (Bento + E6–E10, stem เดียวกันทุกบ้าน)

```js
const QUESTIONS = {

  // ── Stage 1 · E1–E5 · ทุกคนได้ชุดเดียวกัน ───────────────
  house: [
    {
      id:     'e1',
      scene:  'Dusk',                    // ป้ายฉากบน quiz header
      lead:   [],                        // บทเชื่อมก่อนฉาก (ว่างได้) — ดู Section 7
      text:   'Story / situation text — Question?',   // คำถาม = ส่วนหลัง " — " ตัวสุดท้าย (การ์ดโชว์เป็นย่อหน้าแดง)
      choices: [
        { text: 'Choice text', house: 'purple', image: 'assets/ui/choice/…png' },   // house = บ้านหลัก (+2) · บ้านสำรองมาจาก SECONDARY_HOUSE · image ไม่บังคับ
        { text: 'Choice text', house: 'blue'   },
        { text: 'Choice text', house: 'yellow' },
        { text: 'Choice text', house: 'green'  }
      ]
    },
    // e2 … e5 — ทุกข้อมีครบ 4 บ้าน บ้านละ 1 ช้อย
    // e3 มี blackout: true — ไฟดับ จุดไม้ขีดส่องอ่านช้อย (UI เท่านั้น ไม่มีผลคะแนน)
    // e4 มี doors: true — ช้อยซ่อนหลังประตูบานเลื่อน (UI เท่านั้น ไม่มีผลคะแนน)
  ],

  // ── Stage 2 · Bento + E6–E10 · ทุกบ้านใช้ stem เดียวกัน ──
  yokai: [
    // index 0–2: แกนที่ 2 — มี 2 ชุดช้อย เลือกชุดตาม HOUSE_AXIS[winningHouse]
    {
      id:     'bento',
      scene:  'The First Day',
      lead:   ['…'],                     // บทเชื่อม "ฟ้าสาง"
      text:   'Story / situation text',
      sets: {
        JP: {
          prompt: 'Question line',
          choices: [
            { text: 'Choice text', pole: 'J', fn: 'Te' },
            { text: 'Choice text', pole: 'P', fn: 'Ne' },
            { text: 'Choice text', pole: 'J', fn: 'Fe' },
            { text: 'Choice text', pole: 'P', fn: 'Se' }
          ]
        },
        TF: { prompt: '…', choices: [ /* T·Ti, F·Fe, T·Te, F·Fi */ ] }
      },
      afterArrange: [[{ slow: ['…', '…'] }]]   // เฉพาะ bento — narration pages แบบเดียวกับ lead
    },
    // e6 — โครงเดียวกับ bento (ไม่มี afterArrange)
    // e7 — โครงเดียวกัน + doll: { JP: 'after', TF: 'before' }  (วาดหน้าตุ๊กตาหลัง/ก่อนตอบ ตามชุดที่บ้านใช้)

    // index 3–5: แกน E/I — ช้อยชุดเดียวทุกบ้าน
    {
      id:     'e8',
      scene:  'Rain Night',
      lead:   [],
      text:   'Story / situation text',
      axis:   'EI',
      prompt: 'Question line',
      choices: [
        { text: 'Choice text', pole: 'E', fn: 'Pe' },
        { text: 'Choice text', pole: 'I', fn: 'Ji' },
        { text: 'Choice text', pole: 'E', fn: 'Je' },
        { text: 'Choice text', pole: 'I', fn: 'Pi' }
      ]
    },
    // e9, e10
  ],

  // ── มินิเกมตักปลาทอง (หลัง E9, ข้อที่มี minigame: 'goldfish') ──
  goldfish: {
    invite:  [[ 'line', '"คำชวน"', { branch: ['ไปตัก', 'เดินต่อ'] } ]],  // หน้าเดียว · branch ตัวสุดท้ายเท่านั้น
    welcome: [[ { uncle: 'บทลุง' }, '"คำพูดภูต"' ]],                   // กล่อง VN เดิม · { uncle } = ป้าย "ลุงร้านปลา" + รูปลุง
    howto:   { title, steps: [[bold, rest] ×3], fish: { small, big, black, rare }, warn, start },
    say:     { start, catch: [..], small, big, black, rare, rareIn, flee, torn, next },  // บับเบิ้ลภูตระหว่างเล่น
    hud:     { title, done, tear, lift, grip },
    end:     { unit, rare, uncle: [{ min: 8, text }, { min: 5, text }, { min: 0, text }], next }  // min เรียงมาก→น้อย จบที่ 0
  },

  // ── ข้อความหลังตอบ E10 → Loading ─────────────────────
  outro: ['Bridge line', 'Closing line']
};
```

### กฎของข้อมูล (ตรวจโดย `validateQuestions()` ตอนโหลดหน้า — ผิดเมื่อไร throw ทันที)
- `house.length === 5`, `yokai.length === 6`
- Stage 1: ทุกข้อมีช้อย 4 ตัว ครบทั้ง 4 บ้าน ไม่ซ้ำ
- Stage 2 ชุดใดก็ตาม (`sets.JP`, `sets.TF`, หรือ E/I): ช้อย 4 ตัว แต่ละขั้ว 2 ตัว
- `yokai[0..2]` ต้องมี `sets.JP` และ `sets.TF` · `yokai[3..5]` ต้องมี `axis: 'EI'`
- ถ้ามี `doll`: ต้องมีทั้ง `JP` และ `TF` ค่าเป็น `'before'` | `'after'`
- ถ้ามี `doors` (house question): ต้องเป็น `true` เท่านั้น
- ถ้ามี `blackout` (house question): ต้องเป็น `true` เท่านั้น · ห้ามใช้กับ `doors` (ทั้งคู่ซ่อนช้อย) · ไฟดับ ผู้เล่นจุดไม้ขีดส่องอ่านช้อย (UI เท่านั้น ไม่มีผลคะแนน) — ตอนนี้ e3
- Stage 1: `text` ต้องมี `" — "` คั่นก่อนคำถาม (ส่วนหลังตัวสุดท้าย = คำถามสีแดงในการ์ด)
- `keyScene` (ข้อใดก็ได้): `{ art: path, kanji: text, fx: 'dawn' | 'fade' | 'lantern', boil?: true, lines?: [entries] }` · `lead` = หน้าบรรยายปกติก่อนเข้า VN · กล่อง VN = `lines` (string / `{ say, auto }` / `{ reply }` / `{ slow, breath }`) ตามด้วยย่อหน้าของ `q.text` · E9 ใช้ `lines` (ฉากเทศกาลโคม, `text: ''`) · E5/E10 ใช้ `q.text` → `lead` ยังเป็นหน้าบรรยายตามปกติ แล้วฉาก + ตัวเลือกเล่นใน `#view-key` แทนการ์ดคำถาม · กฎ (`validateKeyScene`): art/kanji เป็นข้อความไม่ว่าง · fx = dawn | fade · boil = true หรือไม่มี · ห้ามมี `doll` / `doors` / `intro` · lead เป็น string หรือ array ของ string เท่านั้น (ไม่มี slow/reply/say) · เครื่องหมาย " ต้องปิดครบ · บรรทัด = lead + ฉาก (Stage 1: ข้อความก่อน " — ", Stage 2: บรรทัดของ `q.text`) ส่วนในเครื่องหมายคำพูด = คำพูด · ตอนนี้ e5 (暁, dawn, boil) · e9 (満月, lantern, boil, ภาพร่วมกับ e10) · e10 (最後の灯, fade, boil) — คันจิเป็นตัวชั่วคราว
- `weather` (ข้อใดก็ได้): `'rain'` เท่านั้น หรือไม่มี — ตอนนี้ e7 · หน้าคำถามโชว์ฝนหลังการ์ด
- `intro` (ข้อใดก็ได้): `'crowd'` เท่านั้น หรือไม่มี — เล่นฉากหลังบทเชื่อม ก่อนการ์ดคำถาม · ตอนนี้ e2 (แขกภูตกรูเข้าเรียวกัง)
- `minigame` (ข้อใดก็ได้): `'goldfish'` เท่านั้น หรือไม่มี — ตอนนี้ e9 · ถ้ามีข้อใดใช้ `QUESTIONS.goldfish` ต้องผ่าน `validateGoldfish()` (invite มี branch ตัวเดียวเป็นบรรทัดสุดท้าย · welcome ใช้ `{ uncle }` ได้ · howto/say/hud/end ครบ · end.uncle เรียง min มาก→น้อย จบที่ 0)
- `image` (house question): มีครบทั้ง 4 ช้อยหรือไม่มีเลย (รูปเดียวจะดึงสายตา) · เป็น path · ห้ามใช้กับ `doors` — ตอนนี้ใช้ใน E1 (`bell` ม่วง · `omamori` ฟ้า · `pocketwatch` เหลือง · `notebook` เขียว)
- ข้อความในเกมเป็น**ภาษาไทย** ตามต้นฉบับใน memory ของเจ้าของ (`project_questions_draft.md`) — คัดลอกลง `questions.js` ตรงตัว
- ลำดับช้อยในไฟล์ไม่มีผล: UI สุ่มลำดับทุกครั้ง (`shuffled()`)

---

## 5. Scoring

### ค่าคงที่
```js
const HOUSE_POOLS = {
  purple: ['Tenjin',    'Yumekui',  'Ryuu',     'Kitsune' ],
  green:  ['Shinigami', 'Yukionna', 'Oni',      'Tanuki'  ],
  blue:   ['Tengu',     'Ningyo',   'Jorogumo', 'Inugami' ],
  yellow: ['Nekomata',  'Hebi',     'Raijin',   'Fuujin'  ]
};

// Stage 1: ช้อยบ้านหลัก +2 · บ้านสำรอง +1 (ตารางตายตัว ทุกข้อใช้กฎเดียว)
const SECONDARY_HOUSE = { purple: 'blue', blue: 'purple', green: 'yellow', yellow: 'green' };

// Stage 2: แกนที่ 2 ที่บ้านนั้นยังไม่ล็อก
const HOUSE_AXIS = { purple: 'JP', green: 'JP', blue: 'TF', yellow: 'TF' };

// ตัวอักษรที่บ้านล็อกไว้แล้ว: ? = E/I, _ = แกนที่ 2
const HOUSE_MBTI_TEMPLATE = { purple: '?NT_', green: '?NF_', blue: '?S_J', yellow: '?S_P' };
```

### Stage 1 — pickHouseAnswer(house)
```js
function pickHouseAnswer(house) {
  state.houseScores[house]                  += 2;
  state.houseScores[SECONDARY_HOUSE[house]] += 1;
  state.houseAnswers.push(house);
  state.currentQ++;
}
```

### calcHouse() — เรียกทันทีหลังตอบ E5
```js
function calcHouse() {
  const max  = Math.max(...Object.values(state.houseScores));
  let   ties = Object.keys(state.houseScores).filter(h => state.houseScores[h] === max);

  // Tie-break 1: บ้านที่ถูกเลือกเป็นบ้านหลักบ่อยที่สุด
  if (ties.length > 1) {
    const count = h => state.houseAnswers.filter(a => a === h).length;
    const top   = Math.max(...ties.map(count));
    ties = ties.filter(h => count(h) === top);
  }
  // Tie-break 2: ไล่ย้อนจาก E5 หาบ้านหลักล่าสุดที่อยู่ใน ties (ไม่ random)
  let winner = ties[0];
  if (ties.length > 1) {
    winner = [...state.houseAnswers].reverse().find(h => ties.includes(h));
  }
  if (!winner) throw new Error('[Ryokan] calcHouse: unresolved tie ' + JSON.stringify(state.houseScores));

  state.winningHouse = winner;
  loadStage2(winner);
}
```
Invariant: บ้านคะแนนสูงสุดต้องเคยเป็นบ้านหลักอย่างน้อย 1 ครั้ง (บ้านที่ได้แต่ +1 สูงสุด 5 แต้ม ขณะที่คู่ของมันได้ 10) → tie-break 2 หาเจอเสมอ · enumerate 1024 paths: ทุกบ้าน 25.0%

### loadStage2(house)
```js
function loadStage2(house) {
  state.yokaiPool     = [...HOUSE_POOLS[house]];
  state.stage2Answers = [];
  state.stage         = 2;
  state.currentQ      = 0;   // 0 = Bento
}
```

### getStage2Set(q) — ช้อยที่ผู้เล่นเห็นในข้อนั้น
```js
function getStage2Set(q) {
  if (q.axis === 'EI') return { axis: 'EI', prompt: q.prompt, choices: q.choices };
  const axis = HOUSE_AXIS[state.winningHouse];
  return { axis, prompt: q.sets[axis].prompt, choices: q.sets[axis].choices };
}
```

### Stage 2 — pickYokaiAnswer(q, choice)
```js
function pickYokaiAnswer(q, choice) {
  const { axis } = getStage2Set(q);
  state.stage2Answers.push({ qid: q.id, axis, pole: choice.pole, fn: choice.fn });
  state.currentQ++;
}
```

### calcYokai() — เสียงข้างมาก 3 ข้อต่อแกน (คี่ ไม่มีเสมอ)
```js
function majorityPole(axis) {
  const votes = state.stage2Answers.filter(a => a.axis === axis);
  if (votes.length !== 3) throw new Error(`[Ryokan] axis ${axis} has ${votes.length} votes, expected 3`);
  const [a, b] = axis.split('');               // 'EI' → 'E','I'
  return votes.filter(v => v.pole === a).length >= 2 ? a : b;
}

function calcYokai() {
  const house  = state.winningHouse;
  const mbti   = HOUSE_MBTI_TEMPLATE[house]
                   .replace('?', majorityPole('EI'))
                   .replace('_', majorityPole(HOUSE_AXIS[house]));
  const winner = state.yokaiPool.find(name => YOKAI_DATA[name].mbti === mbti);
  if (!winner) throw new Error(`[Ryokan] no yokai with ${mbti} in ${house}`);

  state.winningYokai      = winner;
  state.resultGenderShown = resolveResultGender();
}
```
ตอบสุ่มแล้วแต่ละตัวในบ้านออก 25% พอดี

ขั้วที่ชนะ = ตัวอักษรของ Yokai โดยตรง → ถ้าแกนชนะ 2-1 เสียงข้างน้อยคือขั้วตรงข้ามกับ Yokai เสมอ (ใช้กับ getNearMiss() ใน Section 9)

### Function ของผู้เล่น (เก็บไว้ใช้หน้า result — ไม่มีผลกับคะแนน)
`state.stage2Answers[].fn` = Te/Ti/Fe/Fi/Ne/Se (แกนที่ 2) และ Pe/Pi/Je/Ji (E/I) — ใช้ที่การ์ด "เหมือนกันตรงไหน" เท่านั้น ไม่มีผลกับการเลือก Yokai · `yokaiFn(mbti, axis)` หา function ของ Yokai จาก MBTI: JP → J: Te/Fe · P: Ne/Se · TF → J: Te/Fe · P: Ti/Fi · EI (dominant) → EJ Je · EP Pe · IJ Pi · IP Ji · `validateAlikeFns()` (ใน validateYokaiData) บังคับว่าทุกข้อที่ Yokai เจอ มีช้อยขั้วของมันที่เป็น function ของมันพอดี 1 ตัว

---

## 6. Flow ของ Bento

```
ตอบ E5 → calcHouse() → loadStage2() → CHAPTER 02
  → narration: lead ของ yokai[0] (บทเชื่อมฟ้าสาง) → yokai[0].text เป็นหน้าแยกอีกหน้า ("เช้าวันแรกที่เขาพักต่อ…")
  → showView('bento') → การ์ด "ได้เวลา / จัดเบนโตะแล้ว"
  → pop-up คำถาม Bento ขึ้น "ก่อน" ลากอาหาร — แสดงเฉพาะ prompt (ชุด JP/TF ตามบ้าน)
  → เลือกช้อย → pickYokaiAnswer → currentQ = 1
  → ลากอาหารลงกล่อง (cosmetic) → Continue
  → แสดง afterArrange ("นานแค่ไหนแล้วนะ…")
  → view-quiz: yokai[1] (E6) ซึ่ง lead = บทเชื่อม Bento→E6
```

### E7 · ตุ๊กตาไล่ฝน (view-doll)
```
ทั้งสองชุด: lead → narration E7 scene (q.text) ก่อน — หน้าคำถาม E7 แสดงเฉพาะ prompt
JP (purple/green):  lead → E7 scene → E7 prompt → ตอบ → view-doll → E8
TF (blue/yellow):   lead → E7 scene → view-doll → E7 prompt → ตอบ → E8
view-doll = intro card → วาดหน้า (ซูมหัว) → Next → แต่งตัว (ลากของแต่ง) → Done reveal
เสร็จแล้ว → state.dollImage = PNG dataURL (ตัวตุ๊กตา + หน้า + ของแต่ง)
```

### หลัง E9 · ตักปลาทอง (view-goldfish)
```
ตอบ E9 → กล่อง VN เดิมเล่น goldfish.invite → ตัวเลือก branch
  'เดินต่อ'  → state.goldfish = null → E10
  'ไปตัก'    → ภาพเปลี่ยนเป็นซุ้ม (bg.png) + ลุงโผล่ → goldfish.welcome → view-goldfish
view-goldfish = วิธีเล่น → ตัก (กระชอน 2 อัน ไม่มีเวลา) → กระชอนขาดหมด / กด "พอแล้ว" → การ์ดจบ (จำนวน + บทลุงตามขั้น)
  → state.goldfish = { count, rare } → ไปต่อ → E10
ขั้นจำนวน: 0–4 · 5–7 · 8+ (ใช้ทั้งบทลุงและบทภูตหน้า result รอบ 2)
```

---

## 7. บทเชื่อมฉาก (Narration)

> **ข้อยกเว้น:** `bento.lead` (เช้าวันแรก "แดดแรกลอดชายคา…" ถึง "…แล้วข้าจะไป") ไม่ได้เล่นในหน้าบรรยาย แต่เล่นต่อในกล่อง VN ของ E5 ทันทีหลังตอบ E5 (`continueKeyScene`) แล้วค่อย CHAPTER 02 → `bento.text` เป็นหน้าบรรยาย → view-bento · กล่อง VN รองรับ string / array / `{ reply }` — `{ slow }` / `{ say }` ไม่มีรูปแบบ VN (throw) · ข้อนี้ต้องให้ E5 เป็น key scene (ไม่ใช่ → throw)

| ที่อยู่ในข้อมูล | ใช้ตอนไหน |
|---|---|
| `q.lead` | แสดงก่อนฉากของข้อนั้น (เช่น บทเชื่อม E1→E2 อยู่ที่ `house[1].lead`) · array — 1 string = 1 หน้า · `\n` แบ่งบรรทัด = ขึ้นทีละแตะ · บรรทัดขึ้นต้นด้วย `"` = บทพูด · หน้าเขียนเป็น array ได้ (1 รายการ = 1 บรรทัด) และบรรทัดเป็น `{ reply: ['…', '…'] }` = ผู้เล่นเลือกประโยคตอบ (cosmetic, ไม่ใส่ `"` — ระบบครอบให้ตอนเลือก) หรือ `{ slow: ['วลี', 'วลี'], breath? }` = บรรทัดสะเทือนใจ ค่อยๆ โผล่ทีละวลีเองไม่ต้องแตะ (`breath` = แยกบรรทัดต่อวลี · `auto: true` = จบแล้วไหลไปบรรทัดถัดไปเอง) หรือ `{ say: '…', auto: true }` = ขึ้นบรรทัดถัดไปเองไม่ต้องแตะ (บรรทัดที่ผู้เล่นเลือกก็ไหลต่อเองเสมอ) · ตรวจโดย `validateNarration()` |
| `yokai[0].afterArrange` | หลังกด Continue ใน Bento · รูปแบบเดียวกับ `lead` · ตรวจโดย `validateNarration()` |
| `QUESTIONS.outro` | หลังตอบ E10 ก่อน Loading (บทเชื่อม E10→ปิด + ข้อความปิด) |
| `QUESTIONS.chapters` | `{ house: { number, title }, yokai: { number, title } }` — ตัวคั่นบทก่อน E1 (`house`) และหลังตอบ E5 ก่อน `yokai[0].lead` (`yokai`) · ตรวจใน `validateQuestions()` · แสดงด้วย `showChapter()` |

แสดงด้วย `showNarration(pages, onDone)` ใน index.html — สเปก UI ดู `DESIGN_SYSTEM.md` "Narration Overlay"

---

## 8. Progress

11 ขั้น: E1–E5 = 1–5 · Bento = 6 · E6–E10 = 7–11
```js
const step = state.stage === 1 ? state.currentQ + 1 : 6 + state.currentQ;   // 1–11
```

---

## 9. Result Data Access

```js
function getResult() {
  const yokai  = YOKAI_DATA[state.winningYokai];
  const gender = state.resultGenderShown;   // 'male' | 'female'
  return {
    name:     yokai.name,                 // ชนิดภูต (Oni) — บรรทัดล่าง
    given:    yokai[gender].given,        // ชื่อตัว (Kai / Saki) — ชื่อหัวใหญ่
    kanji:    yokai.kanji,
    mbti:     yokai.mbti,
    house:    yokai.house,
    title:    yokai.title,
    image:    yokai[gender].image,
    match:    yokai.match,
    heart:    HOUSE_HEART[yokai.house],   // การ์ด 心 — ระดับบ้าน
    why:      yokai.why,
    whyLead:  yokai.whyLead && yokai.whyLead.replace('{name}', yokai[gender].given),
    life:     yokai.life,
    lines:    yokai.lines,
    mist:     state.houseAnswers[4],      // บ้านของช้อย E5 → lines.mist[...]
    alike:    getAlike(yokai.mbti),       // [{ key, count }] ×2 — EI แล้วแกนที่ 2 · key = function ของ Yokai (count 1–3) หรือขั้ว เมื่อ function ตรงกัน 0 ข้อ (count ≥2)
    nearMiss: getNearMiss(yokai.mbti)     // { name, pole } | null
  };
}

// "เหมือนกันตรงไหน" — 2 แกนที่วัดใน Stage 2: ขั้วที่ชนะ = ตัวอักษรของ Yokai → นับว่าได้กี่ใน 3 (3 = ทุกข้อ · 2 = ส่วนใหญ่)
function getAlike(mbti) { /* ['EI', HOUSE_AXIS[house]].map(axis => ({ key: yokaiFn(mbti, axis), count: คำตอบแกนนั้นที่ fn ตรงกัน }) — 0 → ({ key: pole, count: countPole(axis, pole) })) */ }

// "คู่ที่เกือบได้" — แกนที่ชนะ 2-1 พลิกตัวอักษรนั้น → อีกตัวในบ้านเดียวกัน · pole = ขั้วที่ขาดไปอีกข้อเดียว
// ลำดับ: แกนที่ 2 ของบ้าน แล้ว E/I · ชนะ 3-0 ทั้งสองแกน = null → การ์ดบอกว่า "ใจคุณชัดทุกข้อ"
function getNearMiss(mbti) { /* หาไม่เจอในบ้าน = throw */ }

// HOUSE_HEART (index.html) — การ์ด 心 "ใจของคุณเป็นแบบไหน?" ต่อบ้าน:
//   { lead: หน้าการ์ด, invite: ต่อท้าย "{Yokai} จะชวนให้คุณลอง…", more: [ย่อหน้าส่วนกาง 1+] }
//   ครบ 4 บ้าน ตรวจโดย validateHouseHeart() ตอนโหลดหน้า
// (บทพูดหลัง loading แบบเก่า memory/near เลิกใช้ 2026-10-27 — loading ไป result ตรง · ข้อความเดิมอยู่ใน git e9e0a96)

// OMIKUJI (index.html) — ใบเซียมซีหน้า result: { taken: [...6], single: [...6] } ตามคำตอบ "ตอนนี้คุณโสดอยู่ไหม"
//   แต่ละใบ { rank: '大吉'|'吉'|'中吉'|'小吉'|'末吉'|'凶', th: คำไทยของอันดับ, text: คำทำนาย } · สุ่ม 1 ใบ
//   (แทน OMIKUJI_LIST ภาษาอังกฤษเดิม 2026-11-03 — ข้อความไทยแปลจากชุดเดิม)

// คำขอบนใบเซียมซี (2026-11-17) — ไม่อยู่ใน state · เก็บใน localStorage ของเครื่องผู้เล่นเท่านั้น ไม่มีเซิร์ฟเวอร์
//   key 'ryokan-kept-slip' = { wish: คำขอ (≤40 ตัว ตัดช่องว่างหัวท้าย), rank, th, text: ใบที่จับได้, at: เวลาที่ฝาก (ms) }
//   readKeptSlip() → slip | null (อ่านไม่ได้/ข้อมูลไม่ครบ = console.error แล้วนับว่าไม่มี) · saveKeptSlip(slip | null) (null = ถอนคำขอ)
//   อยู่ข้ามการเล่นใหม่ (resetGame ไม่ลบ) · มีใบที่ฝากไว้ = กระบอกเปิดใบเดิม ไม่จับใบใหม่จนกว่าจะถอน
//   ข้อความผู้เล่นลงจอทาง textarea.value เท่านั้น (ไม่ผ่าน innerHTML)

// รูปแชร์ (2026-11-17) — วาดลง <canvas> 1080×1920 ด้วย paintShot() ไม่ใช้ไลบรารี · loadShot() โหลดรูป+ฟอนต์ให้ครบก่อนวาด
//   ข้อมูล: getResult() (name, kanji, title, mbti, house → HOUSE_ROLE, match.good, alike[0] → ALIKE_LABEL) + รูปภูตจาก .result-art บนหน้า
//   เลือกใส่ได้ 2 อย่าง (SHARE_KEEPS): bento ← state.bentoSelected · doll ← state.dollImage + YOKAI_DATA[x].dollImage (ว่าง = ตุ๊กตาผู้เล่นตัวเดียว)
//   ไม่ใส่คำขอ / เซียมซี / การ์ด 心 ลงรูป

function toggleResultGender() {
  state.resultGenderShown =
    state.resultGenderShown === 'male' ? 'female' : 'male';
  renderResult();
}
```

---

## 10. Edge Cases

| Case | การจัดการ |
|---|---|
| House tie หลัง E5 | บ้านหลักที่ถูกเลือกบ่อยสุด → บ้านหลักล่าสุด (ไม่ random) · หาไม่เจอ = throw |
| Yokai tie | เกิดไม่ได้ (3 เสียงต่อแกน) · จำนวนเสียงผิด = throw |
| ไม่มี Yokai ที่ MBTI ตรงในบ้าน | throw — แปลว่า YOKAI_DATA/HOUSE_POOLS ผิด |
| เข้า view Stage 2 โดยไม่มี `winningHouse` | `guardState()` throw (Rule 5 — ไม่ reset เงียบ) |
| playerGender = nonbinary | targetGender = 'any' → random ที่ result แต่ toggle ได้ |
| refresh กลางคัน | state อยู่ใน memory เท่านั้น → หน้าโหลดใหม่เริ่มที่ landing เอง |
| ยังไม่มีอาร์ต Yokai | หน้า result โชว์ kanji (`YOKAI_DATA[x].kanji`) แทนรูป |
| สลับเพศบนหน้า result | renderResult() ใหม่ทั้งหน้า · ไม่ทักซ้ำ (`resultGreeted`) · กระจกที่เช็ดแล้วยังใส (`nearCleared`) · timer ของหน้าเก่าถูกล้างก่อน |
| ไม่มีใครเฉียด (`nearMiss` = null) | การ์ด 岐 เป็นประโยคเดียวเต็มการ์ด ไม่มีกระจก |
| บันทึกรูปแชร์บนเครื่องที่แชร์ไฟล์ไม่ได้ (`navigator.canShare({files})` = false) | ปุ่มเขียนว่า "บันทึกรูป" แล้วดาวน์โหลด PNG · แชร์ได้ = "แชร์รูปนี้" เปิด share sheet · แชร์ล้ม = toast "แชร์ไม่สำเร็จ ลองอีกครั้งนะ" |
| วาดรูปแชร์ไม่สำเร็จ (รูป/ฟอนต์โหลดไม่ได้) | console.error + toast "สร้างรูปไม่สำเร็จ ลองอีกครั้งนะ" · ปุ่มบันทึกยังกดไม่ได้ |
| เข้าหน้า result โดย `bentoSelected` ว่าง | `wireResultShare()` throw |
| เครื่องเก็บ localStorage ไม่ได้ ตอนกดตราฝากคำขอ | ไม่ประทับตรา · toast "เครื่องนี้เก็บคำขอไว้ไม่ได้" |
| คัดลอกลิงก์ชวนเพื่อน | "ข้อความ + ลิงก์" ลงคลิปบอร์ด แล้วขึ้น toast · คัดลอกไม่ได้ = toast "แชร์ไม่สำเร็จ ลองอีกครั้งนะ" |
