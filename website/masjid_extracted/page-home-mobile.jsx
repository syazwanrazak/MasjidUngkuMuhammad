// Mobile Home, Mobile Prayer, Mobile Events

function HomeMobile({ onNav }) {
  const { PRAYERS, EVENTS, HADITH, CAMPAIGNS } = window.MASJID_DATA;
  const [now] = React.useState(15 * 60 + 12);
  const { current, next, untilNext } = useCurrentPrayer(now);
  const hours = Math.floor(untilNext / 60);
  const mins = untilNext % 60;

  return (
    <div className="app-shell" style={{ width: "100%", height: "100%", overflow: "auto", paddingBottom: 70, position: "relative" }}>
      {/* HERO */}
      <div style={{ position: "relative", height: 460, background: "var(--c-teal-dk)", color: "var(--c-cream)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0,
          background: `linear-gradient(180deg, rgba(18,36,38,0.4), rgba(18,36,38,0.92)),
                       repeating-linear-gradient(135deg, #1a3033 0, #1a3033 40px, #1f3a3d 40px, #1f3a3d 80px)`,
          animation: "ken-burns 20s ease-in-out infinite alternate" }} />
        <div style={{ position: "absolute", top: -60, right: -60, opacity: 0.5 }}>
          <HeroGeo size={300} color="rgba(184,148,85,0.4)" />
        </div>

        {/* mini top bar */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px" }}>
          <Logo color="var(--c-cream)" size={28} />
          <button style={{ background: "rgba(245,239,227,0.12)", border: "1px solid rgba(245,239,227,0.2)", color: "var(--c-cream)", padding: 9, borderRadius: 999 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 5h12M3 9h12M3 13h8"/></svg>
          </button>
        </div>

        {/* Live indicator */}
        <div style={{ position: "absolute", top: 78, left: 18, fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 8, opacity: 0.75 }}>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: "#94c474", animation: "pulse-glow 2.4s infinite" }} />
          Live · 3:12 PM
        </div>

        {/* Hero text */}
        <div style={{ position: "absolute", bottom: 30, left: 0, right: 0, padding: "0 22px" }}>
          <div className="eyebrow fade-up" style={{ color: "var(--c-brass-lt)", animationDelay: "0.1s" }}>السلام عليكم</div>
          <h1 className="fade-up" style={{ fontSize: 56, lineHeight: 0.94, marginTop: 12, animationDelay: "0.2s" }}>
            Find peace<br/>
            <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>in prayer.</span>
          </h1>

          {/* Next prayer card */}
          <div className="fade-up" style={{ marginTop: 22, background: "rgba(245,239,227,0.08)", border: "1px solid rgba(245,239,227,0.2)", backdropFilter: "blur(20px)", padding: "16px 18px", borderRadius: 4, animationDelay: "0.4s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="eyebrow" style={{ color: "var(--c-brass-lt)", fontSize: 9 }}>Next · {next.malay}</div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>in <span style={{ color: "var(--c-brass-lt)", fontWeight: 600 }}>{hours > 0 ? `${hours}h ` : ""}{mins}m</span></div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 6 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <div style={{ fontFamily: "var(--f-display)", fontSize: 30, fontWeight: 500 }}>{next.name}</div>
                <div className="arabic" style={{ fontSize: 18, opacity: 0.6 }}>{next.arabic}</div>
              </div>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 28, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                {next.time}<span style={{ fontSize: 12, opacity: 0.6, marginLeft: 4 }}>{next.period}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prayer strip — horizontal scroll */}
      <div style={{ background: "var(--c-cream-2)", padding: "22px 0 26px", borderBottom: "1px solid var(--c-line)" }}>
        <div style={{ padding: "0 18px 14px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div className="eyebrow">Today · 7 May</div>
          <button onClick={() => onNav("prayer")} style={{ background: "none", border: "none", color: "var(--c-teal)", fontSize: 12, fontWeight: 600 }}>Full schedule →</button>
        </div>
        <div style={{ display: "flex", gap: 10, overflowX: "auto", padding: "0 18px", scrollbarWidth: "none" }}>
          {PRAYERS.map((p) => {
            const isCurrent = p.id === current.id;
            const isPassed = p.minutes < now;
            return (
              <div key={p.id} style={{
                flexShrink: 0, width: 92,
                padding: "14px 12px",
                background: isCurrent ? "var(--c-teal)" : "var(--c-cream)",
                color: isCurrent ? "var(--c-cream)" : "var(--c-ink)",
                border: `1px solid ${isCurrent ? "var(--c-teal)" : "var(--c-line)"}`,
                opacity: isPassed && !isCurrent ? 0.6 : 1,
                animation: isCurrent ? "pulse-glow 3s infinite" : "none",
                textAlign: "center",
              }}>
                <div className="arabic" style={{ fontSize: 14, opacity: 0.7 }}>{p.arabic}</div>
                <div style={{ fontFamily: "var(--f-display)", fontSize: 18, fontWeight: 500, marginTop: 2 }}>{p.name}</div>
                <div style={{ fontFamily: "var(--f-display)", fontSize: 22, fontWeight: 500, marginTop: 8, fontVariantNumeric: "tabular-nums" }}>{p.time}</div>
                <div style={{ fontSize: 9, opacity: 0.6, marginTop: 1 }}>{p.period}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick actions grid */}
      <div style={{ padding: "26px 18px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[
          { label: "Donate", malay: "Sumbang", color: "var(--c-brass)", target: "donate", big: true },
          { label: "Events", malay: "Acara", color: "var(--c-teal)", target: "events" },
          { label: "Classes", malay: "Kelas", color: "var(--c-olive)", target: "events" },
          { label: "Volunteer", malay: "Sukarela", color: "var(--c-teal-lt)", target: "more" },
        ].map((a) => (
          <button key={a.label} onClick={() => onNav(a.target)} style={{
            position: "relative", overflow: "hidden",
            background: a.color, color: "var(--c-cream)",
            padding: "20px 18px", border: "none", textAlign: "left",
            borderRadius: 2, gridColumn: a.big ? "1 / 3" : "auto",
            minHeight: a.big ? 100 : 90,
          }}>
            <div style={{ position: "absolute", top: -25, right: -25, opacity: 0.18 }}>
              <StarKhatam size={a.big ? 130 : 100} color="var(--c-cream)" />
            </div>
            <div className="eyebrow" style={{ color: "rgba(245,239,227,0.7)", fontSize: 9 }}>{a.malay}</div>
            <div style={{ fontFamily: "var(--f-display)", fontSize: a.big ? 30 : 24, marginTop: 6, fontWeight: 500 }}>{a.label}</div>
          </button>
        ))}
      </div>

      {/* Hadith */}
      <div style={{ background: "var(--c-sand)", padding: "44px 22px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", opacity: 0.2 }}>
          <MorphStar size={320} color="var(--c-teal)" duration={20} />
        </div>
        <div style={{ position: "relative" }}>
          <div className="eyebrow" style={{ color: "var(--c-teal)" }}>Hadith of the day</div>
          <div className="arabic" style={{ fontSize: 30, color: "var(--c-teal-dk)", marginTop: 20, lineHeight: 1.4, direction: "rtl" }}>{HADITH.arabic}</div>
          <GeoDivider width={100} color="var(--c-teal)" opacity={0.5} />
          <div style={{ fontFamily: "var(--f-display)", fontSize: 20, fontStyle: "italic", color: "var(--c-teal-dk)", marginTop: 14, lineHeight: 1.4 }}>"{HADITH.english}"</div>
          <div style={{ fontSize: 10, color: "var(--c-teal)", marginTop: 18, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.6 }}>— {HADITH.source}</div>
        </div>
      </div>

      {/* Events */}
      <div style={{ padding: "32px 18px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
          <div>
            <div className="eyebrow">Coming up</div>
            <h2 style={{ fontSize: 28, marginTop: 6 }}>This week</h2>
          </div>
          <button onClick={() => onNav("events")} style={{ background: "none", border: "none", color: "var(--c-teal)", fontSize: 12, fontWeight: 600 }}>All →</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "0 18px 18px", scrollbarWidth: "none" }}>
        {EVENTS.slice(0, 4).map((ev) => (
          <div key={ev.id} style={{ flexShrink: 0, width: 260 }}>
            <EventCard event={ev} />
          </div>
        ))}
      </div>

      {/* Campaign mini */}
      <div style={{ background: "var(--c-teal-dk)", color: "var(--c-cream)", padding: "36px 22px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -80, top: -40, opacity: 0.2 }}>
          <HeroGeo size={300} color="var(--c-brass-lt)" />
        </div>
        <div style={{ position: "relative" }}>
          <div className="eyebrow" style={{ color: "var(--c-brass-lt)" }}>Sadaqah Jariyah</div>
          <h2 style={{ fontSize: 34, marginTop: 8, lineHeight: 1.05 }}>Let's give <span style={{ fontStyle: "italic", color: "var(--c-brass-lt)" }}>together.</span></h2>
          {CAMPAIGNS.slice(0, 2).map((c) => {
            const pct = Math.round((c.raised / c.goal) * 100);
            return (
              <div key={c.id} style={{ marginTop: 18, padding: 16, background: "rgba(245,239,227,0.06)", border: "1px solid rgba(245,239,227,0.15)" }}>
                <div style={{ fontFamily: "var(--f-display)", fontSize: 18, fontWeight: 500 }}>{c.title}</div>
                <div style={{ marginTop: 10, height: 5, background: "rgba(245,239,227,0.1)", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg, var(--c-brass), var(--c-brass-lt))" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, opacity: 0.75, fontVariantNumeric: "tabular-nums" }}>
                  <span>RM {c.raised.toLocaleString()} of {c.goal.toLocaleString()}</span>
                  <span>{pct}%</span>
                </div>
              </div>
            );
          })}
          <button onClick={() => onNav("donate")} className="btn btn-brass" style={{ marginTop: 22, width: "100%", justifyContent: "center", padding: "14px 20px" }}>
            Choose a cause
          </button>
        </div>
      </div>

      <MobileBottomNav active="home" onNav={onNav} />
    </div>
  );
}

Object.assign(window, { HomeMobile });
