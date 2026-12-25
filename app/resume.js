/* Starverse Missions: report card data + resume codes.
   A resume code packs which stations are done, the kid's choices, and coins into ~16–21 characters.
   Nothing is sent anywhere: the code IS the save. Writing stays on the printed report card. */
(function () {
  const S5 = ["s1", "s2", "s3", "s4", "s5", "s6"];
  const RNG = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const BLD4 = ["school", "clinic", "fire", "grocery", "bakery", "tech", "library", "pavilion"];
  const MISSIONS = {
    5: [
      { q: "quest|g5reading|U1", t: "The Case of the Missing Mascot", sub: "Reading", em: "🐢", d: ["timeline", "characters", "scene", "cluelab", "motive", "close"] },
      { q: "quest|g5reading|U2", t: "Saving the Shoreline", sub: "Reading", em: "🌊", d: S5 },
      { q: "quest|g5reading|U3", t: "The Story Keepers", sub: "Reading", em: "📜", d: S5 },
      { q: "quest|g5reading|U5", t: "The Riverbend Vote", sub: "Reading", em: "🗳️", d: S5 },
      { q: "quest|g5reading|U7", t: "Curious Minds", sub: "Reading", em: "🎙️", d: S5, e: [["topic", ["migrate", "flood", "mars"]]] },
      { q: "quest|g5math|U1", t: "Ridge Runners: Build Your Racer", sub: "Math", em: "🚁", d: ["shop", "ideas", "insp", "test", "plan", "champ"],
        e: [["build.m", ["swift", "titan", "falcon", "raptor"]], ["build.b", ["volt", "bolt", "surge", "ion"]], ["build.p", ["wasp", "fin", "gnat", "blade", "hornet"]], ["build.f", ["glider", "wide", "dart", "stinger"]], ["build.c", ["eye", "lens", "micro", "pin"]]] },
      { q: "quest|g5math|U2", t: "Game Studio", sub: "Math", em: "🎮", d: ["map", "world", "rules", "levelup", "bugs", "launch"],
        e: [["genre", ["racing", "farm", "mystery", "rhythm"]], ["title", ["Turbo Rush", "Neon Drift", "Grand Circuit", "Harvest Hollow", "Sunny Acres", "Clover Creek", "The Clocktower Case", "Shadow Manor", "The Lost Key", "Beat Blast", "Neon Stage", "Encore!"]], ["coins", [160, 245, 375]], ["scoreK", ["A", "B", "C"]], ["growK", ["A", "B", "C"]]] },
      { q: "quest|g5math|U3", t: "Animal Rescue", sub: "Math", em: "🐾", d: ["open", "feeding", "mixing", "vet", "habitats", "arrival"], e: [["spec", ["dogs", "reptiles", "birds", "horses"]]], fill: { name: "Starverse Rescue" } },
      { q: "quest|g5math|U4", t: "Museum Wing", sub: "Math", em: "🏛️", d: ["floor", "shapes", "cases", "payday", "shop", "opening"], e: [["theme", ["egypt", "space", "ocean", "dinos"]]], fill: { name: "Starverse Wing" } }
    ],
    2: [
      { q: "quest|g2reading|U1", t: "The Rooftop Garden Crew", sub: "Reading", em: "🌻", st: 1, d: ["s1", "s2", "s3", "s4", "s5"] },
      { q: "quest|g2reading|U2", t: "Animal Fact Files", sub: "Reading", em: "🦁", st: 1, d: ["s1", "s2", "s3"] },
      { q: "quest|g2reading|U3", t: "The Story Corner", sub: "Reading", em: "📚", st: 1, d: ["s1", "s2", "s3", "s4", "s5", "s6", "s7"] },
      { q: "quest|g2reading|U5", t: "The Field Day Times", sub: "Reading", em: "📰", st: 1, d: ["s1", "s2", "s3", "s4"] },
      { q: "quest|g2reading|U7", t: "My All About Book", sub: "Reading", em: "📕", st: 1, d: ["s1", "s2", "s3", "s4", "s5"], e: [["state.topic", ["turtle", "volcano", "penguin"]]] },
      { q: "quest|g2math|U1", t: "Bea's Bakery", sub: "Math", em: "🍪", d: ["packing", "counter", "clock", "big"],
        e: [["cookie.dough", [0, 1, 2, 3]], ["cookie.frost", [0, 1, 2, 3, 4]], ["cookie.spr", [0, 1, 2, 3]], ["cookie.name", [0, 1, 2, 3]]] },
      { q: "quest|g2math|U4", t: "The Party Planner", sub: "Math", em: "🎉", d: ["goodie", "balloons", "cake", "banner", "time"], e: [["theme", ["space", "ocean", "dino", "rainbow", "sports"]]] },
      { q: "quest|g2math|U5", t: "The Backyard Fort", sub: "Math", em: "🏰", d: ["lumber", "floor", "vote", "opening"], e: [["fort", ["tree", "castle", "rocket", "cabin"]], ["flag", [0, 1, 2, 3, 4]]] }
    ],
    3: [
      { q: "quest|g3math|U1", t: "Game Day", sub: "Math", em: "🏟️", d: ["gate", "wall", "snack", "merch", "cash", "final"],
        e: [["sport", ["football", "soccer", "baseball", "rodeo"]], ["col", [0, 1, 2, 3]], ["masc", [0, 1, 2, 3, 4]], ["nm", [0, 1, 2]]] },
      { q: "quest|g3math|U2", t: "The Robot Workshop", sub: "Math", em: "🤖", d: ["bench", "parts", "order", "price", "track", "fair"],
        e: [["ty", ["helper", "pet", "explorer"]], ["col", [0, 1, 2, 3, 4]], ["w", [4, 6]], ["a", [2, 3]], ["nm", [0, 1, 2]], ["bc", [0, 1, 2, 3]], ["bs", [0, 1, 2, 3]], ["bd", [0, 1, 2, 3]]] },
      { q: "quest|g3math|U3", t: "Slice Shop", sub: "Math", em: "🍕", d: ["cut", "order", "sub", "same", "party", "rush"],
        e: [["top", ["pep", "saus", "chk", "veg", "mush", "pine"]], ["cut", [6, 8]], ["nm", [0, 1, 2]]] },
      { q: "quest|g3math|U4", t: "LeapLab Obstacle Course", sub: "Math", em: "🏁", d: ["mats", "rope", "zone", "shed", "trials", "race"],
        e: [["shape", [0, 1, 2, 3]], ["col", ["pink", "yellow", "red", "blue", "green", "purple"]], ["masc", ["fox", "tiger", "gecko", "eagle", "monkey", "frog"]], ["lane", [4, 6]], ["nm", [0, 1, 2]], ["panel", ["rhombus", "trap", "para"]]] }
    ],
    4: [
      { q: "quest|g4math|U1", t: "Blockhaven", sub: "Math", em: "🏘️", d: ["plan", "dim", "supply", "finish"],
        e: [["nm", [0, 1, 2]], ["order", ["small", "medium", "large"]], ["b0", BLD4], ["b1", BLD4], ["b2", BLD4], ["b3", BLD4], ["sq", [0, 1]], ["tq", [0, 1]],
            ["hn", [4, 5, 6, 7, 8]], ["ht", ["cottage", "family", "big"]], ["yd", ["sell", "keep", "none"]], ["sw", RNG(12, 45)], ["sh", RNG(4, 9)],
            ["xt", RNG(0, 6)], ["xl", RNG(0, 6)], ["xf", RNG(0, 5)], ["xb", RNG(0, 6)], ["xo", [0, 1]], ["xc", [0, 1]], ["xp", [0, 1]]] },
      { q: "quest|g4math|U2", t: "Arena Night", sub: "Math", em: "🏟️", d: ["floor", "load", "practice", "show"],
        e: [["v", ["truck", "bike", "skate"]], ["nm", [0, 1, 2]], ["st", [0, 1, 2]], ["col", RNG(0, 6)], ["sty", [0, 1, 2]],
            ["f0", RNG(0, 4)], ["f1", RNG(0, 4)], ["f2", RNG(0, 4)], ["bg", RNG(0, 6)], ["ex", RNG(0, 15)],
            ["t0", RNG(0, 5)], ["t1", RNG(0, 5)], ["t2", RNG(0, 5)], ["acts", [4, 5]], ["pr", [0, 1, 2]]] },
      { q: "quest|g4math|U3", t: "Pop-Up Shop", sub: "Math", em: "🛍️", d: ["bench", "order", "tile", "money"],
        e: [["nm", [0, 1, 2]], ["m", RNG(0, 6)], ["c", RNG(0, 6)], ["km", RNG(6, 9)], ["kg", RNG(0, 3)], ["tp", RNG(0, 3)], ["ts", [0, 1]],
            ["pk", RNG(0, 3)], ["pm", RNG(1, 25)], ["ps", RNG(0, 24)], ["pr", [4, 5, 6]], ["sp", [2, 4, 6]], ["sh", [1, 2, 3]]] },
      { q: "quest|g4math|U4", t: "Star Party", sub: "Math", em: "✨", d: ["site", "dome", "scope", "sky"],
        e: [["nm", [0, 1, 2]], ["col", RNG(0, 6)], ["L", [20, 24, 25, 30]], ["W", [12, 15, 18, 20]], ["dm", [0, 1, 2]], ["fc", [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]],
            ["tg", RNG(0, 9)], ["sn", [4, 5, 6]], ["b1", RNG(0, 49)], ["b2", RNG(0, 49)], ["b3", RNG(0, 49)], ["b4", RNG(0, 49)], ["cn", [0, 1, 2]]] }
    ]
  };
  const GRADES = [2, 3, 4, 5], VER = 1;
  const AL = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const bitsFor = n => Math.ceil(Math.log2(n + 1));
  const getP = (o, p) => p.split(".").reduce((a, k) => (a == null ? undefined : a[k]), o);
  const setP = (o, p, v) => { const ks = p.split("."); let a = o; ks.slice(0, -1).forEach(k => { a[k] = a[k] || {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
  const doneOf = (m, q) => (m.st ? (q.state && q.state.done) || q.done : q.done) || {};

  function encode(kid) {
    const ms = MISSIONS[kid.grade]; if (!ms) return null;
    const bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
    put(VER, 2); put(GRADES.indexOf(kid.grade), 2);
    ms.forEach(m => {
      const q = (kid.quest || {})[m.q] || {}, dn = doneOf(m, q);
      m.d.forEach(id => put(dn[id] ? 1 : 0, 1));
      (m.e || []).forEach(([p, opts]) => { const v = getP(q, p), i = opts.indexOf(v); put(i < 0 ? 0 : i + 1, bitsFor(opts.length)); });
    });
    put(Math.max(0, Math.min(4095, kid.coins | 0)), 12);
    let sum = 0; bits.forEach((b, i) => { if (b) sum = (sum + i * 7 + 11) % 64; }); put(sum, 6);
    while (bits.length % 5) bits.push(0);
    let out = ""; for (let i = 0; i < bits.length; i += 5) out += AL[bits.slice(i, i + 5).reduce((a, b) => a * 2 + b, 0)];
    return out.match(/.{1,4}/g).join("-");
  }

  /* Codes written before a grade gained a Mission are shorter; if the full list does not fit, try the older list. */
  function decode(code) { return decodeN(code, 0) || decodeN(code, 3) || decodeN(code, 2) || decodeN(code, 1); }
  function decodeN(code, cut) {
    const clean = String(code || "").toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1").replace(/U/g, "V");
    if (!clean || /[^0-9A-Z]/.test(clean)) return null;
    const bits = []; for (const ch of clean) { const v = AL.indexOf(ch); if (v < 0) return null; for (let i = 4; i >= 0; i--) bits.push((v >> i) & 1); }
    let p = 0; const take = n => { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + (bits[p++] || 0); return v; };
    if (take(2) !== VER) return null;
    const grade = GRADES[take(2)], all = MISSIONS[grade]; if (!all) return null;
    if (cut && ((grade !== 3 && grade !== 4) || cut >= all.length)) return null;
    const ms = cut ? all.slice(0, cut) : all;
    const quest = {};
    ms.forEach(m => {
      const dn = {}; m.d.forEach(id => { if (take(1)) dn[id] = 1; });
      const q = {};
      (m.e || []).forEach(([pth, opts]) => { const i = take(bitsFor(opts.length)); if (i > 0 && i <= opts.length) setP(q, pth, opts[i - 1]); });
      const any = Object.keys(dn).length || Object.keys(q).length;
      if (!any) return;
      q.opened = 1;
      if (m.st) { q.state = Object.assign({ stick: {}, intro: true }, q.state || {}, { done: dn }); q.done = dn; }
      else q.done = dn;
      if (m.fill) Object.keys(m.fill).forEach(k => { if (q[k] == null) q[k] = m.fill[k]; });
      quest[m.q] = q;
    });
    const coins = take(12), used = p, chk = take(6);
    let sum = 0; for (let i = 0; i < used; i++) if (bits[i]) sum = (sum + i * 7 + 11) % 64;
    if (sum !== chk) return null;
    const total = all.reduce((a, m) => a + m.d.length, 0);
    if (clean.length !== Math.ceil((used + 6) / 5)) return null;
    return { grade, quest, coins, total };
  }

  /* Read / write the Missions save, following Classroom (this tab) vs Home (this device) mode. */
  function store() { try { return localStorage.getItem("sv_mode") === "home" ? localStorage : sessionStorage; } catch (e) { return null; } }
  function load() { try { return JSON.parse(store().getItem("starverse_v1")) || {}; } catch (e) { return {}; } }
  function kidFor(data, grade) { return (data.kids || []).find(k => k.id === "g" + grade); }
  function restore(r) {
    const data = load(), kids = data.kids || [], id = "g" + r.grade;
    const base = { id, name: "Grade " + r.grade + " Explorer", grade: r.grade, avatar: r.grade === 5 ? "🐉" : r.grade === 4 ? "🐺" : r.grade === 3 ? "🦉" : "🦊", pathways: r.grade === 3 || r.grade === 4 ? ["g" + r.grade + "math"] : ["g" + r.grade + "reading", "g" + r.grade + "math"], streak: 0, badges: [], progress: {}, studio: [] };
    const k = Object.assign(base, kids.find(x => x.id === id) || {}, { quest: r.quest, coins: r.coins, used: true });
    const out = { kids: kids.filter(x => x.id !== id).concat([k]), queue: data.queue || [], at: Date.now() };
    try { store().setItem("starverse_v1", JSON.stringify(out)); return true; } catch (e) { return false; }
  }

  window.SV_RESUME = { MISSIONS, encode, decode, load, kidFor, restore, doneOf };
})();
