// Shared UI primitives — Nav, Footer, MobileBottomNav, Page chrome

const NAV_ITEMS = [
  { id: "home", label: "Home", malay: "Utama" },
  { id: "prayer", label: "Prayer Times", malay: "Waktu Solat" },
  { id: "events", label: "Events", malay: "Acara" },
  { id: "donate", label: "Donate", malay: "Sumbang" },
  { id: "announce", label: "Announcements", malay: "Pengumuman" },
];

function Logo({ color = "var(--c-cream)", size = 36 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <StarKhatam size={size} color={color} stroke={1.4} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--f-display)", fontSize: size * 0.4, color, fontWeight: 500 }}>
          ا
        </div>
      </div>
      <div style={{ lineHeight: 1, color }}>
        <div style={{ fontFamily: "var(--f-display)", fontSize: 18, fontWeight: 500, letterSpacing: "-0.01em" }}>Al-Itisam</div>
        <div style={{ fontSize: 9, letterSpacing: "0.18em", opacity: 0.7, marginTop: 3, textTransform: "uppercase" }}>Masjid · Community</div>
      </div>
    </div>
  );
}

function TopNav({ active, onNav, light = false }) {
  const fg = light ? "var(--c-ink)" : "var(--c-cream)";
  const bg = light ? "rgba(245,239,227,0.85)" : "rgba(31,58,61,0.0)";
  return (
    <nav style={{
      position: "absolute", top: 0, left: 0, right: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "22px 56px",
      background: bg,
      backdropFilter: light ? "blur(10px)" : "none",
      borderBottom: light ? "1px solid var(--c-line)" : "none",
    }}>
      <Logo color={fg} />
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {NAV_ITEMS.map((it) => (
          <button key={it.id} onClick={() => onNav(it.id)}
            style={{
              background: active === it.id ? (light ? "var(--c-teal)" : "rgba(245,239,227,0.15)") : "transparent",
              color: active === it.id && light ? "var(--c-cream)" : fg,
              border: "none",
              padding: "10px 18px",
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 500,
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => { if (active !== it.id) e.currentTarget.style.background = light ? "rgba(31,58,61,0.06)" : "rgba(245,239,227,0.08)"; }}
            onMouseLeave={(e) => { if (active !== it.id) e.currentTarget.style.background = "transparent"; }}>
            {it.label}
          </button>
        ))}
      </div>
      <button className="btn btn-brass" style={{ padding: "10px 20px", fontSize: 13 }}>
        Donate · Sumbang
      </button>
    </nav>
  );
}

function MobileTopBar({ title, malay, onMenu }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 18px",
      background: "var(--c-cream-2)",
      borderBottom: "1px solid var(--c-line)",
      position: "sticky", top: 0, zIndex: 50,
    }}>
      <button onClick={onMenu} style={{ background: "none", border: "none", padding: 6, color: "var(--c-ink)" }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3 6h16M3 11h16M3 16h11" />
        </svg>
      </button>
      <div style={{ textAlign: "center", lineHeight: 1.1 }}>
        <div style={{ fontFamily: "var(--f-display)", fontSize: 17, fontWeight: 500 }}>{title}</div>
        {malay && <div style={{ fontSize: 10, color: "var(--c-muted)", marginTop: 2, letterSpacing: "0.05em" }}>{malay}</div>}
      </div>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: "var(--c-sand)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, color: "var(--c-teal)" }}>A</div>
    </div>
  );
}

function MobileBottomNav({ active, onNav }) {
  const items = [
    { id: "home", label: "Home", icon: "M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2v-9z" },
    { id: "prayer", label: "Prayer", icon: "M12 2v3M12 19v3M5 12H2M22 12h-3M19 5l-2 2M7 17l-2 2M19 19l-2-2M7 7L5 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" },
    { id: "events", label: "Events", icon: "M7 3v3M17 3v3M4 9h16M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" },
    { id: "donate", label: "Donate", icon: "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" },
    { id: "more", label: "More", icon: "M5 12h.01M12 12h.01M19 12h.01" },
  ];
  return (
    <div style={{
      position: "absolute", bottom: 0, left: 0, right: 0,
      background: "rgba(245,239,227,0.92)",
      backdropFilter: "blur(16px)",
      borderTop: "1px solid var(--c-line)",
      display: "grid", gridTemplateColumns: "repeat(5, 1fr)",
      padding: "8px 6px 14px", zIndex: 40,
    }}>
      {items.map((it) => {
        const on = active === it.id || (active === "donate" && it.id === "donate") || (active === "events" && it.id === "events");
        return (
          <button key={it.id} onClick={() => onNav(it.id)}
            style={{ background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "6px 0", color: on ? "var(--c-teal)" : "var(--c-muted)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d={it.icon} />
            </svg>
            <span style={{ fontSize: 10, fontWeight: on ? 600 : 500, letterSpacing: "0.02em" }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Compute the "current" prayer slot from a wall-clock minute count
function useCurrentPrayer(nowMinutes) {
  const list = window.MASJID_DATA.PRAYERS.filter((p) => !p.passive);
  let current = list[list.length - 1];
  let next = list[0];
  let nextDiff = 24 * 60;
  for (let i = 0; i < list.length; i++) {
    if (list[i].minutes <= nowMinutes) current = list[i];
    if (list[i].minutes > nowMinutes && list[i].minutes - nowMinutes < nextDiff) {
      next = list[i];
      nextDiff = list[i].minutes - nowMinutes;
    }
  }
  return { current, next, untilNext: nextDiff };
}

Object.assign(window, { Logo, TopNav, MobileTopBar, MobileBottomNav, useCurrentPrayer, NAV_ITEMS });
