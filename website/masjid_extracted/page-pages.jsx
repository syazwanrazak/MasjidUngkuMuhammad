// Prayer Times page (desktop + mobile) and Events page (desktop + mobile)

function PrayerTimesPage({ onNav }) {
  const { PRAYERS, WEEK_TIMES } = window.MASJID_DATA;
  const [now] = React.useState(15 * 60 + 12);
  const { current, next, untilNext } = useCurrentPrayer(now);
  const [view, setView] = React.useState("daily"); // daily | weekly

  const headers = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

  return (
    <div className="app-shell" style={{ width: "100%", height: "100%", overflow: "auto", background: "var(--c-cream-2)" }}>
      <div style={{ position: "relative", background: "var(--c-teal-dk)", color: "var(--c-cream)", overflow: "hidden", paddingBottom: 56 }}>
        <TopNav active="prayer" onNav={onNav} />
        <div style={{ position: "absolute", top: -100, right: -150, opacity: 0.4 }}>
          <HeroGeo size={520} color="rgba(184,148,85,0.4)" />
        </div>
        <div style={{ position: "absolute", bottom: -200, left: -150, opacity: 0.25 }}>
          <HeroGeo size={460} color="rgba(245,239,227,0.2)" />
        </div>
        <div style={{ position: "relative", padding: "140px 88px 0", maxWidth: 1400 }}>
          <div className="eyebrow fade-up" style={{ color: "var(--c-brass-lt)" }}>Waktu Solat · Prayer Times</div>
          <h1 className="fade-up" style={{ fontSize: 96, lineHeight: 0.95, marginTop: 18, animationDelay: "0.15s" }}>
            Five doorways,<br/>
            <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>opening softly.</span>
          </h1>
          <div className="fade-up" style={{ display: "flex", alignItems: "center", gap: 32, marginTop: 56, animationDelay: "0.3s" }}>
            <div>
              <div className="eyebrow" style={{ opacity: 0.6 }}>Location</div>
              <div style={{ fontSize: 17, marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 14s5-4 5-9a5 5 0 0 0-10 0c0 5 5 9 5 9z"/><circle cx="8" cy="5.5" r="1.6"/></svg>
                Kuala Lumpur, MY · GMT+8
              </div>
            </div>
            <div style={{ width: 1, height: 36, background: "rgba(245,239,227,0.2)" }} />
            <div>
              <div className="eyebrow" style={{ opacity: 0.6 }}>Method</div>
              <div style={{ fontSize: 17, marginTop: 6 }}>JAKIM · Hanafi for Asr</div>
            </div>
            <div style={{ width: 1, height: 36, background: "rgba(245,239,227,0.2)" }} />
            <button style={{ background: "rgba(245,239,227,0.1)", border: "1px solid rgba(245,239,227,0.25)", color: "var(--c-cream)", padding: "10px 18px", borderRadius: 999, fontSize: 13 }}>
              Adjust ▾
            </button>
          </div>
        </div>
      </div>

      {/* Big "now" panel */}
      <div style={{ padding: "0 88px", marginTop: -80, position: "relative", zIndex: 2 }}>
        <div style={{ background: "var(--c-cream)", border: "1px solid var(--c-line)", padding: 44, display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 56, alignItems: "center", boxShadow: "0 18px 60px rgba(31,58,61,0.1)" }}>
          <div>
            <div className="eyebrow">Right now</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 14 }}>
              <h2 style={{ fontSize: 88 }}>{current.name}</h2>
              <div className="arabic" style={{ fontSize: 44, color: "var(--c-olive)" }}>{current.arabic}</div>
            </div>
            <div style={{ marginTop: 12, fontSize: 16, color: "var(--c-muted)" }}>
              {current.malay} · started at <span style={{ color: "var(--c-ink)", fontVariantNumeric: "tabular-nums" }}>{current.time} {current.period}</span>
            </div>
            <div style={{ marginTop: 26, height: 4, background: "var(--c-sand)", borderRadius: 999, overflow: "hidden" }}>
              <div style={{ width: `${100 - (untilNext / 200) * 100}%`, height: "100%", background: "linear-gradient(90deg, var(--c-olive), var(--c-brass))", animation: "shimmer 3s infinite", backgroundSize: "200% 100%" }} />
            </div>
          </div>
          <div style={{ borderLeft: "1px solid var(--c-line)", paddingLeft: 56 }}>
            <div className="eyebrow">Up next</div>
            <div style={{ fontFamily: "var(--f-display)", fontSize: 56, marginTop: 8 }}>{next.name}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 8 }}>
              <div style={{ fontSize: 32, fontFamily: "var(--f-display)", color: "var(--c-teal)", fontVariantNumeric: "tabular-nums" }}>{next.time} {next.period}</div>
              <div style={{ fontSize: 14, color: "var(--c-muted)" }}>· in {Math.floor(untilNext/60)}h {untilNext%60}m</div>
            </div>
            <button className="btn btn-primary" style={{ marginTop: 24, padding: "12px 22px" }}>
              Set adhan reminder
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* View toggle */}
      <div style={{ padding: "60px 88px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{ fontSize: 36 }}>Schedule</h3>
        <div style={{ display: "flex", background: "var(--c-cream)", padding: 4, border: "1px solid var(--c-line)" }}>
          {["daily", "weekly"].map((v) => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: "10px 20px", border: "none",
              background: view === v ? "var(--c-teal)" : "transparent",
              color: view === v ? "var(--c-cream)" : "var(--c-ink)",
              fontSize: 13, fontWeight: 500, textTransform: "capitalize", transition: "all 0.2s",
            }}>{v}</button>
          ))}
        </div>
      </div>

      {/* Daily view */}
      {view === "daily" && (
        <div style={{ padding: "32px 88px 88px" }}>
          <div style={{ background: "var(--c-cream)", border: "1px solid var(--c-line)" }}>
            {PRAYERS.map((p, i) => {
              const isCurrent = p.id === current.id;
              const isPassed = p.minutes < now;
              return (
                <div key={p.id} style={{
                  display: "grid", gridTemplateColumns: "60px 1fr 200px 200px 1fr 120px",
                  alignItems: "center", padding: "26px 32px", gap: 24,
                  borderBottom: i < PRAYERS.length - 1 ? "1px solid var(--c-line)" : "none",
                  background: isCurrent ? "var(--c-teal)" : "transparent",
                  color: isCurrent ? "var(--c-cream)" : "var(--c-ink)",
                  opacity: isPassed && !isCurrent ? 0.5 : 1,
                  position: "relative",
                }}>
                  {isCurrent && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: "var(--c-brass)", animation: "pulse-glow 3s infinite" }} />}
                  <div className="arabic" style={{ fontSize: 34, opacity: 0.8 }}>{p.arabic}</div>
                  <div>
                    <div style={{ fontFamily: "var(--f-display)", fontSize: 32, fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{p.malay}{p.passive ? " · informational" : ""}</div>
                  </div>
                  <div style={{ fontFamily: "var(--f-display)", fontSize: 36, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                    {p.time}<span style={{ fontSize: 14, opacity: 0.6, marginLeft: 4 }}>{p.period}</span>
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.7 }}>
                    {isCurrent ? "Iqamah in 8 minutes" : isPassed ? "Completed" : "Awaiting"}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.6 }}>
                    {p.id === "fajr" && "First light · open the day"}
                    {p.id === "sunrise" && "Sun crests · no salah"}
                    {p.id === "dhuhr" && "Sun's height · the long pause"}
                    {p.id === "asr" && "Afternoon · between work and rest"}
                    {p.id === "maghrib" && "Sunset · break the fast"}
                    {p.id === "isha" && "Night settles · the last bow"}
                  </div>
                  <button style={{
                    background: isCurrent ? "var(--c-cream)" : "transparent",
                    color: isCurrent ? "var(--c-teal)" : "var(--c-ink)",
                    border: `1px solid ${isCurrent ? "var(--c-cream)" : "var(--c-line-2)"}`,
                    padding: "8px 14px", fontSize: 12, fontWeight: 500, borderRadius: 999,
                  }}>
                    {isCurrent ? "Going" : "Remind me"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly view */}
      {view === "weekly" && (
        <div style={{ padding: "32px 88px 88px" }}>
          <div style={{ background: "var(--c-cream)", border: "1px solid var(--c-line)", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "100px repeat(6, 1fr)", padding: "18px 24px", borderBottom: "1px solid var(--c-line)", background: "var(--c-sand)", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--c-teal)" }}>
              <div>Day</div>
              {headers.map((h) => <div key={h}>{h}</div>)}
            </div>
            {WEEK_TIMES.map((d, i) => (
              <div key={i} style={{
                display: "grid", gridTemplateColumns: "100px repeat(6, 1fr)",
                padding: "20px 24px", alignItems: "center",
                borderBottom: i < WEEK_TIMES.length - 1 ? "1px solid var(--c-line)" : "none",
                background: d.today ? "var(--c-cream-2)" : "transparent",
                position: "relative",
              }}>
                {d.today && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "var(--c-brass)" }} />}
                <div>
                  <div style={{ fontFamily: "var(--f-display)", fontSize: 22, fontWeight: 500 }}>{d.day}</div>
                  <div style={{ fontSize: 11, color: "var(--c-muted)" }}>{d.date} May{d.today ? " · today" : ""}{d.jumuah ? " · Jumu'ah" : ""}</div>
                </div>
                {d.times.map((t, j) => (
                  <div key={j} style={{ fontFamily: "var(--f-display)", fontSize: 20, fontVariantNumeric: "tabular-nums", color: d.today && headers[j].toLowerCase() === current.id ? "var(--c-brass)" : "var(--c-ink)", fontWeight: d.today && headers[j].toLowerCase() === current.id ? 600 : 500 }}>{t}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer note */}
      <div style={{ padding: "0 88px 80px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {[
            { t: "Iqamah", b: "Adhan + 10 min for Fajr · +8 min for others. Jumu'ah khutbah at 1:30 PM." },
            { t: "Adhan reminders", b: "Beautiful soft chimes 5 minutes before each prayer. Quiet during meetings." },
            { t: "Qibla", b: "295° from north — kiblat sticker on the prayer-room wall and mihrab niche." },
          ].map((c) => (
            <div key={c.t} style={{ background: "var(--c-cream)", border: "1px solid var(--c-line)", padding: 26 }}>
              <div className="eyebrow">{c.t}</div>
              <p style={{ marginTop: 12, fontSize: 14, color: "var(--c-ink-2)", lineHeight: 1.6 }}>{c.b}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EventsPage({ onNav }) {
  const { EVENTS } = window.MASJID_DATA;
  const [filter, setFilter] = React.useState("All");
  const cats = ["All", "Kuliah", "Class", "Workshop", "Community"];
  const filtered = filter === "All" ? EVENTS : EVENTS.filter((e) => e.category === filter);

  return (
    <div className="app-shell" style={{ width: "100%", height: "100%", overflow: "auto", background: "var(--c-cream-2)" }}>
      <div style={{ position: "relative", background: "var(--c-olive)", color: "var(--c-cream)", overflow: "hidden", paddingBottom: 80 }}>
        <TopNav active="events" onNav={onNav} />
        <div style={{ position: "absolute", top: -120, left: -120, opacity: 0.3 }}>
          <HeroGeo size={520} color="rgba(245,239,227,0.4)" />
        </div>
        <div style={{ position: "absolute", bottom: -150, right: -100, opacity: 0.4 }}>
          <MorphStar size={420} color="rgba(184,148,85,0.5)" duration={20} />
        </div>
        <div style={{ position: "relative", padding: "140px 88px 0", maxWidth: 1300 }}>
          <div className="eyebrow fade-up" style={{ color: "var(--c-brass-lt)" }}>Acara · Events & Classes</div>
          <h1 className="fade-up" style={{ fontSize: 110, lineHeight: 0.94, marginTop: 18, animationDelay: "0.15s" }}>
            Walk in.<br/>
            <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>Stay awhile.</span>
          </h1>
          <p className="fade-up" style={{ marginTop: 26, fontSize: 18, opacity: 0.85, maxWidth: 520, animationDelay: "0.3s" }}>
            Tafsir circles, family workshops, kelas mualaf, and the iftar table that always has one more chair.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding: "40px 88px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {cats.map((c) => (
            <button key={c} onClick={() => setFilter(c)} style={{
              padding: "10px 18px", border: "1px solid var(--c-line-2)",
              background: filter === c ? "var(--c-teal)" : "var(--c-cream)",
              color: filter === c ? "var(--c-cream)" : "var(--c-ink)",
              borderRadius: 999, fontSize: 13, fontWeight: 500, transition: "all 0.2s",
            }}>{c}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "var(--c-muted)" }}>
          <span>Sort:</span>
          <button style={{ background: "var(--c-cream)", border: "1px solid var(--c-line-2)", padding: "8px 14px", fontSize: 13, color: "var(--c-ink)" }}>By date ▾</button>
        </div>
      </div>

      {/* Featured */}
      <div style={{ padding: "32px 88px 0" }}>
        <div style={{ position: "relative", background: "var(--c-teal-dk)", color: "var(--c-cream)", overflow: "hidden", display: "grid", gridTemplateColumns: "1.2fr 1fr", minHeight: 380 }}>
          <div style={{ padding: "56px 56px", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2 }}>
            <div className="eyebrow" style={{ color: "var(--c-brass-lt)" }}>Featured · {EVENTS[0].category}</div>
            <h2 style={{ fontSize: 56, marginTop: 14, lineHeight: 1.05 }}>{EVENTS[0].title}</h2>
            <div style={{ fontSize: 14, color: "var(--c-brass-lt)", marginTop: 8, fontStyle: "italic" }}>{EVENTS[0].titleMs}</div>
            <p style={{ fontSize: 16, opacity: 0.85, marginTop: 18, lineHeight: 1.6, maxWidth: 460 }}>{EVENTS[0].desc}</p>
            <div style={{ display: "flex", gap: 28, marginTop: 30 }}>
              <div><div className="eyebrow" style={{ opacity: 0.6 }}>When</div><div style={{ fontSize: 16, marginTop: 4 }}>{EVENTS[0].date}</div></div>
              <div><div className="eyebrow" style={{ opacity: 0.6 }}>Time</div><div style={{ fontSize: 16, marginTop: 4 }}>{EVENTS[0].time}</div></div>
              <div><div className="eyebrow" style={{ opacity: 0.6 }}>By</div><div style={{ fontSize: 16, marginTop: 4 }}>{EVENTS[0].speaker}</div></div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 36 }}>
              <button className="btn btn-brass">Register · {EVENTS[0].spots} spots</button>
              <button className="btn btn-ghost">More info</button>
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <ImagePlaceholder label={EVENTS[0].img} aspect="auto" dark style={{ position: "absolute", inset: 0 }} />
            <div style={{ position: "absolute", top: -60, right: -60, opacity: 0.35 }}>
              <HeroGeo size={420} color="rgba(184,148,85,0.6)" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ padding: "40px 88px 100px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {filtered.slice(filter === "All" ? 1 : 0).map((ev) => <EventCard key={ev.id} event={ev} />)}
        </div>
      </div>
    </div>
  );
}

function PrayerTimesMobile({ onNav }) {
  const { PRAYERS, WEEK_TIMES } = window.MASJID_DATA;
  const [now] = React.useState(15 * 60 + 12);
  const { current, next, untilNext } = useCurrentPrayer(now);
  const [view, setView] = React.useState("daily");
  const headers = ["Fajr", "Sun", "Dhu", "Asr", "Mag", "Isha"];

  return (
    <div className="app-shell" style={{ width: "100%", height: "100%", overflow: "auto", paddingBottom: 70, background: "var(--c-cream-2)" }}>
      <div style={{ position: "relative", background: "var(--c-teal-dk)", color: "var(--c-cream)", overflow: "hidden", paddingBottom: 30 }}>
        <div style={{ position: "absolute", top: -40, right: -60, opacity: 0.4 }}>
          <HeroGeo size={260} color="rgba(184,148,85,0.5)" />
        </div>
        <MobileTopBar title="Prayer Times" malay="Waktu Solat" />
        <div style={{ position: "relative", padding: "28px 22px 0" }}>
          <div className="eyebrow" style={{ color: "var(--c-brass-lt)", fontSize: 9 }}>Right now</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 8 }}>
            <h1 style={{ fontSize: 56, color: "var(--c-cream)" }}>{current.name}</h1>
            <div className="arabic" style={{ fontSize: 28, opacity: 0.7 }}>{current.arabic}</div>
          </div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>{current.malay} · started {current.time} {current.period}</div>
          <div style={{ marginTop: 22, padding: "14px 16px", background: "rgba(245,239,227,0.08)", border: "1px solid rgba(245,239,227,0.18)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div className="eyebrow" style={{ color: "var(--c-brass-lt)", fontSize: 9 }}>Up next · {next.malay}</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>in <span style={{ color: "var(--c-brass-lt)", fontWeight: 600 }}>{Math.floor(untilNext/60)}h {untilNext%60}m</span></div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 4 }}>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 24, fontWeight: 500 }}>{next.name}</div>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 22, fontVariantNumeric: "tabular-nums" }}>{next.time}<span style={{ fontSize: 11, opacity: 0.6, marginLeft: 4 }}>{next.period}</span></div>
            </div>
          </div>
          <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, opacity: 0.6 }}>
            <span>📍 Kuala Lumpur · GMT+8</span>
            <span>JAKIM method</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 18px 0", display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", background: "var(--c-cream)", padding: 4, border: "1px solid var(--c-line)" }}>
          {["daily", "weekly"].map((v) => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: "8px 28px", border: "none",
              background: view === v ? "var(--c-teal)" : "transparent",
              color: view === v ? "var(--c-cream)" : "var(--c-ink)",
              fontSize: 12, fontWeight: 500, textTransform: "capitalize",
            }}>{v}</button>
          ))}
        </div>
      </div>

      {view === "daily" && (
        <div style={{ padding: "20px 18px" }}>
          <div style={{ background: "var(--c-cream)", border: "1px solid var(--c-line)" }}>
            {PRAYERS.map((p, i) => {
              const isCurrent = p.id === current.id;
              const isPassed = p.minutes < now;
              return (
                <div key={p.id} style={{
                  display: "grid", gridTemplateColumns: "44px 1fr auto",
                  alignItems: "center", padding: "16px 18px", gap: 14,
                  borderBottom: i < PRAYERS.length - 1 ? "1px solid var(--c-line)" : "none",
                  background: isCurrent ? "var(--c-teal)" : "transparent",
                  color: isCurrent ? "var(--c-cream)" : "var(--c-ink)",
                  opacity: isPassed && !isCurrent ? 0.5 : 1,
                  position: "relative",
                }}>
                  {isCurrent && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "var(--c-brass)", animation: "pulse-glow 3s infinite" }} />}
                  <div className="arabic" style={{ fontSize: 22, opacity: 0.8 }}>{p.arabic}</div>
                  <div>
                    <div style={{ fontFamily: "var(--f-display)", fontSize: 22, fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 11, opacity: 0.6 }}>{p.malay}</div>
                  </div>
                  <div style={{ fontFamily: "var(--f-display)", fontSize: 24, fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{p.time}<span style={{ fontSize: 11, opacity: 0.6, marginLeft: 3 }}>{p.period}</span></div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "weekly" && (
        <div style={{ padding: "20px 18px" }}>
          <div style={{ background: "var(--c-cream)", border: "1px solid var(--c-line)", overflow: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "60px repeat(6, 1fr)", padding: "12px 14px", borderBottom: "1px solid var(--c-line)", background: "var(--c-sand)", fontSize: 9, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--c-teal)" }}>
              <div>Day</div>
              {headers.map((h) => <div key={h}>{h}</div>)}
            </div>
            {WEEK_TIMES.map((d, i) => (
              <div key={i} style={{
                display: "grid", gridTemplateColumns: "60px repeat(6, 1fr)",
                padding: "12px 14px", alignItems: "center", gap: 4,
                borderBottom: i < WEEK_TIMES.length - 1 ? "1px solid var(--c-line)" : "none",
                background: d.today ? "var(--c-cream-2)" : "transparent",
              }}>
                <div>
                  <div style={{ fontFamily: "var(--f-display)", fontSize: 14, fontWeight: 500 }}>{d.day}</div>
                  <div style={{ fontSize: 9, color: "var(--c-muted)" }}>{d.date}</div>
                </div>
                {d.times.map((t, j) => (
                  <div key={j} style={{ fontFamily: "var(--f-display)", fontSize: 12, fontVariantNumeric: "tabular-nums", color: d.today && j === 2 ? "var(--c-brass)" : "var(--c-ink)" }}>{t}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <MobileBottomNav active="prayer" onNav={onNav} />
    </div>
  );
}

function EventsMobile({ onNav }) {
  const { EVENTS } = window.MASJID_DATA;
  const [filter, setFilter] = React.useState("All");
  const cats = ["All", "Kuliah", "Class", "Workshop", "Community"];
  const filtered = filter === "All" ? EVENTS : EVENTS.filter((e) => e.category === filter);

  return (
    <div className="app-shell" style={{ width: "100%", height: "100%", overflow: "auto", paddingBottom: 70, background: "var(--c-cream-2)" }}>
      <div style={{ position: "relative", background: "var(--c-olive)", color: "var(--c-cream)", overflow: "hidden", paddingBottom: 36 }}>
        <div style={{ position: "absolute", top: -60, right: -80, opacity: 0.3 }}>
          <HeroGeo size={300} color="rgba(245,239,227,0.5)" />
        </div>
        <MobileTopBar title="Events" malay="Acara & Kelas" />
        <div style={{ position: "relative", padding: "26px 22px 0" }}>
          <div className="eyebrow" style={{ color: "var(--c-brass-lt)", fontSize: 9 }}>Acara · Kelas</div>
          <h1 style={{ fontSize: 54, marginTop: 8, lineHeight: 0.95 }}>
            Walk in.<br/>
            <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>Stay awhile.</span>
          </h1>
          <p style={{ fontSize: 14, opacity: 0.85, marginTop: 14 }}>Tafsir, kelas, iftar — there's always one more chair.</p>
        </div>
      </div>

      <div style={{ padding: "16px 0 0", overflow: "auto" }}>
        <div style={{ display: "flex", gap: 8, padding: "0 18px", overflowX: "auto", scrollbarWidth: "none" }}>
          {cats.map((c) => (
            <button key={c} onClick={() => setFilter(c)} style={{
              padding: "8px 16px", border: "1px solid var(--c-line-2)",
              background: filter === c ? "var(--c-teal)" : "var(--c-cream)",
              color: filter === c ? "var(--c-cream)" : "var(--c-ink)",
              borderRadius: 999, fontSize: 12, fontWeight: 500, flexShrink: 0,
            }}>{c}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
        {filtered.map((ev) => <EventCard key={ev.id} event={ev} />)}
      </div>

      <MobileBottomNav active="events" onNav={onNav} />
    </div>
  );
}

Object.assign(window, { PrayerTimesPage, EventsPage, PrayerTimesMobile, EventsMobile });
