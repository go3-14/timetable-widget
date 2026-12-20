const M = Modifier, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: ColorProvider("#E0C8FE", "#2E1C41"), ink: ColorProvider("#261736", "#F5EEFF"), soft: ColorProvider("#523E68", "#C2B7D0"), muted: ColorProvider("#57426E", "#B0A3BF"), box: ColorProvider("#D5B2FF", "#3F2956"), line: ColorProvider("#907CA8", "#7A6C89"), accent: ColorProvider("#5D258B", "#D7B6FF"), onAccent: ColorProvider("#FFFFFF", "#2E1C41"), track: ColorProvider("#B9A3D4", "#5C4C6D") };
const EVERY = 30, LATE = (EVERY - 1) * 60000;

// Timetable, Semester 6 Batch 1, elective IOE326. Periods P1..P8 start (minutes of day), each 55 min.
const PS = [510, 570, 630, 690, 750, 870, 930, 990];
const CO = {   // code: [name, faculty, bar color]
  CBE321: ["ML & Cyber Security", "Manjith", ColorProvider("#2459B8", "#8DB4FF")],
  CBE322: ["Digital Forensics", "Abin", ColorProvider("#1B7A4B", "#7FD9A8")],
  CBE323: ["Cryptography", "Renu", ColorProvider("#B02A5B", "#FF9BBB")],
  CBS321: ["Cloud Security", "Silambarasan", ColorProvider("#9A5F00", "#F2C45C")],
  IOE326: ["Agentic AI Security", "Kanchan", ColorProvider("#0B7285", "#7FDCEB")],
  ISC322: ["Criminal Psychology", "Angel", ColorProvider("#B8461E", "#FFA98A")],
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

// Today's classes and meetings, as minutes of the day in the phone's zone.
const plan = ctx => {
  const zone = ctx.timeZone, today = dayOf(ctx.now, zone), nowM = clock(ctx.now, zone), cls = classes(partsOf(today).weekday);
  const meets = ctx.state.events.filter(e => dayOf(e.s, zone) === today).map(e => ({ k: "meet", id: e.id, title: e.t, col: K.accent, m0: clock(e.s, zone), m1: dayOf(e.e, zone) > today ? 1440 : clock(e.e, zone), kind: "Meeting", url: e.u }));
  const items = [...cls, ...meets].sort((a, b) => a.m0 - b.m0);
  items.forEach(a => { a.clash = items.some(b => b.k !== a.k && a.m0 < b.m1 && b.m0 < a.m1); });
  const up = items.filter(i => i.m1 > nowM), nxt = up.find(i => i.m0 <= nowM) ?? up[0], lastEnd = cls.length ? Math.max(...cls.map(c => c.m1)) : 0;
  const rows = []; let end = null;
  for (const i of up) { if (i === nxt) { end = i.m1; continue; } if (end !== null && i.m0 - end >= 30) rows.push({ k: "gap", id: "g" + Math.round(end), m0: end, m1: i.m0 }); rows.push(i); end = Math.max(end ?? 0, i.m1); }
  return { today, nowM, cls, items, up, nxt, rows, lastEnd, todo: !cls.length || nowM >= lastEnd };
};

widget = {
  initialState: { events: [], at: 0, todo: [], next: 1 }, refreshMinutes: EVERY,
  leftOut: { small: ["refresh", "add"] },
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
    const ms = [...new Set(P.items.flatMap(i => [i.m0, i.m1]).concat(P.lastEnd))].filter(m => m > P.nowM && m < 1440).sort((a, b) => a - b).slice(0, 40);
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
    const W = ctx.width, H = ctx.height, E = edge(ctx), s = ctx.state, P = plan(ctx), small = ctx.size === "small", lw = W - 2 * E;
    const side = W >= 330 && H >= 160 && H < 280, flat = ctx.size === "wide" && !side && H < 230, big = W >= 250 && H >= 280, failed = !!ctx.loadError && ctx.now - s.at > LATE;
    const tm = m => formatOf(ctx.locale, { timeZone: "UTC", hour: "numeric", minute: "2-digit", hourCycle: ctx.units.hours === 24 ? "h23" : "h12" }).format(new Date(Math.floor(m) * 60000));
    const refresh = small || (P.todo && lw < 150) ? null : disc("arrowClockwise", "Refresh", action("refresh"), K.track, K.ink, M.requiredSize(32), 32);
    const adder = size => disc("add", "Add task", action("add"), K.accent, K.onAccent, M.requiredSize(size), size);
    const root = body => Surface({ color: K.ground, contentColor: K.ink }, body);
    if (P.todo) {
      const mine = s.todo.filter(i => !i.done || i.day === P.today).sort((a, b) => a.done - b.done), left = mine.filter(i => !i.done).length;
      const meet = P.up.find(i => i.k === "meet"), first = mine[0] && !mine[0].done ? mine[0].t : "Nothing planned";
      const note = flat ? first : null, nextMeet = !flat && !small && meet;
      const k = fits(H - 2 * E - 12 - (nextMeet ? 100 : note ? 80 : 40), 40, ctx);
      const top = Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8), verticalAlignment: middle }, say("To do" + (W >= 250 && mine.length ? " · " + left + " left" : ""), small ? 15 : 17, SemiBold, K.ink, M.weight(1)), refresh, adder(40));
      const head = Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) }, top, note ? say(note, 15, Normal, K.soft, M, { maxLines: 2 }) : null, nextMeet ? say("Next · " + tm(meet.m0), 13, Normal, K.muted, M, { maxLines: 2 }) : null, nextMeet ? say(meet.title, 13, Normal, K.soft, M, { maxLines: 2 }) : null);
      if (flat) return root(Box(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { contentAlignment: Alignment.CenterStart }, head));
      const trow = (i, t) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(t.done, action("toggle", { id: t.id }), { role: Role.Checkbox }), { horizontalArrangement: Arrangement.spacedBy(12), verticalAlignment: middle },
        tick(t.done, K.line, K.accent, K.onAccent, (t.done ? "Done, " : "Not done, ") + t.t), say(t.t, 15, t.done ? Normal : SemiBold, t.done ? K.muted : K.ink, M.weight(1), { maxLines: 2 }));
      const body = mine.length ? LazyColumn(M.fillMaxWidth().weight(1), itemsIndexed(mine, { key: (i, t) => String(t.id) }, trow))
        : well(K, M.fillMaxWidth().weight(1), { verticalArrangement: Arrangement.spacedBy(4, middle), horizontalAlignment: Alignment.CenterHorizontally }, say("Nothing planned", 17, SemiBold, K.ink, M, { maxLines: 2 }), small ? null : say("Add a task", 15, Normal, K.soft, M, { maxLines: 2 }));
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(12) }, head, body));
    }
    const n = P.nxt, live = n.m0 <= P.nowM, target = ctx.now + ((live ? n.m1 : n.m0) - P.nowM) * 60000, ends = lw >= 200;
    const pos = m => { for (let i = 0; i < 8; i++) { if (m < PS[i]) return i; if (m < PS[i] + 55) return i + (m - PS[i]) / 55; } return 8; };
    // The day lane: the 8 periods as tiles (class or free), the clock at its true place.
    const lane = (w, showEnds) => Column(M.width(w), { verticalArrangement: Arrangement.spacedBy(4) },
      Box(M.fillMaxWidth().height(28).semantics({ contentDescription: "Day lane, " + Math.round(pos(P.nowM) / 8 * 100) + " percent of periods passed" }), { contentAlignment: Alignment.CenterStart },
        Row(M.fillMaxWidth().height(12), { horizontalArrangement: Arrangement.spacedBy(3) }, PS.map(st => Box(M.weight(1).height(12).alpha(st + 55 <= P.nowM ? 0.4 : 1).background(P.cls.some(x => x.m0 <= st && st < x.m1) ? K.accent : K.track, CircleShape)))),
        Box(M.absoluteOffset(Math.max(0, Math.min(w - 5, pos(P.nowM) / 8 * w - 2.5)), 0).size(5, 28).background(K.ink, CircleShape))),
      showEnds ? Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.SpaceBetween }, say(tm(PS[0]), 13, Normal, K.muted), say(tm(PS[7] + 55), 13, Normal, K.muted)) : null);
    const heroW = lw >= 135 ? lw - 40 : lw, rowTop = small ? lw >= 200 : heroW >= 210, rail = !small && lw >= 135, one = heroW >= 290 && !n.clash && !side;
    const lines = [tm(n.m0) + " · " + (n.clash ? "Clash · " : "") + n.kind, [n.room, n.fac].filter(Boolean).join(" · ") || null].filter(Boolean);
    const hero = (m, cs, details, wide) => { const lab = say(live ? "Ends in" : "Starts in", 13, Normal, K.soft), chrono = Chronometer(M, { base: target, countDown: true, color: K.ink, fontSize: cs, fontWeight: Bold });
      return Column(m, { verticalArrangement: Arrangement.spacedBy(6) }, rowTop || wide ? Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.SpaceBetween, verticalAlignment: middle }, lab, chrono) : [lab, chrono],
        say(n.title, 15, SemiBold, K.ink, M, { maxLines: flat ? 1 : 2, autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: 15 }) }),
        details ? say(details === 1 ? lines[0] : one ? lines.join(" · ") : lines.join("\n"), 13, Normal, K.soft, M, { maxLines: 4 }) : null,
        details === true && failed && !side ? say("Calendar not loaded", 13, Normal, K.muted, M, { maxLines: 2 }) : null); };
    const tomorrow = () => { for (let d = 1; d <= 3; d++) { const c = classes((partsOf(P.today).weekday + d) % 7); if (c.length) return { k: "day", id: "tmr", label: d === 1 ? "Tomorrow" : formatOf(ctx.locale, { weekday: "long", timeZone: "UTC" }).format(new Date((P.today + d) * DAY)), first: c[0], n: c.length }; } return null; };
    const rows = big && tomorrow() ? [...P.rows, tomorrow()] : P.rows, listW = side ? lw - W * 0.4 - 16 : lw, bars = W >= 150, tw = listW - (bars ? 16 : 0), ROW = 56;
    const heroH = flat ? 0 : rowTop ? (one ? 79 : 96) : 150, room = side ? H - 2 * E - 28 - 12 : H - 2 * E - heroH - (ends ? 49 : 28) - 24 - (rail ? 0 : 44);
    const k = Math.max(1, Math.floor(room / (ROW * Math.min(ctx.fontScale, 1.2))));
    const bar = c => (bars ? Box(M.size(4, 32).background(c, CircleShape)) : null), at = { horizontalArrangement: Arrangement.spacedBy(12), verticalAlignment: middle };
    const row = (r, page) => { const open = page ?? M.fillMaxWidth().fillParentMaxHeight(1 / k);
      if (r.k === "gap") return Row(open, at, bar(K.track), pair(K, "Free · " + dur(r.m1 - r.m0), tw >= 150 ? tm(r.m0) + " to " + tm(r.m1) : tm(r.m0), 13, M.weight(1), 2));
      if (r.k === "day") return Row(open, at, bar(K.track), pair(K, r.label + " · " + r.n + (r.n === 1 ? " class" : " classes"), tm(r.first.m0) + " · " + r.first.title, 13, M.weight(1), 2));
      const tail = r.clash ? "Clash" : r.kind, meta = tw >= 270 && !r.clash && r.room ? tm(r.m0) + " · " + tail + " · " + r.room + " · " + r.fac : tw >= 130 ? tm(r.m0) + " · " + tail : tm(r.m0) + (r.clash ? " · Clash" : "");
      const two = r.clash && tw < 130;
      return Row(r.url ? open.clickable(openUrl(r.url)) : open, at, bar(r.col), pair(K, tw < 110 && r.st ? r.st : r.title, meta, 13, M.weight(1), two ? 1 : 2, two ? 2 : 1)); };
    if (small) {   // small: pages in a lazy list, the next item first, then what follows
      const pageH = H - 2 * E - 28 - 8, page = M.fillMaxWidth().fillParentMaxHeight(1), pages = [{ k: "hero", id: "hero" }, ...rows];
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(8) }, lane(lw, false),
        LazyColumn(M.fillMaxWidth().weight(1), itemsIndexed(pages, { key: (i, r) => r.id }, (i, r) => r.k === "hero" ? hero(page, 20, pageH >= 115 ? 1 : 0) : row(r, page)))));
    }
    const list = room >= ROW ? (rows.length ? LazyColumn(side ? M.weight(1).fillMaxHeight() : M.fillMaxWidth().weight(1), itemsIndexed(rows, { key: (i, r) => r.id }, (i, r) => row(r)))
      : well(K, side ? M.weight(1).fillMaxHeight() : M.fillMaxWidth().weight(1), { verticalArrangement: Arrangement.spacedBy(4, middle), horizontalAlignment: Alignment.CenterHorizontally }, say("Last one today", 15, SemiBold, K.ink, M, { maxLines: 2 }))) : null;
    if (flat) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { horizontalArrangement: Arrangement.spacedBy(16), verticalAlignment: middle }, hero(M.weight(1), 20, false),
      Column(W >= 330 ? M.width(W * 0.38) : M, { verticalArrangement: Arrangement.spacedBy(8) }, W >= 330 ? lane(W * 0.38, false) : null, Row({ horizontalArrangement: Arrangement.spacedBy(8) }, W >= 330 ? refresh : null, adder(32)))));
    if (side) return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(12) }, Row(M.fillMaxWidth().weight(1), { horizontalArrangement: Arrangement.spacedBy(16) },
      Column(M.width(W * 0.4).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(8) }, hero(M, 20, true, true), Spacer(M.weight(1)), Row({ horizontalArrangement: Arrangement.spacedBy(8) }, refresh, adder(32))), list ?? Spacer(M.weight(1))), lane(lw, false)));
    const top = rail ? Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8), verticalAlignment: Alignment.Top }, hero(M.weight(1), rowTop ? 28 : 20, true), Column({ verticalArrangement: Arrangement.spacedBy(8) }, refresh, adder(32))) : hero(M.fillMaxWidth(), 20, true);
    return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(12) }, top, lane(lw, ends), rail ? null : Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8) }, Spacer(M.weight(1)), refresh, adder(32)), list));
  },
};
