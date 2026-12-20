// ─── Mood metadata ───────────────────────────────────────────────────────────
export const MOOD_META = {
  calm:      { label: 'Calm',      color: '#1D9E75', emoji: '🌿', desc: 'Relaxed & peaceful' },
  happy:     { label: 'Happy',     color: '#EF9F27', emoji: '☀️',  desc: 'Bright & joyful' },
  sad:       { label: 'Sad',       color: '#378ADD', emoji: '🌧️', desc: 'Melancholic & reflective' },
  energetic: { label: 'Energetic', color: '#D85A30', emoji: '⚡',  desc: 'High energy & pumped' },
  anxious:   { label: 'Anxious',   color: '#7F77DD', emoji: '🌀', desc: 'Restless & unsettled' },
};

// ─── Mood-shift map ──────────────────────────────────────────────────────────
// Deliberately gentle: one step toward brighter, not a jarring jump straight
// to "happy" from a low mood. sad/anxious land on "calm" first; calm can then
// step up to "happy". happy/energetic have nothing to shift toward.
export const MOOD_SHIFT_MAP = {
  sad: 'calm',
  anxious: 'calm',
  calm: 'happy',
};

export function getUpliftMood(mood) {
  return MOOD_SHIFT_MAP[mood] || null;
}

// Shared by scoreDirect/scoreIndirect: routes a match's weight to the mood it
// matched, or to that mood's negated target if the phrase was negated.
// Pulling this out keeps both loops flat enough to stay under complexity limits.
function applyNegatableScore(scores, mood, negated, posWeight, negWeight = posWeight) {
  if (!negated) {
    scores[mood] += posWeight;
    return;
  }
  const target = negatedTarget(mood);
  if (target) scores[target] += negWeight;
}

// ─── Playlist languages (single source of truth for every language picker) ───
export const LANGUAGES = [
  ['telugu', 'తెలుగు'],
  ['hindi', 'हिंदी'],
  ['english', 'English'],
];
export const LANGUAGE_NAMES = { telugu: 'Telugu', hindi: 'Hindi', english: 'English' };

// ─── Mood tracks — Telugu, Hindi & English ────────────────────────────────────────────
export const MOOD_TRACKS = {
  calm: {
    telugu: [
      { name: 'Vachinde',             artist: 'Sid Sriram',                  dur: '4:47' },
      { name: 'Manasuna Manasai',     artist: 'Sid Sriram',                  dur: '4:18' },
      { name: 'Nuvve Nuvve',          artist: 'S.P. Balasubrahmanyam',       dur: '4:32' },
      { name: 'Ee Hrudayam',          artist: 'Karthik',                     dur: '4:05' },
      { name: 'Ninne Ninne',          artist: 'Haricharan',                  dur: '3:58' },
    ],
    hindi: [
      { name: 'Tum Hi Ho',            artist: 'Arijit Singh',                dur: '4:22' },
      { name: 'Kal Ho Na Ho',         artist: 'Sonu Nigam',                  dur: '5:30' },
      { name: 'Lag Ja Gale',          artist: 'Lata Mangeshkar',             dur: '3:55' },
      { name: 'Abhi Mujh Mein Kahin', artist: 'Sonu Nigam',                  dur: '4:44' },
      { name: 'Kabhi Kabhi',          artist: 'Mukesh',                      dur: '5:12' },
    ],
    english: [
      { name: 'Weightless', artist: 'Marconi Union', dur: '8:09' },
      { name: 'Better Together', artist: 'Jack Johnson', dur: '3:27' },
      { name: 'Put Your Records On', artist: 'Corinne Bailey Rae', dur: '3:35' },
      { name: 'Holocene', artist: 'Bon Iver', dur: '5:36' },
      { name: 'Banana Pancakes', artist: 'Jack Johnson', dur: '3:12' },
    ],
  },
  happy: {
    telugu: [
      { name: 'Butta Bomma',          artist: 'Armaan Malik',                dur: '3:28' },
      { name: 'Naatu Naatu',          artist: 'Rahul Sipligunj & Kaala Bhairava', dur: '3:52' },
      { name: 'Samajavaragamana',     artist: 'Sid Sriram',                  dur: '4:02' },
      { name: 'Yem Pillo',            artist: 'Anurag Kulkarni',             dur: '3:45' },
      { name: 'Nuvvu Nenu Prema',     artist: 'S.P. Balasubrahmanyam',       dur: '4:15' },
    ],
    hindi: [
      { name: 'Badtameez Dil',        artist: 'Shalmali Kholgade & Benny Dayal', dur: '4:18' },
      { name: 'London Thumakda',      artist: 'Labh Janjua & Sonu Kakkar',   dur: '3:30' },
      { name: 'Gallan Goodiyaan',     artist: 'Various Artists',             dur: '4:35' },
      { name: 'Balam Pichkari',       artist: 'Shalmali & Vishal Dadlani',   dur: '4:22' },
      { name: 'Dil Dhadakne Do',      artist: 'Farhan Akhtar & Shefali',     dur: '3:55' },
    ],
    english: [
      { name: 'Happy', artist: 'Pharrell Williams', dur: '3:53' },
      { name: 'Can\'t Stop the Feeling!', artist: 'Justin Timberlake', dur: '3:56' },
      { name: 'Walking on Sunshine', artist: 'Katrina and the Waves', dur: '3:58' },
      { name: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', dur: '4:30' },
      { name: 'Good as Hell', artist: 'Lizzo', dur: '2:39' },
    ],
  },
  sad: {
    telugu: [
      { name: 'Ye Maya Chesave',      artist: 'Vijay Yesudas',               dur: '5:14' },
      { name: 'Poyinavalle',          artist: 'Sid Sriram',                  dur: '5:02' },
      { name: 'Nee Navve Chalu',      artist: 'Haricharan',                  dur: '4:28' },
      { name: 'Manasantha Nuvve',     artist: 'Udit Narayan',                dur: '4:50' },
      { name: 'Ee Kaalam Maripoyindhi', artist: 'Karthik',                   dur: '4:12' },
    ],
    hindi: [
      { name: 'Channa Mereya',        artist: 'Arijit Singh',                dur: '4:49' },
      { name: 'Tujhe Bhula Diya',     artist: 'Shafqat Amanat Ali',          dur: '4:38' },
      { name: 'Phir Le Aya Dil',      artist: 'Arijit Singh',                dur: '4:22' },
      { name: 'Woh Lamhe',            artist: 'Atif Aslam',                  dur: '4:10' },
      { name: 'Tera Yaar Hoon Main',  artist: 'Arijit Singh',                dur: '4:37' },
    ],
    english: [
      { name: 'Someone Like You', artist: 'Adele', dur: '4:45' },
      { name: 'Fix You', artist: 'Coldplay', dur: '4:55' },
      { name: 'Skinny Love', artist: 'Bon Iver', dur: '3:58' },
      { name: 'The Night We Met', artist: 'Lord Huron', dur: '3:28' },
      { name: 'Hurt', artist: 'Johnny Cash', dur: '3:38' },
    ],
  },
  energetic: {
    telugu: [
      { name: 'Naatu Naatu (Full)',    artist: 'Rahul Sipligunj & Kaala Bhairava', dur: '3:52' },
      { name: 'Seeti Maar',           artist: 'Rahul Nambiar',               dur: '3:45' },
      { name: 'DJ Song',              artist: 'Devi Sri Prasad',             dur: '4:10' },
      { name: 'Jai Balayya',          artist: 'Devi Sri Prasad',             dur: '3:30' },
      { name: 'Bholaa Shankaraa',     artist: 'Kailash Kher',                dur: '3:55' },
    ],
    hindi: [
      { name: 'Kar Har Maidaan Fateh', artist: 'Sukhwinder Singh',           dur: '4:22' },
      { name: 'Zinda',                artist: 'Siddharth Mahadevan',         dur: '3:48' },
      { name: 'Dhoom Machale',        artist: 'Sunidhi Chauhan',             dur: '3:55' },
      { name: 'Jai Ho',               artist: 'Sukhwinder Singh',            dur: '4:38' },
      { name: 'Tune Maari Entriyaan', artist: 'Vishal Dadlani & Shalmali',   dur: '3:40' },
    ],
    english: [
      { name: 'Eye of the Tiger', artist: 'Survivor', dur: '4:05' },
      { name: 'Don\'t Stop Me Now', artist: 'Queen', dur: '3:29' },
      { name: 'Stronger', artist: 'Kanye West', dur: '5:11' },
      { name: 'Till I Collapse', artist: 'Eminem ft. Nate Dogg', dur: '4:57' },
      { name: 'Levitating', artist: 'Dua Lipa', dur: '3:23' },
    ],
  },
  anxious: {
    telugu: [
      { name: 'Oh Pilla',             artist: 'Sid Sriram',                  dur: '4:18' },
      { name: 'Mouname Palikindi',    artist: 'Karthik',                     dur: '4:08' },
      { name: 'Priyathama',           artist: 'Haricharan',                  dur: '4:55' },
      { name: 'Nee Kosam',            artist: 'S.P. Balasubrahmanyam',       dur: '4:40' },
      { name: 'Kalyana Vaibhogame',   artist: 'S.P. Balasubrahmanyam',       dur: '4:25' },
    ],
    hindi: [
      { name: 'Ae Dil Hai Mushkil',   artist: 'Arijit Singh',                dur: '4:30' },
      { name: 'Ik Vaari Aa',          artist: 'Arijit Singh',                dur: '4:52' },
      { name: 'Dil Diyan Gallan',     artist: 'Atif Aslam',                  dur: '4:28' },
      { name: 'Teri Meri',            artist: 'Shreya Ghoshal & Rahat Fateh Ali Khan', dur: '4:45' },
      { name: 'Mann Kasturi',         artist: 'Shankar Mahadevan',           dur: '4:30' },
    ],
    english: [
      { name: 'Three Little Birds', artist: 'Bob Marley & The Wailers', dur: '3:00' },
      { name: 'Here Comes the Sun', artist: 'The Beatles', dur: '3:06' },
      { name: 'Let It Be', artist: 'The Beatles', dur: '3:50' },
      { name: 'Breathe (2 AM)', artist: 'Anna Nalick', dur: '4:22' },
      { name: 'Landslide', artist: 'Fleetwood Mac', dur: '3:19' },
    ],
  },
};

// ─── Keystroke tracker ────────────────────────────────────────────────────────
export function createKeystrokeTracker() {
  let intervals = [];
  let lastTime = null;

  return {
    onKeyDown() {
      const now = Date.now();
      // Gaps over 3s are pauses to think, not typing speed — ignoring them keeps
      // one long pause from making a fast typist look slow (and "sad").
      if (lastTime !== null && now - lastTime < 3000) intervals.push(now - lastTime);
      lastTime = now;
      if (intervals.length > 50) intervals.shift();
    },
    getScore() {
      if (intervals.length < 3) return 0.5;
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      return Math.max(0, Math.min(1, 1 - (avg - 150) / 450));
    },
    reset() { intervals = []; lastTime = null; },
  };
}

// ─── Mood detection ──────────────────────────────────────────────────────────
// Word lists are matched as WHOLE words (\b on both sides). The old version used
// `\b(stem)\w*`, which let "fun" match "funeral", "good" match "goodbye",
// "numb" match "number", "win" match "window" and "pain" match "painting".
// Stems that are meant to cover several forms are written explicitly (joy\w*).
const lex = (words) => new RegExp(String.raw`\b(?:${words.join('|')})\b`, 'gi');

const HAPPY_WORDS = [
  'happy', 'happier', 'happiest', 'happily', 'joy\\w*', 'great', 'amazing', 'wonderful',
  'love', 'loved', 'loves', 'loving', 'lovely', 'fantastic', 'awesome', 'good', 'fun', 'funny',
  'smile', 'smiled', 'smiling', 'laugh', 'laughed', 'laughing', 'glad', 'thrilled', 'delighted',
  'delightful', 'ecstatic', 'elated', 'enjoy', 'enjoyed', 'enjoying', 'excited', 'exciting',
  'proud', 'grateful', 'thankful', 'blessed', 'relieved', 'cheerful', 'celebrat\\w*', 'yay',
  // romanized Hindi / Telugu
  'khush', 'khushi', 'maza', 'mazaa', 'badhiya', 'santhosh\\w*', 'santosh\\w*', 'anand\\w*', 'bagunnanu',
];
const SAD_WORDS = [
  'sad', 'sadly', 'sadness', 'cry', 'cried', 'cries', 'crying', 'depress\\w*', 'hurt', 'hurts',
  'hurting', 'pain', 'painful', 'miss', 'missed', 'missing', 'alone', 'lonely', 'grief', 'grieving',
  'hopeless', 'tears', 'tearful', 'broken', 'heartbroken', 'heartbreak', 'loss', 'lost', 'empty',
  'numb', 'miserable', 'unhappy', 'sorrow', 'suffer\\w*', 'terrible', 'awful', 'horrible', 'worst',
  'bad', 'hate', 'hated', 'hating', 'devastated', 'disappointed', 'upset', 'exhausted', 'tired',
  'drained', 'worthless', 'failed', 'failure', 'funeral', 'died', 'death',
  // romanized Hindi / Telugu
  'udaas', 'dukhi', 'dukh', 'rona', 'akela', 'akeli', 'tanha', 'badha', 'badhaga', 'edupu',
];
const ANXIOUS_WORDS = [
  'anxious', 'anxiety', 'worry', 'worried', 'worrying', 'worries', 'stress', 'stressed', 'stressful',
  'stressing', 'nervous', 'overwhelm\\w*', 'panic\\w*', 'scared', 'afraid', 'fear', 'fearful',
  'tense', 'restless', 'uneasy', 'dread', 'dreading', 'terrified', 'terrifying', 'shaking',
  'trembling', 'uncertain', 'doubt', 'doubts', 'confused', 'insecure', 'rushed', 'rushing',
  'deadline', 'deadlines', 'angry', 'anger', 'furious', 'mad', 'rage', 'pissed', 'annoy', 'annoys', 'annoyed',
  'annoying', 'annoyance', 'irritat\\w*', 'frustrat\\w*', 'fed up', 'sick of',
  // romanized Hindi / Telugu
  'pareshan', 'ghabra\\w*', 'tension', 'chinta', 'darr\\w*', 'bhayam', 'ottidi',
];
const ENERGETIC_WORDS = [
  'energy', 'energetic', 'energized', 'energised', 'pumped', 'hype', 'hyped', 'workout', 'workouts',
  'gym', 'motivated', 'motivation', 'powerful', 'strong', 'grind', 'grinding', 'hustle', 'hustling',
  'sprint', 'adrenaline', 'unstoppable', 'charged', 'fired up', 'run', 'jog', 'jogging', 'exercise',
  'exercising', 'cardio', 'winning', 'victory', 'josh', 'jazba',
];
const CALM_WORDS = [
  'calm', 'calmer', 'calming', 'relax', 'relaxed', 'relaxing', 'peace', 'peaceful', 'serene',
  'serenity', 'quiet', 'gentle', 'content', 'contented', 'cozy', 'cosy', 'comfortable', 'soothing',
  'mellow', 'tranquil', 'restful', 'rested', 'chill', 'chilled', 'chilling',
  // romanized Hindi / Telugu
  'shaant', 'sukoon', 'aaram', 'prasanth\\w*',
];

const MOOD_PATTERNS = {
  happy: {
    direct: lex(HAPPY_WORDS),
    emoji: /[😊😄😁😃🥰😍🎉😂🤩☺]/gu,
    indirect: [
      /can'?t (stop |keep from )?(smiling|laughing|grinning)/i,
      /best day/i,
      /feel(ing)? (so |really |super )?(good|great|amazing|alive|fresh)/i,
      /made my day/i,
      /on top of (the )?world/i,
      /life is (good|great|beautiful|wonderful)/i,
      /couldn'?t be (better|happier)/i,
      /so (pumped|stoked|hyped)/i,
      /heart is (full|light|singing)/i,
      /(feel(ing)?|felt) (so much |a lot |much )?better/i,
    ],
    // Idioms that already contain a negation word but are positive — never flipped.
    immune: [/never (felt|been|was|had) (so |this )?(better|happier|more alive)/i],
  },
  sad: {
    direct: lex(SAD_WORDS),
    emoji: /[😢😭😞😔💔😿🥺]/gu,
    indirect: [
      /not\s+(?:\w+\s+){0,2}(ok|okay|fine|good|alright|well|great|happy)\b/i,
      /feel(ing)? (so |really |very |too )?(bad|down|low|heavy|drained|lost|hollow|dark|hopeless|defeated)/i,
      /don'?t (care|want|feel) (anymore|anything|to do anything)/i,
      /don'?t want to (do|see|talk|go|get up|eat)/i,
      /nothing (matter|help|work|feel)s?/i,
      /what'?s (even )?the point/i,
      /too (heavy|hard|difficult|overwhelming)/i,
      /can'?t (do|take|handle|bear|cope) (this|it|anymore)/i,
      /just (so |really )?(tired|exhausted|drained|done|over it)/i,
      /everything (is |feels? )?(wrong|bad|terrible|awful|horrible)/i,
      /nobody (cares?|understand|gets it|listens?)/i,
      /feel(ing)? (like )?giving up/i,
      /so (done|over|fed up|sick of)/i,
      /keep (crying|feeling)/i,
      /wish (i could|things were|it was)/i,
      /emotion\w* (like|moving|overwhelming|building)/i,
      /bag(o|a)ledu/i, // Telugu: "not well / not good"
    ],
    immune: [],
  },
  energetic: {
    direct: lex(ENERGETIC_WORDS),
    emoji: /[💪🔥⚡🏃]/gu,
    indirect: [
      /let'?s (go|do this|get it|rock)/i,
      /feel(ing)? (so |super |really )?(alive|awake|charged|fired up|electric)/i,
      /can'?t (sit|stand|stay) still/i,
      /ready to (take on|crush|conquer|kill it)/i,
      /full of (energy|life|power)/i,
      /on fire/i,
      /vibing (so )?(hard|good)/i,
    ],
    immune: [],
  },
  anxious: {
    direct: lex(ANXIOUS_WORDS),
    emoji: /[😰😨😟😬😧]/gu,
    indirect: [
      /don'?t know (what|how|why|where|if)/i,
      /not sure (what|how|why|where|if)/i,
      /what if/i,
      /keep (thinking|worrying|stressing|overthinking)/i,
      /can'?t (sleep|relax|calm|stop thinking|focus|breathe)/i,
      /mind (won'?t|can'?t|keeps?) (stop|quiet|rest|shut up)/i,
      /so many (things|thoughts|problems|issues)/i,
      /heart (racing|pounding|beating fast)/i,
      /too (many|much) (thoughts|things|going on|work|to do|pressure)/i,
      /overthink/i,
      /spiral/i,
      /freak(ed|ing)? out/i,
      /(getting|gets|get|got) on my nerves/i,
      /driving me (crazy|insane|nuts|mad)/i,
      /everything (at once|all at once)/i,
    ],
    immune: [],
  },
  calm: {
    direct: lex(CALM_WORDS),
    emoji: /[😌🧘☮🍃]/gu,
    indirect: [
      /at peace/i,
      /taking it easy/i,
      /feel(ing)? (so |really |very )?(light|settled|centered|grounded)/i,
    ],
    immune: [],
  },
};

// ─── Negation ────────────────────────────────────────────────────────────────
// A negation only counts if it is in the SAME clause and within the 4 words right
// before the match. The old version looked back 30 characters across clause
// boundaries, so "I was not at work but I feel happy" came out sad.
const NEGATOR = /^(?:not|never|no|none|without|hardly|barely|rarely|neither|nor|cannot|[a-z]+n't|dont|cant|wont|didnt|doesnt|isnt|wasnt|couldnt|wouldnt|shouldnt|havent|hasnt|arent)$/;
const CLAUSE_BREAK = /[.,;:!?()]|\b(?:but|however|although|though|yet|except)\b|\band\s+(?:i|we|he|she|they|it|my|everything)\b/;

// "never been so scared" is an intensifier (= very scared), not a negation.
const INTENSIFIER = /\bnever\s+(?:been|felt|was|had|seen|met|knew)\s+(?:so|this|more|as)\b/g;

function checkNegation(text, position) {
  const clause = text.slice(0, position).toLowerCase().replace(INTENSIFIER, ' ').split(CLAUSE_BREAK).pop();
  const words = clause.trim().split(/\s+/).filter(Boolean).slice(-4);
  return words.some((w) => NEGATOR.test(w));
}

// Where a mood's score goes if the phrase that triggered it was negated.
// "not happy" → sad, "not worried" → calm, "can't relax" → anxious.
function negatedTarget(mood) {
  if (mood === 'happy') return 'sad';
  if (mood === 'sad' || mood === 'anxious' || mood === 'energetic') return 'calm';
  if (mood === 'calm') return 'anxious';
  return null;
}

// ─── Telugu / Hindi in their own script (what voice input produces) ──────────
// JS \b does not work for these scripts, so word edges use Unicode lookarounds.
// `stems` also match longer forms (Telugu/Hindi add endings to words); `exact`
// words are matched on their own so they don't fire inside unrelated words
// (e.g. చింత "worry" vs చింతపండు "tamarind").
const SCRIPT_LETTER = String.raw`[\p{L}\p{M}]`;
function scriptLex(stems, exact = []) {
  const parts = [];
  if (stems.length) parts.push(`(?:${stems.join('|')})${SCRIPT_LETTER}*`);
  if (exact.length) parts.push(`(?:${exact.join('|')})`);
  return new RegExp(String.raw`(?<![\p{L}\p{M}])(?:${parts.join('|')})(?![\p{L}\p{M}])`, 'gu');
}

const SCRIPT_PATTERNS = {
  happy: scriptLex(
    ['खुश', 'ख़ुश', 'मजा', 'मज़ा', 'बढ़िया', 'बढिया', 'आनंद', 'मस्त', 'शानदार', 'प्यार',
      'సంతోష', 'ఆనంద', 'బాగున్న', 'బాగుంద', 'ఖుషీ', 'ఉల్లాస', 'హ్యాపీ', 'మంచి'],
  ),
  sad: scriptLex(
    ['उदास', 'दुखी', 'दुख', 'अकेल', 'निराश', 'तन्हा', 'थक', 'रो रह',
      'బాధ', 'దుఃఖ', 'ఏడుపు', 'ఏడుస్తు', 'ఏడ్చ', 'ఒంటరి', 'నిరాశ', 'కన్నీ', 'విచార', 'అలసట', 'అలసిపోయ', 'బాగోలే', 'బాగాలే'],
    ['गम', 'ग़म'],
  ),
  anxious: scriptLex(
    ['परेशान', 'चिंता', 'तनाव', 'घबरा', 'बेचैन', 'गुस्स', 'नाराज', 'टेंशन', 'टेन्शन', 'झुंझला', 'डरत', 'डरा',
      'భయం', 'భయంగా', 'భయపడ', 'ఆందోళన', 'టెన్షన్', 'ఒత్తిడి', 'చిరాకు', 'కోపం', 'గాబరా'],
    ['डर', 'చింత'],
  ),
  calm: scriptLex(
    ['शांत', 'सुकून', 'आराम', 'चैन',
      'ప్రశాంత', 'హాయిగా', 'నిశ్శబ్ద', 'నెమ్మది', 'విశ్రాంతి'],
  ),
  energetic: scriptLex(
    ['जोश', 'उत्साह', 'ऊर्जा', 'एनर्जी',
      'ఉత్సాహ', 'జోష్', 'శక్తి'],
  ),
};

// Hindi and Telugu put "not" AFTER the word ("खुश नहीं हूँ" = "am not happy"),
// including when typed in English letters ("khush nahi hoon").
const NEG_AFTER = new Set([
  'नहीं', 'नही', 'मत', 'లేదు', 'లేను', 'లేవు', 'లేరు', 'కాదు', 'కాను',
  'nahi', 'nahin', 'nhi', 'ledu', 'lenu', 'levu', 'kadu',
]);

function negatedAfter(text, end) {
  const rest = text.slice(end).split(/[.,;:!?()।]/)[0];
  return rest.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, 3).some((w) => NEG_AFTER.has(w));
}

// ─── Scoring helpers (kept small and flat on purpose) ────────────────────────
function scoreDirect(scores, text) {
  for (const [mood, patterns] of Object.entries(MOOD_PATTERNS)) {
    for (const match of text.matchAll(patterns.direct)) {
      const negated = checkNegation(text, match.index) || negatedAfter(text, match.index + match[0].length);
      applyNegatableScore(scores, mood, negated, 2, 1.5);
    }
  }
}

function scoreIndirect(scores, text) {
  // Positive idioms that contain a negation word ("never felt better"). Their text
  // span is remembered so the generic patterns can't re-read it and flip it.
  const shielded = [];
  for (const [mood, patterns] of Object.entries(MOOD_PATTERNS)) {
    for (const re of patterns.immune) {
      const m = re.exec(text);
      if (!m) continue;
      scores[mood] += 3;
      shielded.push([m.index, m.index + m[0].length]);
    }
  }
  for (const [mood, patterns] of Object.entries(MOOD_PATTERNS)) {
    for (const re of patterns.indirect) {
      const match = re.exec(text);
      if (!match || shielded.some(([a, b]) => match.index >= a && match.index < b)) continue;
      applyNegatableScore(scores, mood, checkNegation(text, match.index), 3);
    }
  }
}

function scoreScript(scores, text) {
  for (const [mood, re] of Object.entries(SCRIPT_PATTERNS)) {
    for (const match of text.matchAll(re)) {
      applyNegatableScore(scores, mood, negatedAfter(text, match.index + match[0].length), 2, 1.5);
    }
  }
}

function scoreEmoji(scores, text) {
  for (const [mood, patterns] of Object.entries(MOOD_PATTERNS)) {
    const count = (text.match(patterns.emoji) || []).length;
    scores[mood] += Math.min(count, 3) * 1.5;
  }
}

// Typing rhythm is only a tie-breaker now. Before, any decent typist (>~45 wpm)
// got +1.5 energetic, enough to out-vote a real sad or anxious sentence.
function scoreKeystroke(scores, keystrokeScore) {
  if (keystrokeScore > 0.75) scores.energetic += 0.5;
  else if (keystrokeScore > 0.6) scores.happy += 0.25;
  else if (keystrokeScore < 0.25) scores.sad += 0.5;
  else if (keystrokeScore < 0.4) scores.calm += 0.25;
}

function scoreStyle(scores, text) {
  const exclamations = (text.match(/!/g) || []).length;
  const ellipsis = (text.match(/\.\.\./g) || []).length;
  const questions = (text.match(/\?/g) || []).length;
  const capsWords = (text.match(/\b[A-Z]{3,}\b/g) || []).length;

  if (exclamations >= 2) scores.energetic += 0.75;
  if (exclamations >= 1 && scores.happy > 0) scores.happy += 0.5;
  if (ellipsis >= 2) scores.sad += 1;
  if (ellipsis >= 1) scores.anxious += 0.5;
  if (questions >= 2) scores.anxious += 1;
  if (capsWords >= 2) scores.energetic += 0.75;

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const avgLen = sentences.reduce((a, s) => a + s.trim().split(/\s+/).length, 0) / (sentences.length || 1);
  // Dictated text has no punctuation at all; that must not read as one endless anxious sentence.
  if (/[.!?।]/.test(text) && avgLen > 15) scores.anxious += 0.5;
}

// When two moods tie, lean toward the one that needs more care: a missed low
// mood costs more than a missed good one.
const TIE_ORDER = ['anxious', 'sad', 'energetic', 'happy', 'calm'];

function normalize(raw) {
  return raw
    .slice(-5000)                          // recent text matters most; bounds the work
    .replace(/[\u2018\u2019\u02BC`´]/g, "'") // curly apostrophes from phone keyboards
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── Per-mood valence / energy (also used when the AI picks the mood) ────────
export const MOOD_SIGNALS = {
  happy:     { valence: 0.88, energy: 0.72 },
  calm:      { valence: 0.63, energy: 0.16 },
  sad:       { valence: 0.22, energy: 0.18 },
  anxious:   { valence: 0.35, energy: 0.55 },
  energetic: { valence: 0.75, energy: 0.94 },
};

export function detectMood(rawText, keystrokeScore = 0.5) {
  if (typeof rawText !== 'string') return { mood: null };
  const text = normalize(rawText);
  if (text.split(' ').filter(Boolean).length < 3) return { mood: null };
  const typing = Number.isFinite(keystrokeScore) ? keystrokeScore : 0.5;

  const scores = { happy: 0, sad: 0, energetic: 0, anxious: 0, calm: 0 };
  scoreDirect(scores, text);
  scoreIndirect(scores, text);
  scoreEmoji(scores, text);
  scoreScript(scores, text);
  const semanticTotal = Object.values(scores).reduce((a, b) => a + b, 0);

  // No actual feeling words or phrases found: don't let typing speed or
  // punctuation invent a mood. Default to calm and say so honestly.
  if (semanticTotal === 0) {
    scores.calm = 1;
  } else {
    scoreKeystroke(scores, typing);
    scoreStyle(scores, text);
  }

  const ranked = Object.entries(scores).sort(
    (a, b) => b[1] - a[1] || TIE_ORDER.indexOf(a[0]) - TIE_ORDER.indexOf(b[0]),
  );
  const [finalMood, topScore] = ranked[0];
  const margin = topScore > 0 ? (topScore - ranked[1][1]) / topScore : 0;

  const { valence, energy: baseEnergy } = MOOD_SIGNALS[finalMood];
  const energy = Math.min(1, baseEnergy * 0.7 + typing * 0.3);

  let confidence = 0.35 + 0.05 * Math.min(topScore, 8) + 0.2 * margin;
  const lowConfidence = semanticTotal === 0 || margin < 0.15;
  if (semanticTotal === 0) confidence = Math.min(confidence, 0.4);
  confidence = Math.min(confidence, 0.95);

  return { mood: finalMood, valence, energy, confidence, lowConfidence, scores, uplift: getUpliftMood(finalMood) };
}