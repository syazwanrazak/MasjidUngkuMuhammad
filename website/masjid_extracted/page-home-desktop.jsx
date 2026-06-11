// Homepage — desktop & mobile
// Cinematic hero with full-bleed mosque imagery, animated geometry, prayer countdown.

function HomeDesktop({ onNav, density }) {
  const { PRAYERS, EVENTS, HADITH, CAMPAIGNS } = window.MASJID_DATA;
  const [now, setNow] = React.useState(15 * 60 + 12); // 3:12 PM
  React.useEffect(() => {
    const t = setInterval(() => setNow((n) => (n + 1) % (24 * 60)), 60000);
    return () => clearInterval(t);
  }, []);
  const { current, next, untilNext } = useCurrentPrayer(now);
  const hours = Math.floor(untilNext / 60);
  const mins = untilNext % 60;

  return (
    <div className="app-shell" style={{ width: "100%", height: "100%", overflow: "auto", scrollBehavior: "smooth" }}>
      {/* HERO */}
      <section style={{
        position: "relative",
        height: 820,
        background: "var(--c-teal-dk)",
        color: "var(--c-cream)",
        overflow: "hidden",
      }}>
        <TopNav active="home" onNav={onNav} />

        {/* Background image placeholder with ken-burns */}
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(180deg, rgba(18,36,38,0.55), rgba(18,36,38,0.85)),
                       repeating-linear-gradient(135deg, #1a3033 0, #1a3033 60px, #1f3a3d 60px, #1f3a3d 120px)`,
          animation: "ken-burns 24s ease-in-out infinite alternate",
        }} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.6, fontFamily: "var(--f-mono)", fontSize: 11, color: "rgba(245,239,227,0.4)", display: "flex", alignItems: "flex-end", justifyContent: "flex-end", padding: 24, letterSpacing: "0.15em" }}>
          [ HERO · MOSQUE AT GOLDEN HOUR ]
        </div>

        {/* Animated geo ornament — top right */}
        <div style={{ position: "absolute", top: -120, right: -120, opacity: 0.5 }}>
          <HeroGeo size={620} color="rgba(184,148,85,0.35)" stroke={1} />
        </div>
        <div style={{ position: "absolute", bottom: -180, left: -180, opacity: 0.35 }}>
          <HeroGeo size={520} color="rgba(245,239,227,0.18)" stroke={0.8} />
        </div>

        {/* Hero content */}
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 88px", maxWidth: 1100 }}>
          <div className="eyebrow fade-up" style={{ animationDelay: "0.1s", color: "var(--c-brass-lt)" }}>السلام عليكم · Welcome home</div>
          <h1 className="fade-up" style={{ marginTop: 22, fontSize: 110, lineHeight: 0.94, letterSpacing: "-0.02em", animationDelay: "0.25s", maxWidth: 900 }}>
            Find peace<br/>
            <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>in prayer.</span>
          </h1>
          <p className="fade-up" style={{ marginTop: 28, fontSize: 19, lineHeight: 1.55, maxWidth: 480, opacity: 0.85, animationDelay: "0.45s" }}>
            A neighbourhood masjid for everyone — five prayers a day, weekly tafsir, and a kitchen that's always warm. Selamat datang.
          </p>
          <div className="fade-up" style={{ display: "flex", gap: 14, marginTop: 40, animationDelay: "0.6s" }}>
            <button className="btn btn-brass" onClick={() => onNav("prayer")} style={{ padding: "16px 28px", fontSize: 15 }}>
              Today's Prayer Times
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
            </button>
            <button className="btn btn-ghost" onClick={() => onNav("events")} style={{ padding: "16px 28px", fontSize: 15 }}>
              Join the community
            </button>
          </div>
        </div>

        {/* Live prayer countdown — bottom right */}
        <div className="fade-up" style={{ position: "absolute", bottom: 56, right: 88, animationDelay: "0.8s" }}>
          <div style={{
            background: "rgba(245,239,227,0.06)",
            border: "1px solid rgba(245,239,227,0.18)",
            backdropFilter: "blur(20px)",
            padding: "26px 32px",
            borderRadius: 4,
            minWidth: 320,
          }}>
            <div className="eyebrow" style={{ color: "var(--c-brass-lt)" }}>Next prayer · {next.malay}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 14 }}>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 64, lineHeight: 0.9, fontWeight: 400 }}>{next.name}</div>
              <div className="arabic" style={{ fontSize: 32, opacity: 0.6 }}>{next.arabic}</div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 16, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ fontSize: 42, fontFamily: "var(--f-display)", fontWeight: 500 }}>{next.time}<span style={{ fontSize: 18, opacity: 0.6, marginLeft: 6 }}>{next.period}</span></div>
              <div style={{ flex: 1, height: 1, background: "rgba(245,239,227,0.2)" }} />
              <div style={{ fontSize: 13, opacity: 0.7 }}>in <span style={{ color: "var(--c-brass-lt)", fontWeight: 600 }}>{hours > 0 ? `${hours}h ` : ""}{mins}m</span></div>
            </div>
          </div>
        </div>

        {/* Floating "live" indicator */}
        <div style={{ position: "absolute", top: 110, right: 88, display: "flex", alignItems: "center", gap: 10, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.7 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: "#94c474", animation: "pulse-glow 2.4s infinite" }} />
          Live · {Math.floor(now/60).toString().padStart(2,"0")}:{(now%60).toString().padStart(2,"0")}
        </div>
      </section>

      {/* PRAYER TIMES STRIP — full bleed, current highlighted */}
      <section style={{ background: "var(--c-cream-2)", padding: "68px 88px", borderBottom: "1px solid var(--c-line)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 36 }}>
          <div>
            <div className="eyebrow">Today · Wednesday, 7 May</div>
            <h2 style={{ fontSize: 48, marginTop: 12 }}>The five doorways of the day</h2>
          </div>
          <button onClick={() => onNav("prayer")} style={{ background: "none", border: "none", color: "var(--c-teal)", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
            View weekly schedule
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14 }}>
          {PRAYERS.map((p) => {
            const isCurrent = p.id === current.id;
            const isPassed = p.minutes < now;
            return (
              <div key={p.id} style={{
                position: "relative",
                padding: "26px 22px 22px",
                background: isCurrent ? "var(--c-teal)" : "var(--c-cream)",
                color: isCurrent ? "var(--c-cream)" : "var(--c-ink)",
                border: `1px solid ${isCurrent ? "var(--c-teal)" : "var(--c-line)"}`,
                borderRadius: 2,
                opacity: isPassed && !isCurrent ? 0.55 : 1,
                animation: isCurrent ? "pulse-glow 3s infinite" : "none",
                transition: "all 0.3s",
              }}>
                {p.passive && (
                  <div style={{ position: "absolute", top: 8, right: 10, fontSize: 9, letterSpacing: "0.15em", opacity: 0.5, textTransform: "uppercase" }}>info</div>
                )}
                {isCurrent && (
                  <div style={{ position: "absolute", top: 8, right: 10, fontSize: 9, letterSpacing: "0.15em", color: "var(--c-brass-lt)", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: 3, background: "var(--c-brass-lt)" }} /> now
                  </div>
                )}
                <div className="arabic" style={{ fontSize: 22, opacity: 0.8 }}>{p.arabic}</div>
                <div style={{ fontFamily: "var(--f-display)", fontSize: 28, marginTop: 4, fontWeight: 500 }}>{p.name}</div>
                <div style={{ fontSize: 11, opacity: 0.65, letterSpacing: "0.05em" }}>{p.malay}</div>
                <div style={{ marginTop: 18, display: "flex", alignItems: "baseline", gap: 4, fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ fontFamily: "var(--f-display)", fontSize: 36, fontWeight: 500 }}>{p.time}</span>
                  <span style={{ fontSize: 12, opacity: 0.6 }}>{p.period}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section style={{ background: "var(--c-cream)", padding: "88px 88px 56px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          {[
            { label: "Donate", malay: "Sumbang sekarang", desc: "Sadaqah & Infaq", icon: "heart", color: "var(--c-brass)", target: "donate" },
            { label: "Events", malay: "Acara & kuliah", desc: "This week & beyond", icon: "calendar", color: "var(--c-teal)", target: "events" },
            { label: "Classes", malay: "Daftar kelas", desc: "Tafsir, Tahsin, Mualaf", icon: "book", color: "var(--c-olive)", target: "events" },
            { label: "Volunteer", malay: "Jadi sukarelawan", desc: "Lend an hour", icon: "hands", color: "var(--c-teal-lt)", target: "more" },
          ].map((a) => (
            <button key={a.label} onClick={() => onNav(a.target)} style={{
              position: "relative",
              background: a.color, color: "var(--c-cream)",
              padding: "32px 28px",
              border: "none", textAlign: "left",
              borderRadius: 2,
              overflow: "hidden",
              cursor: "pointer",
              transition: "transform 0.4s var(--ease-out)",
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}>
              <div style={{ position: "absolute", top: -30, right: -30, opacity: 0.18 }}>
                <StarKhatam size={140} color="var(--c-cream)" />
              </div>
              <div className="eyebrow" style={{ color: "rgba(245,239,227,0.7)" }}>{a.malay}</div>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 38, marginTop: 14, fontWeight: 500 }}>{a.label}</div>
              <div style={{ fontSize: 13, opacity: 0.7, marginTop: 6 }}>{a.desc}</div>
              <div style={{ marginTop: 32, display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <span>Open</span>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* HADITH / VERSE — quiet, central */}
      <section style={{ background: "var(--c-sand)", padding: "120px 88px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", opacity: 0.2 }}>
          <MorphStar size={620} color="var(--c-teal)" duration={20} />
        </div>
        <div style={{ position: "relative", maxWidth: 740, margin: "0 auto" }}>
          <div className="eyebrow" style={{ color: "var(--c-teal)" }}>Hadith of the day</div>
          <div className="arabic" style={{ fontSize: 56, color: "var(--c-teal-dk)", marginTop: 32, lineHeight: 1.4, direction: "rtl" }}>
            {HADITH.arabic}
          </div>
          <GeoDivider width={140} color="var(--c-teal)" opacity={0.5} />
          <div style={{ fontFamily: "var(--f-display)", fontSize: 32, fontStyle: "italic", color: "var(--c-teal-dk)", marginTop: 22, lineHeight: 1.35 }}>
            "{HADITH.english}"
          </div>
          <div style={{ fontSize: 14, color: "var(--c-teal)", marginTop: 16, fontStyle: "italic", opacity: 0.75 }}>
            {HADITH.malay}
          </div>
          <div style={{ fontSize: 11, color: "var(--c-teal)", marginTop: 36, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.6 }}>
            — {HADITH.source}
          </div>
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section style={{ background: "var(--c-cream-2)", padding: "100px 88px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 40 }}>
          <div>
            <div className="eyebrow">Coming up</div>
            <h2 style={{ fontSize: 56, marginTop: 12, maxWidth: 600 }}>Gather, learn, <span style={{ fontStyle: "italic", color: "var(--c-olive)" }}>break bread.</span></h2>
          </div>
          <button onClick={() => onNav("events")} className="btn" style={{ background: "var(--c-teal)", color: "var(--c-cream)" }}>All events</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {EVENTS.slice(0, 3).map((ev) => <EventCard key={ev.id} event={ev} />)}
        </div>
      </section>

      {/* CAMPAIGN CTA */}
      <section style={{ background: "var(--c-teal-dk)", color: "var(--c-cream)", padding: "100px 88px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -200, top: -100, opacity: 0.2 }}>
          <HeroGeo size={700} color="var(--c-brass-lt)" stroke={0.8} />
        </div>
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 80, alignItems: "center" }}>
          <div>
            <div className="eyebrow" style={{ color: "var(--c-brass-lt)" }}>Sadaqah Jariyah</div>
            <h2 style={{ fontSize: 64, marginTop: 16, lineHeight: 1.02 }}>Let's give <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>together.</span></h2>
            <p style={{ fontSize: 17, opacity: 0.8, marginTop: 22, maxWidth: 480, lineHeight: 1.6 }}>
              Three campaigns are live this month. Every ringgit waters a root that will outlive us all.
            </p>
            <button onClick={() => onNav("donate")} className="btn btn-brass" style={{ marginTop: 36, padding: "16px 28px" }}>
              Choose a cause
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {CAMPAIGNS.map((c) => {
              const pct = Math.round((c.raised / c.goal) * 100);
              return (
                <div key={c.id} style={{ background: "rgba(245,239,227,0.06)", border: "1px solid rgba(245,239,227,0.15)", padding: 22, borderRadius: 2 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <div style={{ fontFamily: "var(--f-display)", fontSize: 22, fontWeight: 500 }}>{c.title}</div>
                    <div style={{ fontSize: 13, color: "var(--c-brass-lt)", fontVariantNumeric: "tabular-nums" }}>{pct}%</div>
                  </div>
                  <div style={{ marginTop: 14, height: 6, background: "rgba(245,239,227,0.1)", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg, var(--c-brass), var(--c-brass-lt))", transition: "width 1s var(--ease-out)" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 12, opacity: 0.7, fontVariantNumeric: "tabular-nums" }}>
                    <span>RM {c.raised.toLocaleString()} / {c.goal.toLocaleString()}</span>
                    <span>{c.donors} donors · {c.daysLeft}d left</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: "var(--c-cream)", padding: "60px 88px 36px", borderTop: "1px solid var(--c-line)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <Logo color="var(--c-ink)" />
            <p style={{ marginTop: 18, color: "var(--c-muted)", fontSize: 13, maxWidth: 320, lineHeight: 1.6 }}>
              Jalan Damai 12, 50480 Kuala Lumpur. Doors open from Fajr to Isha, every day, for everyone.
            </p>
          </div>
          <div style={{ display: "flex", gap: 64, fontSize: 13 }}>
            {[
              ["Visit", ["Prayer Times", "Friday Khutbah", "Events", "Classes"]],
              ["Give", ["Donate", "Zakat", "Waqf", "Volunteer"]],
              ["About", ["Our Imams", "Programs", "Contact", "Feedback"]],
            ].map(([h, items]) => (
              <div key={h}>
                <div style={{ fontWeight: 600, marginBottom: 12 }}>{h}</div>
                {items.map((i) => <div key={i} style={{ color: "var(--c-muted)", padding: "4px 0", cursor: "pointer" }}>{i}</div>)}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 48, paddingTop: 22, borderTop: "1px solid var(--c-line)", display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--c-muted)" }}>
          <span>© 1447H · Masjid Al-Itisam</span>
          <span>Built with rahmah · Reka dengan kasih sayang</span>
        </div>
      </footer>
    </div>
  );
}

// EVENT CARD — shared between home & events page
function EventCard({ event, onClick }) {
  const colorMap = { olive: "var(--c-olive)", brass: "var(--c-brass)", teal: "var(--c-teal)" };
  const c = colorMap[event.color] || "var(--c-teal)";
  const pct = Math.round(((event.capacity - event.spots) / event.capacity) * 100);
  return (
    <div onClick={onClick} style={{
      position: "relative",
      background: "var(--c-cream)",
      border: "1px solid var(--c-line)",
      borderRadius: 2,
      overflow: "hidden",
      cursor: onClick ? "pointer" : "default",
      transition: "all 0.3s var(--ease-out)",
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 18px 40px rgba(31,58,61,0.12)"; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
      <div style={{ position: "relative", aspectRatio: "16/10", background: c, overflow: "hidden" }}>
        <ImagePlaceholder label={event.img} aspect="16/10" dark style={{ position: "absolute", inset: 0, background: c, color: "rgba(245,239,227,0.6)" }} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.18 }}>
          <div style={{ position: "absolute", bottom: -40, right: -40 }}>
            <StarKhatam size={180} color="rgba(245,239,227,0.5)" stroke={0.8} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 14, left: 14, background: "rgba(245,239,227,0.95)", color: c, padding: "5px 10px", fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          {event.category}
        </div>
        <div style={{ position: "absolute", bottom: 14, left: 14, color: "var(--c-cream)", fontSize: 12, fontWeight: 500, letterSpacing: "0.05em" }}>
          {event.date} · {event.time}
        </div>
      </div>
      <div style={{ padding: "22px 22px 24px" }}>
        <div style={{ fontFamily: "var(--f-display)", fontSize: 24, lineHeight: 1.2, fontWeight: 500 }}>{event.title}</div>
        <div style={{ fontSize: 12, color: "var(--c-muted)", marginTop: 4, fontStyle: "italic" }}>{event.titleMs} · {event.speaker}</div>
        <p style={{ fontSize: 13, color: "var(--c-ink-2)", marginTop: 12, lineHeight: 1.55 }}>{event.desc}</p>
        <div style={{ marginTop: 18, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 11, color: "var(--c-muted)" }}>
            <span style={{ color: c, fontWeight: 600 }}>{event.spots}</span> spots open · {event.capacity}
          </div>
          <button style={{ background: "none", border: "none", color: c, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            Register
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
          </button>
        </div>
        <div style={{ marginTop: 12, height: 3, background: "var(--c-line)", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: c, transition: "width 0.6s var(--ease-out)" }} />
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { HomeDesktop, EventCard });
