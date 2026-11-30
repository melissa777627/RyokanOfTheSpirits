// ============================================================
//  scoring-engine.js — Ryokan of The Spirits
//  State + scoring only. ฟังก์ชันที่ไปต่อ view (showView, loadQuestion ฯลฯ)
//  อยู่ใน index.html — ยกเว้น toggleResultGender / resetGame ที่เรียก UI ตรงๆ
//  Spec → DATA_SCHEMA.md §5
// ============================================================

// ── 1. CONSTANTS ────────────────────────────────────────────

const HOUSE_POOLS = {
  purple: ['Tenjin',    'Yumekui',  'Ryuu',     'Kitsune' ],
  green:  ['Shinigami', 'Yukionna', 'Oni',      'Tanuki'  ],
  blue:   ['Tengu',     'Ningyo',   'Jorogumo', 'Inugami' ],
  yellow: ['Nekomata',  'Hebi',     'Raijin',   'Fuujin'  ]
};

// Stage 1: บ้านหลัก +2 · บ้านสำรอง +1
const SECONDARY_HOUSE = { purple: 'blue', blue: 'purple', green: 'yellow', yellow: 'green' };

// Stage 2: แกนที่ 2 ที่บ้านยังไม่ล็อก
const HOUSE_AXIS = { purple: 'JP', green: 'JP', blue: 'TF', yellow: 'TF' };

// ตัวอักษรที่บ้านล็อกไว้: ? = E/I · _ = แกนที่ 2
const HOUSE_MBTI_TEMPLATE = { purple: '?NT_', green: '?NF_', blue: '?S_J', yellow: '?S_P' };

// ── 2. STATE ─────────────────────────────────────────────────

function createInitialState() {
  return {
    playerGender:      '',
    targetGender:      '',
    resultGenderShown: '',

    houseScores:  { purple: 0, green: 0, blue: 0, yellow: 0 },
    houseAnswers: [],
    winningHouse: '',

    yokaiPool:     [],
    stage2Answers: [],
    winningYokai:  '',

    stage:         1,
    currentQ:      0,
    bentoSelected: [],
    dollImage:     '',
    goldfish:      null,    // after E9: { count, rare } if they played the goldfish scoop · null = walked on (cosmetic)

    resultGreeted: false,   // the yokai's greet line plays once per result (a gender swap doesn't greet again)
    nearCleared:   false    // the near-miss glass stays wiped across a gender swap
  };
}

let state = createInitialState();

// ── 3. GENDER LOGIC ──────────────────────────────────────────

function setPlayerGender(gender) {
  state.playerGender = gender;
  if      (gender === 'male')   state.targetGender = 'female';
  else if (gender === 'female') state.targetGender = 'male';
  else                          state.targetGender = 'any';
}

function resolveResultGender() {
  if (state.targetGender === 'any') {
    return Math.random() < 0.5 ? 'male' : 'female';
  }
  return state.targetGender;
}

// ── 4. STAGE 1 · HOUSE ───────────────────────────────────────

function pickHouseAnswer(house) {
  state.houseScores[house]                  += 2;
  state.houseScores[SECONDARY_HOUSE[house]] += 1;
  state.houseAnswers.push(house);
  state.currentQ++;
}

function calcHouse() {
  const scores = state.houseScores;
  const max    = Math.max(...Object.values(scores));
  let   ties   = Object.keys(scores).filter(h => scores[h] === max);

  // Tie-break 1: บ้านที่ถูกเลือกเป็นบ้านหลักบ่อยที่สุด
  if (ties.length > 1) {
    const count = h => state.houseAnswers.filter(a => a === h).length;
    const top   = Math.max(...ties.map(count));
    ties = ties.filter(h => count(h) === top);
  }

  // Tie-break 2: ไล่ย้อนจาก E5 หาบ้านหลักล่าสุดที่อยู่ใน ties
  let winner = ties[0];
  if (ties.length > 1) {
    winner = [...state.houseAnswers].reverse().find(h => ties.includes(h));
  }
  if (!winner) {
    throw new Error('[Ryokan] calcHouse: unresolved tie ' + JSON.stringify(scores));
  }

  state.winningHouse = winner;
  loadStage2(winner);
  return winner;
}

// ── 5. STAGE 2 · YOKAI ───────────────────────────────────────

function loadStage2(house) {
  state.yokaiPool     = [...HOUSE_POOLS[house]];
  state.stage2Answers = [];
  state.stage         = 2;
  state.currentQ      = 0;   // 0 = Bento
}

// ช้อยที่ผู้เล่นเห็นในข้อนั้น: ชุด JP/TF ตามบ้าน หรือชุด EI
function getStage2Set(q) {
  if (q.axis === 'EI') return { axis: 'EI', prompt: q.prompt, choices: q.choices };
  const axis = HOUSE_AXIS[state.winningHouse];
  return { axis, prompt: q.sets[axis].prompt, choices: q.sets[axis].choices };
}

function pickYokaiAnswer(q, choice) {
  const { axis } = getStage2Set(q);
  state.stage2Answers.push({ qid: q.id, axis, pole: choice.pole, fn: choice.fn });
  state.currentQ++;
}

function majorityPole(axis) {
  const votes = state.stage2Answers.filter(a => a.axis === axis);
  if (votes.length !== 3) {
    throw new Error(`[Ryokan] axis ${axis} has ${votes.length} votes, expected 3`);
  }
  const [a, b] = axis.split('');
  return votes.filter(v => v.pole === a).length >= 2 ? a : b;
}

function calcYokai() {
  const house  = state.winningHouse;
  const mbti   = HOUSE_MBTI_TEMPLATE[house]
                   .replace('?', majorityPole('EI'))
                   .replace('_', majorityPole(HOUSE_AXIS[house]));
  const winner = state.yokaiPool.find(name => YOKAI_DATA[name].mbti === mbti);
  if (!winner) {
    throw new Error(`[Ryokan] calcYokai: no yokai with ${mbti} in ${house}`);
  }

  state.winningYokai      = winner;
  state.resultGenderShown = resolveResultGender();
  return winner;
}

// ── 6. QUESTION BANK CHECK ───────────────────────────────────
//  กฎตาม DATA_SCHEMA.md §4 — เรียกครั้งเดียวตอนโหลดหน้า

function validateChoiceSet(id, axis, choices) {
  const [a, b] = axis.split('');
  const count  = p => choices.filter(c => c.pole === p).length;
  if (choices.length !== 4 || count(a) !== 2 || count(b) !== 2) {
    throw new Error(`[Ryokan] ${id} ${axis}: need 2 '${a}' + 2 '${b}' choices`);
  }
}

// Narration page = string, or array of strings / { reply: [2+ strings] } / { slow: [1+ phrases], breath? } / { say, auto }
// extraLine(line) → true = a form only that caller allows (goldfish VN: { uncle } / { branch })
function validateNarration(where, pages, extraLine) {
  if (!Array.isArray(pages)) throw new Error(`[Ryokan] ${where}: narration must be an array of pages`);
  for (const page of pages) {
    if (typeof page === 'string') continue;
    if (!Array.isArray(page)) throw new Error(`[Ryokan] ${where}: page must be a string or an array`);
    for (const line of page) {
      if (typeof line === 'string') continue;
      if (extraLine && extraLine(line)) continue;
      if (line && Array.isArray(line.reply) && line.reply.length >= 2) continue;
      if (line && Array.isArray(line.slow) && line.slow.length >= 1) continue;
      if (line && typeof line.say === 'string' && line.auto === true) continue;
      throw new Error(`[Ryokan] ${where}: line must be a string, { reply: [2+ options] } or { slow: [1+ phrases] } or { say, auto: true }`);
    }
  }
}

// QUESTIONS.goldfish (DATA_SCHEMA §4): invite ends on one { branch: [play, skip] } · welcome may use { uncle } ·
// end.uncle tiers run from most fish down to min 0 so every count has a line
function validateGoldfish(g) {
  if (!g) throw new Error('[Ryokan] QUESTIONS.goldfish missing (a question has minigame: goldfish)');
  const isUncle  = line => typeof line.uncle === 'string';
  const isBranch = line => Array.isArray(line.branch) && line.branch.length === 2 && line.branch.every(isText);
  validateNarration('goldfish.invite', g.invite, isBranch);
  validateNarration('goldfish.welcome', g.welcome, isUncle);
  const invite = g.invite.flat();
  if (!isBranch(invite[invite.length - 1]) || invite.filter(l => typeof l === 'object' && l.branch).length !== 1) {
    throw new Error('[Ryokan] goldfish.invite: needs exactly one { branch: [play, skip] }, as its last line');
  }
  const h = g.howto;
  if (!h || !isText(h.title) || !isText(h.warn) || !isText(h.start) || !Array.isArray(h.steps) || !h.steps.length ||
      !h.steps.every(s => Array.isArray(s) && s.length === 2 && s.every(isText)) ||
      !['small', 'big', 'black', 'rare'].every(k => h.fish && isText(h.fish[k]))) {
    throw new Error('[Ryokan] goldfish.howto: needs title, steps [[bold, rest]], fish.small/big/black/rare, warn, start');
  }
  const s = g.say;
  if (!s || !Array.isArray(s.catch) || !s.catch.length ||
      !['start', 'small', 'big', 'black', 'rare', 'rareIn', 'flee', 'torn', 'next'].every(k => isText(s[k]))) {
    throw new Error('[Ryokan] goldfish.say: a line is missing');
  }
  if (!g.hud || !['title', 'done', 'tear', 'lift', 'grip'].every(k => isText(g.hud[k]))) throw new Error('[Ryokan] goldfish.hud: a label is missing');
  const e = g.end, tiers = e && e.uncle;
  if (!e || !isText(e.unit) || !isText(e.rare) || !isText(e.next) || !Array.isArray(tiers) || !tiers.length ||
      tiers[tiers.length - 1].min !== 0 || !tiers.every((t, i) => isText(t.text) && (i === 0 || t.min < tiers[i - 1].min))) {
    throw new Error('[Ryokan] goldfish.end: needs unit, rare, next and uncle tiers (most fish first, last min 0)');
  }
}

function validateQuestions() {
  const { house, yokai, outro, chapters } = QUESTIONS;
  for (const key of ['house', 'yokai']) {
    const c = chapters && chapters[key];
    if (!c || !c.number || !c.title) throw new Error(`[Ryokan] QUESTIONS.chapters.${key} needs number and title`);
  }
  [...house, ...yokai].forEach(q => validateNarration(q.id + '.lead', q.lead));
  [...house, ...yokai].forEach(q => { if (q.weather !== undefined && q.weather !== 'rain') throw new Error(`[Ryokan] ${q.id}: weather must be 'rain' or absent`); });
  // intro = a scene played between the lead narration and the card · only the E2 crowd exists
  [...house, ...yokai].forEach(q => { if (q.intro !== undefined && q.intro !== 'crowd') throw new Error(`[Ryokan] ${q.id}: intro must be 'crowd' or absent`); });
  // keyScene = plays as a visual-novel scene over its own art (index.html showKeyScene)
  [...house, ...yokai].forEach(q => { if (q.keyScene !== undefined) validateKeyScene(q); });
  validateNarration('outro', outro);
  validateNarration('bento.afterArrange', yokai[0].afterArrange);
  [...house, ...yokai].forEach(q => { if (q.minigame !== undefined && q.minigame !== 'goldfish') throw new Error(`[Ryokan] ${q.id}: minigame must be 'goldfish' or absent`); });
  if ([...house, ...yokai].some(q => q.minigame === 'goldfish')) validateGoldfish(QUESTIONS.goldfish);
  if (house.length !== 5) throw new Error('[Ryokan] QUESTIONS.house must have 5 questions');
  if (yokai.length !== 6) throw new Error('[Ryokan] QUESTIONS.yokai must have 6 questions');
  if (!outro.length)      throw new Error('[Ryokan] QUESTIONS.outro is empty');

  for (const q of house) {
    if (q.doors !== undefined && q.doors !== true) throw new Error(`[Ryokan] ${q.id}: doors must be true or absent`);
    // blackout = the choices are read by match light (E3) · both hide the choices, so never with doors
    if (q.blackout !== undefined && q.blackout !== true) throw new Error(`[Ryokan] ${q.id}: blackout must be true or absent`);
    if (q.blackout && q.doors) throw new Error(`[Ryokan] ${q.id}: blackout cannot combine with doors`);
    // the question is the part after the last " — " (the quiz card shows it as the red last paragraph)
    if (!q.text.includes(' — ')) throw new Error(`[Ryokan] ${q.id}: text needs " — " before its question`);
    // pictures: all four or none (one picture alone would pull the eye), never on a doors question
    const pics = q.choices.filter(c => c.image !== undefined);
    if (pics.length && (pics.length !== q.choices.length || q.doors || !pics.every(c => isText(c.image)))) {
      throw new Error(`[Ryokan] ${q.id}: image must be a path on all 4 choices or on none (and not with doors)`);
    }
    const houses = q.choices.map(c => c.house).sort().join(',');
    if (houses !== 'blue,green,purple,yellow') {
      throw new Error(`[Ryokan] ${q.id}: choices must cover all 4 houses once`);
    }
  }

  yokai.forEach((q, i) => {
    if (i < 3) {
      if (!q.sets || !q.sets.JP || !q.sets.TF) throw new Error(`[Ryokan] ${q.id}: needs sets.JP and sets.TF`);
      validateChoiceSet(q.id, 'JP', q.sets.JP.choices);
      validateChoiceSet(q.id, 'TF', q.sets.TF.choices);
      if (q.doll) {
        const ok = v => v === 'before' || v === 'after';
        if (!ok(q.doll.JP) || !ok(q.doll.TF)) throw new Error(`[Ryokan] ${q.id}: doll needs JP/TF = 'before' | 'after'`);
      }
    } else {
      if (q.axis !== 'EI') throw new Error(`[Ryokan] ${q.id}: must have axis 'EI'`);
      validateChoiceSet(q.id, 'EI', q.choices);
    }
  });
}

// keyScene: { art: path, kanji: text, fx: 'dawn' | 'fade', boil?: true } · the dialogue box only knows plain
// lines — lead pages must be strings / arrays of strings (no { slow } / { reply } / { say }), every quote closed —
// and the doll flow can't run inside it
function validateKeyScene(q) {
  const fail = msg => { throw new Error(`[Ryokan] ${q.id}.keyScene: ${msg}`); };
  const k = q.keyScene;
  if (!k || !isText(k.art) || !isText(k.kanji)) fail('needs art (path) and kanji');
  if (!['dawn', 'fade', 'lantern'].includes(k.fx)) fail(`fx must be 'dawn', 'fade' or 'lantern'`);
  if (k.boil !== undefined && k.boil !== true) fail('boil must be true or absent');
  if (k.lines !== undefined && !Array.isArray(k.lines)) fail('lines must be an array (or absent)');
  if (q.doll || q.doors || q.intro) fail('cannot combine with doll / doors / intro');
  // the VN box: keyScene.lines (string · { say, auto } · { reply } · { slow, breath }) then q.text
  const quoted = l => { if (((l.match(/["“”]/g) || []).length) % 2) fail(`unclosed quote in "${l.slice(0, 30)}…"`); };
  [...(k.lines || []), q.text].forEach(l => {
    if (typeof l === 'string') { quoted(l); return; }
    if (l && Array.isArray(l.reply) && l.reply.length && l.reply.every(isText)) return;
    if (l && isText(l.say) && (l.auto === undefined || l.auto === true)) { quoted(l.say); return; }
    if (l && Array.isArray(l.slow) && l.slow.length && l.slow.every(isText) && (l.breath === undefined || l.breath === true)) return;
    fail(`line ${JSON.stringify(l)} has no VN form`);
  });
}

// เนื้อหาหน้า result ต่อ Yokai: null = ยังไม่เขียน · ถ้ามี object ต้องครบทุก key (DATA_SCHEMA §3)
const isText = v => typeof v === 'string' && v !== '';
const hasTexts = (obj, keys) => !!obj && keys.every(k => isText(obj[k]));

function validateYokaiData() {
  for (const [name, y] of Object.entries(YOKAI_DATA)) {
    const fail = msg => { throw new Error(`[Ryokan] YOKAI_DATA.${name}.${msg}`); };
    if (!isText(y.kanji)) fail('kanji must be text');
    for (const g of ['male', 'female']) if (!y[g] || !isText(y[g].given)) fail(`${g}.given must be text (the spirit's own name)`);
    if (!y.match || !Array.isArray(y.match.good) || y.match.good.length !== 2 || !y.match.good.every(isText) || !isText(y.match.adjust)) {
      fail('match needs good: [2 labels] + adjust sentence');
    }
    if (!isText(y.almost)) fail('almost must be text (line on the "คู่ที่เกือบได้" card)');
    validateAlikeFns(name, y.mbti);
    if (y.why !== null && !isText(y.why)) fail('why must be text (or null)');
    if (y.whyLead !== null && (!isText(y.whyLead) || y.why === null)) fail('whyLead must be text and needs why (or null)');
    if (y.whyLead !== null && !y.whyLead.includes('{name}')) fail("whyLead must say {name} where the spirit's own name goes");
    if (y.life !== null && !hasTexts(y.life, ['lead', 'gain', 'clash', 'more'])) fail('life needs lead/gain/clash/more (or null)');
    if (y.lines !== null) {
      const ok = hasTexts(y.lines, ['greet', 'poke1', 'chat1', 'chat2', 'poke2']) && hasTexts(y.lines.mist, Object.keys(HOUSE_POOLS));
      if (!ok) fail('lines needs greet/poke1/chat1/chat2/poke2 + mist for all 4 houses (or null)');
    }
  }
}

// การ์ด "เหมือนกันตรงไหน" นับได้ก็ต่อเมื่อทุกข้อที่ Yokai ตัวนี้เจอ มีช้อยขั้วเดียวกับมันที่เป็น function ของมันพอดี 1 ตัว
function validateAlikeFns(name, mbti) {
  const house = Object.keys(HOUSE_POOLS).find(h => HOUSE_POOLS[h].includes(name));
  QUESTIONS.yokai.forEach(q => {
    const axis = q.axis || HOUSE_AXIS[house];
    const choices = q.axis ? q.choices : q.sets[axis].choices;
    const fn = yokaiFn(mbti, axis);
    const hits = choices.filter(c => c.pole === yokaiLetter(mbti, axis) && c.fn === fn).length;
    if (hits !== 1) throw new Error(`[Ryokan] ${q.id} ${axis}: ${name} (${mbti}) needs exactly one '${yokaiLetter(mbti, axis)}' choice with fn ${fn}`);
  });
}

// การ์ด "ใจของคุณเป็นแบบไหน?" — ระดับบ้าน ต้องครบทั้ง 4 บ้าน
function validateHouseHeart() {
  for (const house of Object.keys(HOUSE_POOLS)) {
    const h = HOUSE_HEART[house];
    if (!hasTexts(h, ['lead', 'invite']) || !Array.isArray(h.more) || !h.more.length || !h.more.every(isText)) {
      throw new Error(`[Ryokan] HOUSE_HEART.${house} needs lead, invite and more[1+]`);
    }
  }
}

// ── 7. RESULT HELPERS ────────────────────────────────────────

function getResult() {
  const yokai  = YOKAI_DATA[state.winningYokai];
  const gender = state.resultGenderShown;
  return {
    name:     yokai.name,                             // ชนิดภูต (Oni) — บรรทัดล่างใต้ชื่อตัว
    given:    yokai[gender].given,                    // ชื่อตัวตามเพศที่โชว์ (Kai / Saki) — ชื่อหัวใหญ่
    kanji:    yokai.kanji,
    mbti:     yokai.mbti,
    house:    yokai.house,
    title:    yokai.title,
    image:    yokai[gender].image,
    match:    yokai.match,                            // ความเข้ากัน: good = 2 เรื่องที่เข้ากันดี · adjust = ประโยคเรื่องที่ต้องค่อยๆ ปรับ
    heart:    HOUSE_HEART[yokai.house],
    why:      yokai.why,                              // null = ยังไม่เขียน
    whyLead:  yokai.whyLead && yokai.whyLead.replace('{name}', yokai[gender].given),
    life:     yokai.life,
    lines:    yokai.lines,
    mist:     state.houseAnswers[4],                  // บ้านของช้อย E5 → ประโยคพิเศษของบับเบิ้ล
    alike:    getAlike(yokai.mbti),
    nearMiss: getNearMiss(yokai.mbti)
  };
}

function countPole(axis, pole) {
  return state.stage2Answers.filter(a => a.axis === axis && a.pole === pole).length;
}

// 'ENTP', 'JP' → 'P'
function yokaiLetter(mbti, axis) {
  return [...mbti].find(ch => axis.includes(ch));
}

// แต่ละขั้วมีช้อย 2 ตัวคนละ function — ตัวที่ตรงกับ Yokai หาได้จาก MBTI (ไม่ต้องเก็บใน YOKAI_DATA)
// JP: function ที่หันออกนอกของขั้วนั้น (J → Te/Fe · P → Ne/Se) · TF: J ใช้ Te/Fe, P ใช้ Ti/Fi
// EI: dominant — E+J = Je · E+P = Pe · I+J = Pi · I+P = Ji
function yokaiFn(mbti, axis) {
  const has = ch => mbti.includes(ch);
  if (axis === 'JP') return has('J') ? (has('T') ? 'Te' : 'Fe') : (has('N') ? 'Ne' : 'Se');
  if (axis === 'TF') return (has('T') ? 'T' : 'F') + (has('J') ? 'e' : 'i');
  if (axis === 'EI') return has('E') ? (has('J') ? 'Je' : 'Pe') : (has('J') ? 'Pi' : 'Ji');
  throw new Error(`[Ryokan] yokaiFn: unknown axis ${axis}`);
}

// "เหมือนกันตรงไหน" — 2 แกนที่วัดใน Stage 2: ผู้เล่นเลือกช้อยที่คิดแบบเดียวกับ Yokai กี่ใน 3 ข้อ
// function ตรงกัน 0 ข้อ → โชว์ขั้วแทน (เสียงข้างมาก = ตรงกับ Yokai ≥2 ข้อเสมอ) · ทุกแถวจึงเป็นสิ่งที่เหมือนกันจริง count 1–3
// ไม่มีผลกับการเลือก Yokai
function getAlike(mbti) {
  return ['EI', HOUSE_AXIS[state.winningHouse]].map(axis => {
    const fn = yokaiFn(mbti, axis);
    const count = state.stage2Answers.filter(a => a.axis === axis && a.fn === fn).length;
    if (count) return { key: fn, count };
    const pole = yokaiLetter(mbti, axis);
    return { key: pole, count: countPole(axis, pole) };
  });
}

// "คู่ที่เกือบได้" — แกนที่ชนะ 2-1: อีกข้อเดียวเอนไปขั้วตรงข้าม ก็ได้อีกตัวในบ้านเดียวกัน
// ลำดับ: แกนที่ 2 ของบ้าน แล้ว E/I · ชนะขาด 3-0 ทั้งสองแกน = null (ไม่มีใครเฉียด)
function getNearMiss(mbti) {
  const axis = [HOUSE_AXIS[state.winningHouse], 'EI'].find(a => countPole(a, yokaiLetter(mbti, a)) === 2);
  if (!axis) return null;
  const won  = yokaiLetter(mbti, axis);
  const pole = axis.replace(won, '');
  const name = state.yokaiPool.find(n => YOKAI_DATA[n].mbti === mbti.replace(won, pole));
  if (!name) throw new Error(`[Ryokan] getNearMiss: no ${mbti.replace(won, pole)} in ${state.winningHouse}`);
  return { name, pole };
}

function toggleResultGender() {
  state.resultGenderShown =
    state.resultGenderShown === 'male' ? 'female' : 'male';
  renderResult();
}

// ── 8. RESET ─────────────────────────────────────────────────

function resetGame() {
  state = createInitialState();
  showView('landing');
}

// ── 9. STATE GUARD (Rule 5 — fail loud, no silent reset) ─────

function guardState(requiredStage) {
  if (requiredStage === 2 && !state.winningHouse) {
    throw new Error('[Ryokan] guardState: Stage 2 view entered without winningHouse');
  }
}

// ── 10. DEBUG (ลบออกก่อน production) ────────────────────────

function debugScores() {
  console.group('[Ryokan] Current Scores');
  console.log('House:',          state.houseScores);
  console.log('House answers:',  state.houseAnswers);
  console.log('Winning House:',  state.winningHouse);
  console.log('Stage 2:',        state.stage2Answers);
  console.log('Winning Yokai:',  state.winningYokai);
  console.log('Gender shown:',   state.resultGenderShown);  console.groupEnd();
}
