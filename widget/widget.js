const M = Modifier, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const C = MaterialTheme.colorScheme;   // the phone's own colors
const K = { ground: C.widgetBackground, ink: C.onSurface, soft: C.onSurfaceVariant, muted: C.onSurfaceVariant, box: C.surfaceContainerLow, line: C.outline, accent: C.primary, onAccent: C.onPrimary, track: C.outlineVariant };
const PL = { bg: C.primaryContainer, ink: C.onPrimaryContainer, sub: C.onPrimaryContainer, cls: C.primary };   // what sits on the plate
const EVERY = 30, LATE = (EVERY - 1) * 60000;

// Timetable, Semester 6 Batch 1, elective IOE326. Periods P1..P8 start (minutes of day), each 55 min. Lunch is 13:25 to 14:30 every day.
const PS = [510, 570, 630, 690, 750, 870, 930, 990], LUNCH = PS[4] + 55;
const CO = {   // code: [name, faculty, bar color]
  CBE321: ["ML & Cyber Security", "Manjith", C.secondary],
  CBE322: ["Digital Forensics", "Abin", C.tertiary],
  CBE323: ["Cryptography", "Renu", C.onSurface],
  CBS321: ["Cloud Security", "Silambarasan", C.onSurfaceVariant],
  IOE326: ["Agentic AI Security", "Kanchan", C.outline],
  ISC322: ["Criminal Psychology", "Angel", C.onTertiaryContainer],
};
const DAYS = {   // weekday: [first period, periods, code, kind]
  1: [[2, 1, "CBS321", "Lec"], [3, 1, "CBE323", "Lec"], [4, 2, "CBS321", "Lab"], [6, 1, "CBE323", "Lec"]],
  2: [[1, 1, "ISC322", "Lec"], [2, 1, "CBE323", "Lec"], [3, 1, "CBS321", "Lec"], [4, 2, "CBE323", "Lab"]],
  3: [[1, 1, "ISC322", "Lec"], [2, 1, "CBE321", "Lec"], [3, 1, "IOE326", "Lec"], [4, 1, "CBE322", "Lec"], [5, 1, "IOE326", "Lec"]],
  4: [[2, 2, "CBE322", "Lab"], [4, 1, "IOE326", "Lec"], [5, 1, "CBE321", "Lec"]],
  5: [[1, 1, "ISC322", "Lec"], [2, 2, "CBE322", "Lec"], [4, 1, "CBS321", "Lec"], [5, 1, "CBE321", "Lec"]],
};
const classes = wd => (DAYS[wd] ?? []).map(([p, n, code, kind]) => ({ k: "class", id: code + p, title: CO[code][0] + (kind === "Lab" ? " Lab" : ""), st: (code === "CBE323" ? "Crypto" : CO[code][0]) + (kind === "Lab" ? " Lab" : ""), col: CO[code][2], m0: PS[p - 1], m1: PS[p + n - 2] + 55, kind, room: "AA-127", fac: CO[code][1], url: null }));

// DATES (tested helpers from the guide)
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const clock = (ms, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hourCycle: "h23", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(ms))) p[type] = +value; return p.hour * 60 + p.minute + p.second / 60; };
const dur = m => { const r = Math.round(m); return r >= 60 ? Math.floor(r / 60) + "h" + (r % 60 ? " " + (r % 60) + "m" : "") : r + " min"; };

// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const pair = (K, title, meta, size = 15, m = M, lines = 1, mlines = 1) => Column(m, { verticalArrangement: Arrangement.spacedBy(size > 13 ? 6 : 4) }, say(title, size, SemiBold, K.ink, M, { maxLines: lines }), meta ? say(meta, size, Normal, K.soft, M, { maxLines: mlines }) : null);
const tick = (done, ring, fill, mark, says) => Box((done ? M.size(22).background(fill, CircleShape) : M.size(22).border(2, ring, CircleShape)).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: mark, bold: true }) : null);
const disc = (icon, says, onClick, fill, ink, m = M, size = 40) => FilledIconButton(m.size(size), { onClick, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const str = v => (typeof v === "string" ? v : "");
const seen = r => { if (!r.text) return r.data; try { return JSON.parse(r.text) } catch { return JSON.parse('[' + r.text.replace(/}\n{/g, '},{') + ']') } };

// Today's classes, lunch and meetings, as minutes of the day in the phone's zone.
const plan = ctx => {
  const zone = ctx.timeZone, today = dayOf(ctx.now, zone), nowM = clock(ctx.now, zone), cls = classes(partsOf(today).weekday);
  const meets = ctx.state.events.filter(e => dayOf(e.s, zone) === today).map(e => ({ k: "meet", id: e.id, title: e.t, col: C.primary, m0: clock(e.s, zone), m1: dayOf(e.e, zone) > today ? 1440 : clock(e.e, zone), kind: "Meeting", url: e.u }));
  const lunch = cls.length ? [{ k: "lunch", id: "lunch", title: "Lunch", st: "Lunch", col: C.outline, m0: LUNCH, m1: LUNCH + 65, kind: dur(65), url: null }] : [];
  const items = [...cls, ...meets, ...lunch].sort((a, b) => a.m0 - b.m0);
  items.forEach(a => { a.clash = a.k !== "lunch" && items.some(b => b.k !== "lunch" && b.k !== a.k && a.m0 < b.m1 && b.m0 < a.m1); });
  const up = items.filter(i => i.m1 > nowM), nxt = up.find(i => i.m0 <= nowM) ?? up[0], lastEnd = cls.length ? Math.max(...cls.map(c => c.m1)) : 0;
  const rows = []; let end = null;
  for (const i of up) { if (i === nxt) { end = i.m1; continue; } if (end !== null && i.m0 - end >= 30) rows.push({ k: "gap", id: "g" + Math.round(end), m0: end, m1: i.m0 }); rows.push(i); end = Math.max(end ?? 0, i.m1); }
  return { today, nowM, cls, items, up, nxt, rows, lastEnd, todo: !cls.length || nowM >= lastEnd };
};

widget = {
  initialState: { events: [], at: 0, todo: [], next: 1 }, refreshMinutes: EVERY,
  leftOut: { small: ["refresh", "add"], tall: ["refresh"] },
  async load(ctx) {
    const day = dayOf(ctx.now, ctx.timeZone), f = x => x.year + "-" + String(x.month).padStart(2, "0") + "-" + String(x.n).padStart(2, "0") + "T00:00:00";
    const d = seen(await connector.call("list_events", { startTime: f(partsOf(day)), endTime: f(partsOf(day + 1)), orderBy: "startTime", pageSize: 25 }));
    if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("list_events gave another shape");
    const list = d.events ?? d.items ?? [];
    if (!Array.isArray(list)) throw new Error("list_events gave another shape");
    ctx.state.events = list.filter(e => e && e.id && e.start?.dateTime && e.end?.dateTime && e.status !== "cancelled" && (!e.eventType || /^(default|fromGmail)$/i.test(e.eventType)) && e.attendees?.find(a => a.self)?.responseStatus !== "declined")
      .map(e => ({ id: String(e.id), t: str(e.summary) || "Busy", s: Date.parse(e.start.dateTime), e: Date.parse(e.end.dateTime), u: str(e.htmlLink).startsWith("https://www.google.com/") ? e.htmlLink : null }))
      .filter(e => !isNaN(e.s) && !isNaN(e.e)).slice(0, 12);
    ctx.state.at = ctx.now;
  },
  timeline(ctx) {
    const P = plan(ctx), at = m => ctx.now + (m - P.nowM) * 60000 + 1000;
    const ms = [...new Set(P.items.flatMap(i => [i.m0, i.m1]).concat(P.lastEnd))].filter(m => m > P.nowM && m < 1440).sort((a, b) => a - b).slice(0, 14);
    return [...ms.map(m => ({ at: at(m), state: {} })), { at: at(1440) + 4000, state: {} }];
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    add(ctx, a) {
      const t = str(a?.text).trim(), day = dayOf(ctx.now, ctx.timeZone);
      if (!t) throw new Error("empty"); if (ctx.state.todo.length >= 40) throw new Error("full");
      ctx.state.todo = [{ id: ctx.state.next++, t, day, done: false }, ...ctx.state.todo.filter(i => !i.done || i.day === day)];
    },
    toggle(ctx, a) { const it = ctx.state.todo.find(i => i.id === a.id); if (!it) return; it.done = typeof a.value === "boolean" ? a.value : !it.done; if (it.done) it.day = dayOf(ctx.now, ctx.timeZone); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), s = ctx.state, P = plan(ctx), small = ctx.size === "small", lw = W - 2 * E, failed = !!ctx.loadError && ctx.now - s.at > LATE;
    const tm = m => formatOf(ctx.locale, { timeZone: "UTC", hour: "numeric", minute: "2-digit", hourCycle: ctx.units.hours === 24 ? "h23" : "h12" }).format(new Date(Math.floor(m) * 60000));
    const root = body => Surface({ color: K.ground, contentColor: K.ink }, body);
    const refresh = on => disc("arrowClockwise", "Refresh", action("refresh"), on ? C.surface : C.inversePrimary, on ? C.onSurface : C.onPrimaryContainer, M.requiredSize(32), 32);
    const adder = (size, on) => disc("add", "Add task", action("add"), K.accent, K.onAccent, M.requiredSize(size), size);
    if (P.todo) {   // after the last class: today's to-do
      const mine = s.todo.filter(i => !i.done || i.day === P.today).sort((a, b) => a.done - b.done), left = mine.filter(i => !i.done).length, flat = ctx.size === "wide" && !(W >= 330 && H >= 160 && H < 280) && H < 230;
      const meet = P.up.find(i => i.k === "meet"), first = mine[0] && !mine[0].done ? mine[0].t : "Nothing planned";
      const note = flat ? first : null, nextMeet = !flat && !small && meet, showRefresh = !small && lw >= 150;
      const k = fits(H - 2 * E - 12 - (nextMeet ? 100 : note ? 80 : 40), 40, ctx);
      const top = Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8), verticalAlignment: middle }, say("To do" + (W >= 250 && mine.length ? " · " + left + " left" : ""), small ? 15 : 17, SemiBold, K.ink, M.weight(1)), showRefresh ? refresh(false) : null, adder(40, false));
      const head = Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) }, top, note ? say(note, 15, Normal, K.soft, M, { maxLines: 2 }) : null, nextMeet ? say("Next · " + tm(meet.m0), 13, Normal, K.muted, M, { maxLines: 2 }) : null, nextMeet ? say(meet.title, 13, Normal, K.soft, M, { maxLines: 2 }) : null);
      if (flat) return root(Box(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { contentAlignment: Alignment.CenterStart }, head));
      const trow = (i, t) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(t.done, action("toggle", { id: t.id }), { role: Role.Checkbox }), { horizontalArrangement: Arrangement.spacedBy(12), verticalAlignment: middle },
        tick(t.done, K.line, K.accent, K.onAccent, (t.done ? "Done, " : "Not done, ") + t.t), say(t.t, 15, t.done ? Normal : SemiBold, t.done ? K.muted : K.ink, M.weight(1), { maxLines: 2 }));
      const body = mine.length ? LazyColumn(M.fillMaxWidth().weight(1), itemsIndexed(mine, { key: (i, t) => String(t.id) }, trow))
        : well(K, M.fillMaxWidth().weight(1), { verticalArrangement: Arrangement.spacedBy(4, middle), horizontalAlignment: Alignment.CenterHorizontally }, say("Nothing planned", 17, SemiBold, K.ink, M, { maxLines: 2 }), small ? null : say("Add a task", 15, Normal, K.soft, M, { maxLines: 2 }));
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(12) }, head, body));
    }
    // The next item in a plate, with the day lane of period bubbles in it.
    const n = P.nxt, live = n.m0 <= P.nowM, target = ctx.now + ((live ? n.m1 : n.m0) - P.nowM) * 60000, rel = m => (m >= 60 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : m + "m"), left = Math.max(1, Math.ceil((live ? n.m1 : n.m0) - P.nowM)), label = live ? "Ends in " + rel(left) : "Next · " + rel(left);
    const linesFor = aw => [aw >= 100 ? tm(n.m0) + " · " + (n.clash ? "Clash · " : "") + n.kind : tm(n.m0) + (n.clash ? " · Clash" : ""), aw >= 140 ? [n.room, n.fac].filter(Boolean).join(" · ") || null : aw >= 100 ? n.room ?? null : null].filter(Boolean);
    const side = W >= 330 && H >= 190 && H < 280, flat = ctx.size === "wide" && !side && H < 230, big = W >= 250 && H >= 280, bars = W >= 150, ROW = 50;
    const pos = m => { for (let i = 0; i < 8; i++) { if (m < PS[i]) return i; if (m < PS[i] + 55) return i + (m - PS[i]) / 55; } return 8; };
    const csOf = aw => [34, 28, 20, 17].find(x => 5.8 * x <= aw * 0.95) ?? 17;
    const bub = st => (P.cls.some(x => x.m0 <= st && st < x.m1) ? (st + 55 <= P.nowM ? 0.5 : 1) : (st + 55 <= P.nowM ? 0.12 : 0.28));
    const lane = w => Box(M.width(w).height(20).semantics({ contentDescription: "Day lane, " + Math.round(pos(P.nowM) / 8 * 100) + " percent of periods passed" }), { contentAlignment: Alignment.CenterStart },
      Row(M.fillMaxWidth().height(10), { horizontalArrangement: Arrangement.spacedBy(4) }, PS.map(st => Box(M.weight(1).height(10).alpha(bub(st)).background(P.cls.some(x => x.m0 <= st && st < x.m1) ? PL.cls : PL.ink, CircleShape)))),
      Box(M.absoluteOffset(Math.max(0, Math.min(w - 16, pos(P.nowM) / 8 * w - 8)), 0).size(16).background(C.surface, CircleShape).border(3, C.primary, CircleShape)));
    const plateMod = m => { const b = m.clip(WidgetCornerShape).background(PL.bg); return n.url ? b.clickable(openUrl(n.url)) : b; };
    const chrono = cs => say(tm(live ? n.m1 : n.m0), cs, Bold, PL.ink, M, { maxLines: 1 });
    const plate = (m, aw, o) => { const btn = o.buttons ? Row({ horizontalArrangement: Arrangement.spacedBy(8) }, o.buttons) : null, top = aw >= 110;
      return Column(plateMod(m).padding({ horizontal: 14, vertical: o.pv ?? 12 }), { verticalArrangement: Arrangement.spacedBy(6) },
        Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, say(top ? label : label.split(" ")[0], 13, SemiBold, PL.sub, M.weight(1), { maxLines: 2 }), top ? btn : null),
        chrono(csOf(aw)), say(aw >= 100 ? n.title : n.st ?? n.title, 15, SemiBold, PL.ink, M, { maxLines: o.tl, autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: 15 }) }),
        o.details ? say(o.details, 13, Normal, PL.sub, M, { maxLines: o.dl ?? 2 }) : null, o.fill ? Spacer(M.weight(1)) : null, lane(aw),
        !top && btn ? Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.End }, btn) : null); };
    const tomorrow = () => { for (let d = 1; d <= 3; d++) { const c = classes((partsOf(P.today).weekday + d) % 7); if (c.length) return { k: "day", id: "tmr", label: d === 1 ? "Tomorrow" : formatOf(ctx.locale, { weekday: "long", timeZone: "UTC" }).format(new Date((P.today + d) * DAY)), first: c[0], n: c.length }; } return null; };
    const row = (r, m, w0) => { const tw = w0 - (bars ? 16 : 0), bar = c => (bars ? Box(M.size(4, 28).background(c, CircleShape)) : null), at = { horizontalArrangement: Arrangement.spacedBy(12), verticalAlignment: middle };
      if (r.k === "gap") return Row(m, at, bar(K.track), pair(K, "Free · " + dur(r.m1 - r.m0), tw >= 150 ? tm(r.m0) + " to " + tm(r.m1) : tm(r.m0), 13, M.weight(1), 2));
      if (r.k === "day") return Row(m, at, bar(K.track), pair(K, r.label + " · " + r.n + (r.n === 1 ? " class" : " classes"), tm(r.first.m0) + " · " + r.first.title, 13, M.weight(1), 2));
      const tail = r.clash ? "Clash" : r.kind, meta = tw >= 270 && !r.clash && r.room ? tm(r.m0) + " · " + tail + " · " + r.room + " · " + r.fac : tw >= 130 ? tm(r.m0) + " · " + tail : tm(r.m0) + (r.clash ? " · Clash" : ""), two = r.clash && tw < 130;
      return Row(r.url ? m.clickable(openUrl(r.url)) : m, at, bar(r.col), pair(K, tw < 110 && r.st ? r.st : r.title, meta, 13, M.weight(1), two ? 1 : 2, two ? 2 : 1)); };
    const listOf = (rows, m, k, w0) => rows.length ? LazyColumn(m, itemsIndexed(rows, { key: (i, r) => r.id }, (i, r) => row(r, M.fillMaxWidth().fillParentMaxHeight(1 / k), w0)))
      : well(K, m, { verticalArrangement: Arrangement.spacedBy(4, middle), horizontalAlignment: Alignment.CenterHorizontally }, say("Last one today", 15, SemiBold, K.ink, M, { maxLines: 2 }));
    if (small) {   // pages: the plate first, then what follows
      const aw = W - 20 - 28, pg = M.fillMaxWidth().fillParentMaxHeight(1), pages = [{ k: "hero", id: "hero" }, ...P.rows];
      return root(Box(M.fillMaxSize().padding(10), LazyColumn(M.fillMaxSize(), itemsIndexed(pages, { key: (i, r) => r.id },
        (i, r) => r.k === "hero" ? plate(pg, aw, { tl: 2, dl: 1, pv: 10, details: H >= 200 && n.clash ? "Clash" : null, fill: true }) : row(r, pg.padding({ horizontal: 10 }), W - 40)))));
    }
    if (flat) {
      const aw = W - 20 - 40 - 10 - 28, short = H < 130, lab = short || aw < 140 ? label.split(" ")[0] : label;
      return root(Row(M.fillMaxSize().padding(10), { horizontalArrangement: Arrangement.spacedBy(10), verticalAlignment: middle },
        Column(plateMod(M.weight(1).fillMaxHeight()).padding({ horizontal: 14, vertical: 8 }), { verticalArrangement: Arrangement.spacedBy(4, middle) },
          short ? Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, say(lab, 13, SemiBold, PL.sub, M.weight(1)), chrono(20)) : [say(label, 13, SemiBold, PL.sub), chrono(csOf(aw))],
          say(n.title, 15, SemiBold, PL.ink, M, { maxLines: 2, autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: 15 }) }), H >= 150 ? [Spacer(M.weight(1)), lane(aw)] : null),
        Column({ verticalArrangement: Arrangement.spacedBy(8), horizontalAlignment: Alignment.CenterHorizontally }, H >= 140 ? refresh(false) : null, adder(40, false))));
    }
    if (side) {
      const pw = Math.round(W * 0.42), rw = W - 36 - pw, room = H - 24 - 8 - 32, k = Math.max(1, Math.floor(room / (ROW * Math.min(ctx.fontScale, 1.2))));
      return root(Row(M.fillMaxSize().padding(12), { horizontalArrangement: Arrangement.spacedBy(12) },
        plate(M.width(pw).fillMaxHeight(), pw - 28, { tl: 2, dl: 2, details: H >= 200 ? linesFor(pw - 28)[0] : null, fill: true }),
        Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(8) },
          Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, say("Later", 15, SemiBold, K.ink, M.weight(1)), refresh(false), adder(32, false)),
          room >= ROW || !P.rows.length ? listOf(P.rows, M.fillMaxWidth().weight(1), k, rw) : Spacer(M.weight(1)))));
    }
    const aw = W - 24 - 28, top = aw >= 110, cs = csOf(aw), plateH = 24 + (top ? 32 : 16) + 6 + cs * 1.2 + 6 + (aw >= 260 ? 18 : 36) + 6 + (aw >= 260 ? 17 : 34) + 6 + 20 + (top ? 0 : 38);
    const rows = big && tomorrow() ? [...P.rows, tomorrow()] : P.rows, room = H - 24 - 12 - plateH, k = Math.max(1, Math.floor(room / (ROW * Math.min(ctx.fontScale, 1.2))));
    const details = linesFor(aw).join(aw >= 260 ? " · " : "\n") + (failed && aw >= 140 ? "\nCalendar not loaded" : "");
    return root(Column(M.fillMaxSize().padding(12), { verticalArrangement: Arrangement.spacedBy(12) },
      plate(room >= ROW ? M.fillMaxWidth() : M.fillMaxWidth().weight(1), aw, { fill: room < ROW, tl: aw >= 260 ? 1 : 2, dl: aw < 100 ? 2 : 3, pv: aw < 100 ? 10 : 12, details, buttons: [aw >= 140 ? refresh(true) : null, adder(32, true)] }),
      room >= ROW ? listOf(rows, M.fillMaxWidth().weight(1), k, W - 24) : null));
  },
};
