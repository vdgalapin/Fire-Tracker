import { useState, useMemo, useEffect } from "react";
import { Plus, Trash2, Lock, Unlock, MapPin, Search, ExternalLink } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

const COLORS = {
  bg: "#0F241F",
  bgDeep: "#0A1A16",
  surface: "#F7F1E4",
  surface2: "#EDE4CE",
  ink: "#1C2B26",
  inkSoft: "#4A5751",
  muted: "#8A9089",
  gold: "#C99A3D",
  goldSoft: "#E8C77A",
  coral: "#B85440",
  teal: "#3A6B5E",
  tealLine: "rgba(247,241,228,0.14)",
  cream: "#F7F1E4",
};

const FONTS = {
  display: "'Fraunces', 'Georgia', serif",
  body: "'Inter', system-ui, sans-serif",
  mono: "'IBM Plex Mono', 'Courier New', monospace",
};

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

const uid = () => Math.random().toString(36).slice(2, 9);

const DEFAULT_CATEGORIES = [
  {
    id: uid(),
    name: "401(k)",
    balance: 45000,
    contribution: 800,
    returnRate: 7,
    accessible: false,
    note: "10% early-withdrawal penalty + income tax before 59½",
  },
  {
    id: uid(),
    name: "Roth IRA",
    balance: 22000,
    contribution: 500,
    returnRate: 7,
    accessible: true,
    note: "Contributions withdrawable anytime; earnings locked until 59½",
  },
  {
    id: uid(),
    name: "Brokerage (Robinhood)",
    balance: 18000,
    contribution: 300,
    returnRate: 7,
    accessible: true,
    note: "No withdrawal restriction; capital gains tax applies",
  },
  {
    id: uid(),
    name: "Crypto (Crypto.com)",
    balance: 6000,
    contribution: 100,
    returnRate: 9,
    accessible: true,
    note: "No withdrawal restriction; capital gains/income tax applies",
  },
  {
    id: uid(),
    name: "MP2 (Pag-IBIG)",
    balance: 8000,
    contribution: 150,
    returnRate: 6,
    accessible: true,
    note: "5-year maturity per tranche; tax-free dividends",
  },
  {
    id: uid(),
    name: "Investment Property",
    balance: 60000,
    contribution: 0,
    returnRate: 4,
    accessible: true,
    note: "Illiquid; ~6–8% selling cost when converted to cash",
  },
];

const LOCATION_PRESETS = {
  philippines: {
    label: "Philippines (provincial)",
    items: [
      { name: "Housing", amount: 350 },
      { name: "Food", amount: 300 },
      { name: "Utilities", amount: 90 },
      { name: "Healthcare", amount: 120 },
      { name: "Transportation", amount: 60 },
      { name: "Other / discretionary", amount: 250 },
    ],
  },
  manila: {
    label: "Philippines (Metro Manila)",
    items: [
      { name: "Housing", amount: 700 },
      { name: "Food", amount: 450 },
      { name: "Utilities", amount: 150 },
      { name: "Healthcare", amount: 150 },
      { name: "Transportation", amount: 100 },
      { name: "Other / discretionary", amount: 350 },
    ],
  },
  usa: {
    label: "USA (mid-cost city)",
    items: [
      { name: "Housing", amount: 1600 },
      { name: "Food", amount: 600 },
      { name: "Utilities", amount: 220 },
      { name: "Healthcare", amount: 550 },
      { name: "Transportation", amount: 350 },
      { name: "Other / discretionary", amount: 400 },
    ],
  },
  custom: {
    label: "Custom",
    items: [
      { name: "Housing", amount: 500 },
      { name: "Food", amount: 350 },
      { name: "Utilities", amount: 100 },
      { name: "Healthcare", amount: 150 },
      { name: "Transportation", amount: 80 },
      { name: "Other / discretionary", amount: 250 },
    ],
  },
};

function money(n, opts = {}) {
  if (!isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: opts.decimals ?? 0,
  }).format(n);
}

function monthsToYearsLabel(months) {
  if (months === null) return "50+ years";
  if (months <= 0) return "Already there";
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo`;
  if (m === 0) return `${y} yr`;
  return `${y} yr ${m} mo`;
}

function NumberField({ value, onChange, className = "fw-input", style, ...rest }) {
  const [text, setText] = useState(value === 0 ? "" : String(value));

  // Only resync from outside (e.g. a location preset swap) — never fight the user mid-keystroke.
  useEffect(() => {
    const parsed = parseFloat(text);
    const currentNum = isNaN(parsed) ? 0 : parsed;
    if (Number(value) !== currentNum) {
      setText(value === 0 ? "" : String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      className={className}
      style={style}
      type="text"
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        const raw = e.target.value;
        if (/^-?\d*\.?\d*$/.test(raw)) {
          setText(raw);
          const num = raw === "" || raw === "-" || raw === "." ? 0 : parseFloat(raw);
          onChange(isNaN(num) ? 0 : num);
        }
      }}
      onBlur={() => {
        if (text === "" || text === "-" || text === ".") {
          setText("0");
          onChange(0);
        }
      }}
      {...rest}
    />
  );
}

export default function FireTracker() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [currentAge, setCurrentAge] = useState(30);
  const [locationKey, setLocationKey] = useState("philippines");
  const [locationItems, setLocationItems] = useState(
    LOCATION_PRESETS.philippines.items
  );
  const [withdrawalRate, setWithdrawalRate] = useState(4);
  const [cityQuery, setCityQuery] = useState("");

  function updateCategory(id, patch) {
    setCategories((cats) =>
      cats.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  }

  function addCategory() {
    setCategories((cats) => [
      ...cats,
      {
        id: uid(),
        name: "New account",
        balance: 0,
        contribution: 0,
        returnRate: 6,
        accessible: true,
        note: "",
      },
    ]);
  }

  function removeCategory(id) {
    setCategories((cats) => cats.filter((c) => c.id !== id));
  }

  function selectLocation(key) {
    setLocationKey(key);
    setLocationItems(LOCATION_PRESETS[key].items.map((i) => ({ ...i })));
  }

  function updateLocationItem(idx, patch) {
    setLocationItems((items) =>
      items.map((it, i) => (i === idx ? { ...it, ...patch } : it))
    );
  }

  const totalNetWorth = useMemo(
    () => categories.reduce((s, c) => s + Number(c.balance || 0), 0),
    [categories]
  );
  const accessibleNetWorth = useMemo(
    () =>
      categories
        .filter((c) => c.accessible)
        .reduce((s, c) => s + Number(c.balance || 0), 0),
    [categories]
  );
  const monthlyContribTotal = useMemo(
    () => categories.reduce((s, c) => s + Number(c.contribution || 0), 0),
    [categories]
  );

  const monthlyExpenses = useMemo(
    () => locationItems.reduce((s, it) => s + Number(it.amount || 0), 0),
    [locationItems]
  );
  const annualExpenses = monthlyExpenses * 12;
  const fiNumber = withdrawalRate > 0 ? annualExpenses / (withdrawalRate / 100) : 0;

  const simulation = useMemo(() => {
    const MAX_MONTHS = 600; // 50 years
    const state = categories.map((c) => ({
      id: c.id,
      balance: Number(c.balance || 0),
      contribution: Number(c.contribution || 0),
      monthlyRate: Number(c.returnRate || 0) / 100 / 12,
      accessible: c.accessible,
    }));

    let monthsToTotalFI = null;
    let monthsToAccessibleFI = null;
    const chartPoints = [];

    const startTotal = state.reduce((s, c) => s + c.balance, 0);
    const startAccessible = state
      .filter((c) => c.accessible)
      .reduce((s, c) => s + c.balance, 0);
    if (fiNumber > 0 && startTotal >= fiNumber) monthsToTotalFI = 0;
    if (fiNumber > 0 && startAccessible >= fiNumber) monthsToAccessibleFI = 0;
    chartPoints.push({ year: 0, total: startTotal, accessible: startAccessible });

    for (let m = 1; m <= MAX_MONTHS; m++) {
      let total = 0;
      let accessible = 0;
      for (const c of state) {
        c.balance = c.balance * (1 + c.monthlyRate) + c.contribution;
        total += c.balance;
        if (c.accessible) accessible += c.balance;
      }
      if (monthsToTotalFI === null && fiNumber > 0 && total >= fiNumber)
        monthsToTotalFI = m;
      if (
        monthsToAccessibleFI === null &&
        fiNumber > 0 &&
        accessible >= fiNumber
      )
        monthsToAccessibleFI = m;
      if (m % 12 === 0) {
        chartPoints.push({ year: m / 12, total, accessible });
      }
      if (
        monthsToTotalFI !== null &&
        monthsToAccessibleFI !== null &&
        m % 12 === 0 &&
        m >= (monthsToTotalFI || 0) + 24
      ) {
        break;
      }
    }

    return { monthsToTotalFI, monthsToAccessibleFI, chartPoints };
  }, [categories, fiNumber]);

  const totalProgress =
    fiNumber > 0 ? Math.min(100, (totalNetWorth / fiNumber) * 100) : 0;
  const accessibleProgress =
    fiNumber > 0 ? Math.min(100, (accessibleNetWorth / fiNumber) * 100) : 0;

  return (
    <div
      style={{
        background: COLORS.bg,
        minHeight: "100%",
        fontFamily: FONTS.body,
        color: COLORS.cream,
        padding: "0",
      }}
    >
      <style>{`
        ${FONT_IMPORT}
        .fw-num { font-family: ${FONTS.mono}; font-variant-numeric: tabular-nums; }
        .fw-input {
          background: ${COLORS.surface2};
          border: 1px solid rgba(28,43,38,0.18);
          border-radius: 6px;
          padding: 6px 9px;
          font-family: ${FONTS.mono};
          font-size: 13px;
          color: ${COLORS.ink};
          width: 100%;
        }
        .fw-input:focus { outline: 2px solid ${COLORS.gold}; outline-offset: 1px; }
        .fw-card {
          background: ${COLORS.surface};
          border-radius: 10px;
          color: ${COLORS.ink};
        }
        .fw-select {
          background: ${COLORS.surface2};
          border: 1px solid rgba(28,43,38,0.18);
          border-radius: 6px;
          padding: 6px 9px;
          font-family: ${FONTS.body};
          font-size: 13px;
          color: ${COLORS.ink};
        }
        .fw-btn-gold {
          background: ${COLORS.gold};
          color: ${COLORS.bgDeep};
          border: none;
          border-radius: 999px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
        }
        .fw-btn-ghost {
          background: transparent;
          border: 1px solid rgba(247,241,228,0.25);
          color: ${COLORS.cream};
          border-radius: 999px;
          padding: 7px 14px;
          font-size: 13px;
          cursor: pointer;
        }
        .fw-badge {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.03em;
          padding: 3px 8px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .fw-row-line {
          border-bottom: 1px dashed rgba(28,43,38,0.22);
        }
        @media (max-width: 760px) {
          .fw-grid-2 { grid-template-columns: 1fr !important; }
          .fw-cat-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>

      {/* HERO / PASSBOOK HEADER */}
      <div
        style={{
          padding: "40px 28px 32px",
          borderBottom: `1px solid ${COLORS.tealLine}`,
          background:
            "radial-gradient(ellipse at top left, rgba(201,154,61,0.10), transparent 55%)",
        }}
      >
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              letterSpacing: "0.14em",
              color: COLORS.goldSoft,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Passbook · Financial Independence
          </div>
          <h1
            style={{
              fontFamily: FONTS.display,
              fontWeight: 500,
              fontSize: "clamp(28px, 4vw, 42px)",
              margin: 0,
              lineHeight: 1.1,
            }}
          >
            Your runway to early retirement
          </h1>
          <p
            style={{
              color: "rgba(247,241,228,0.65)",
              maxWidth: 560,
              marginTop: 10,
              fontSize: 14.5,
              lineHeight: 1.6,
            }}
          >
            Track every account, its own withdrawal rules, and how close you
            are to living off the interest — wherever you choose to land.
          </p>

          {/* Two stamped progress meters */}
          <div
            className="fw-grid-2"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              marginTop: 28,
            }}
          >
            <RunwayMeter
              label="Full portfolio"
              sub="Everything, including restricted accounts"
              value={totalNetWorth}
              target={fiNumber}
              progress={totalProgress}
              eta={monthsToYearsLabel(simulation.monthsToTotalFI)}
              accentColor={COLORS.gold}
            />
            <RunwayMeter
              label="Accessible now"
              sub="Only accounts you marked penalty-free"
              value={accessibleNetWorth}
              target={fiNumber}
              progress={accessibleProgress}
              eta={monthsToYearsLabel(simulation.monthsToAccessibleFI)}
              accentColor={COLORS.teal}
            />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "36px 28px 60px" }}>
        {/* PORTFOLIO LEDGER */}
        <SectionHeading
          eyebrow="01 — Ledger"
          title="Your accounts"
          desc="Enter today's balance, what you contribute monthly, an expected return, and whether it's reachable before 59½ without a penalty."
        />

        <div className="fw-card" style={{ padding: 20, marginTop: 18 }}>
          <div
            className="fw-cat-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1.6fr 1fr 1fr 0.8fr 1fr auto",
              gap: 10,
              fontSize: 11,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: COLORS.muted,
              paddingBottom: 10,
              fontWeight: 600,
            }}
          >
            <div>Account</div>
            <div>Balance</div>
            <div>Monthly contribution</div>
            <div>Return %</div>
            <div>Access</div>
            <div></div>
          </div>

          {categories.map((c) => (
            <div
              key={c.id}
              className="fw-row-line fw-cat-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1.6fr 1fr 1fr 0.8fr 1fr auto",
                gap: 10,
                alignItems: "center",
                padding: "12px 0",
              }}
            >
              <div>
                <input
                  className="fw-input"
                  style={{ fontFamily: FONTS.body, fontWeight: 600 }}
                  value={c.name}
                  onChange={(e) => updateCategory(c.id, { name: e.target.value })}
                />
                {c.note !== undefined && (
                  <input
                    className="fw-input"
                    style={{
                      marginTop: 6,
                      fontFamily: FONTS.body,
                      fontSize: 11.5,
                      color: COLORS.inkSoft,
                      background: "transparent",
                      border: "none",
                      padding: "0",
                    }}
                    value={c.note}
                    placeholder="note about withdrawal rules…"
                    onChange={(e) => updateCategory(c.id, { note: e.target.value })}
                  />
                )}
              </div>
              <div>
                <NumberField
                  value={c.balance}
                  onChange={(n) => updateCategory(c.id, { balance: n })}
                />
              </div>
              <div>
                <NumberField
                  value={c.contribution}
                  onChange={(n) => updateCategory(c.id, { contribution: n })}
                />
              </div>
              <div>
                <NumberField
                  value={c.returnRate}
                  onChange={(n) => updateCategory(c.id, { returnRate: n })}
                />
              </div>
              <div>
                <button
                  onClick={() => updateCategory(c.id, { accessible: !c.accessible })}
                  className="fw-badge"
                  style={{
                    background: c.accessible
                      ? "rgba(58,107,94,0.18)"
                      : "rgba(184,84,64,0.15)",
                    color: c.accessible ? COLORS.teal : COLORS.coral,
                    border: `1px solid ${c.accessible ? COLORS.teal : COLORS.coral}`,
                    cursor: "pointer",
                  }}
                >
                  {c.accessible ? <Unlock size={12} /> : <Lock size={12} />}
                  {c.accessible ? "Free" : "Penalty"}
                </button>
              </div>
              <div>
                <button
                  onClick={() => removeCategory(c.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: COLORS.muted,
                    padding: 4,
                  }}
                  aria-label="Remove account"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
            <button className="fw-btn-ghost" style={{ color: COLORS.ink, border: `1px solid rgba(28,43,38,0.25)` }} onClick={addCategory}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Plus size={14} /> Add account
              </span>
            </button>
            <div
              className="fw-num"
              style={{ fontSize: 13, color: COLORS.inkSoft, alignSelf: "center" }}
            >
              Net worth {money(totalNetWorth)} · Monthly contributions{" "}
              {money(monthlyContribTotal)}
            </div>
          </div>
        </div>

        {/* LOCATION / COST OF LIVING */}
        <SectionHeading
          eyebrow="02 — Destination"
          title="Where you'll retire"
          desc="Pick a location and adjust the monthly cost of living to your standard. This sets your target — the number your portfolio needs to clear."
        />

        <div className="fw-card" style={{ padding: 20, marginTop: 18 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {Object.entries(LOCATION_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => selectLocation(key)}
                className="fw-badge"
                style={{
                  cursor: "pointer",
                  padding: "7px 13px",
                  fontSize: 12.5,
                  background: locationKey === key ? COLORS.gold : "transparent",
                  color: locationKey === key ? COLORS.bgDeep : COLORS.ink,
                  border: `1px solid ${locationKey === key ? COLORS.gold : "rgba(28,43,38,0.25)"}`,
                }}
              >
                <MapPin size={11} /> {preset.label}
              </button>
            ))}
          </div>

          <div
            style={{
              background: COLORS.surface2,
              borderRadius: 8,
              padding: 14,
              marginBottom: 18,
            }}
          >
            <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.inkSoft, marginBottom: 8 }}>
              Look up real numbers for a city
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "1 1 220px" }}>
                <Search size={14} color={COLORS.muted} />
                <input
                  className="fw-input"
                  style={{ background: "transparent", border: "none", padding: "4px 0" }}
                  placeholder="e.g. Cebu City, Philippines"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                />
              </div>
              {cityQuery.trim() && (
                <>
                  <LookupLink
                    label="Numbeo"
                    href={`https://www.numbeo.com/cost-of-living/in/${encodeURIComponent(
                      cityQuery.trim().replace(/\s+/g, "-")
                    )}`}
                  />
                  <LookupLink
                    label="Expatistan"
                    href={`https://www.expatistan.com/cost-of-living/${encodeURIComponent(
                      cityQuery.trim()
                    )}`}
                  />
                  <LookupLink
                    label="Google"
                    href={`https://www.google.com/search?q=${encodeURIComponent(
                      "monthly cost of living in " + cityQuery.trim() + " 2026"
                    )}`}
                  />
                </>
              )}
            </div>
            <p style={{ fontSize: 11.5, color: COLORS.inkSoft, marginTop: 8, lineHeight: 1.5 }}>
              There's no reliable free API that pulls live city data straight into
              the page, so this opens the real sites in a new tab — copy the
              numbers you find into the fields below.
            </p>
          </div>

          <div
            className="fw-grid-2"
            style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 28 }}
          >
            <div>
              {locationItems.map((it, idx) => (
                <div
                  key={idx}
                  className="fw-row-line"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "9px 0",
                    gap: 10,
                  }}
                >
                  <input
                    className="fw-input"
                    style={{ background: "transparent", border: "none", fontFamily: FONTS.body, padding: 0 }}
                    value={it.name}
                    onChange={(e) => updateLocationItem(idx, { name: e.target.value })}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: 4, width: 120 }}>
                    <span style={{ color: COLORS.muted, fontSize: 13 }}>$</span>
                    <NumberField
                      value={it.amount}
                      onChange={(n) => updateLocationItem(idx, { amount: n })}
                    />
                  </div>
                  <button
                    onClick={() =>
                      setLocationItems((items) => items.filter((_, i) => i !== idx))
                    }
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: COLORS.muted,
                      padding: 2,
                    }}
                    aria-label="Remove necessity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <button
                className="fw-btn-ghost"
                style={{ color: COLORS.ink, border: `1px solid rgba(28,43,38,0.25)`, marginTop: 10 }}
                onClick={() =>
                  setLocationItems((items) => [...items, { name: "New necessity", amount: 0 }])
                }
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Plus size={14} /> Add necessity
                </span>
              </button>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: 14,
                  fontWeight: 600,
                }}
              >
                <span>Monthly total</span>
                <span className="fw-num">{money(monthlyExpenses)}</span>
              </div>
            </div>

            <div
              style={{
                background: COLORS.surface2,
                borderRadius: 8,
                padding: 18,
              }}
            >
              <label style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.inkSoft }}>
                Withdrawal rate
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                <input
                  type="range"
                  min="2.5"
                  max="6"
                  step="0.1"
                  value={withdrawalRate}
                  onChange={(e) => setWithdrawalRate(parseFloat(e.target.value))}
                  style={{ flex: 1, accentColor: COLORS.gold }}
                />
                <span className="fw-num" style={{ fontWeight: 600 }}>
                  {withdrawalRate.toFixed(1)}%
                </span>
              </div>
              <p style={{ fontSize: 12, color: COLORS.inkSoft, marginTop: 6, lineHeight: 1.5 }}>
                Lower = more conservative (portfolio lasts longer). 4% is the
                common starting point.
              </p>

              <div className="fw-row-line" style={{ margin: "16px 0" }} />

              <label style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.inkSoft }}>
                Current age
              </label>
              <NumberField
                style={{ marginTop: 6 }}
                value={currentAge}
                onChange={(n) => setCurrentAge(n)}
              />

              <div className="fw-row-line" style={{ margin: "16px 0" }} />

              <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.inkSoft }}>
                Annual expenses
              </div>
              <div className="fw-num" style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
                {money(annualExpenses)}
              </div>

              <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: COLORS.inkSoft, marginTop: 12 }}>
                Your FI number
              </div>
              <div className="fw-num" style={{ fontSize: 24, fontWeight: 600, color: COLORS.coral, marginTop: 4 }}>
                {money(fiNumber)}
              </div>
            </div>
          </div>
        </div>

        {/* PROJECTION */}
        <SectionHeading
          eyebrow="03 — Projection"
          title="The path there"
          desc="Simulated month-by-month growth of your accounts at their current contribution and return rates, against your FI number."
        />

        <div className="fw-card" style={{ padding: "20px 12px 8px", marginTop: 18 }}>
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <AreaChart data={simulation.chartPoints} margin={{ top: 10, right: 18, bottom: 4, left: 4 }}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.gold} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.teal} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={COLORS.teal} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(28,43,38,0.10)" vertical={false} />
                <XAxis
                  dataKey="year"
                  tickFormatter={(y) => `Yr ${y}`}
                  stroke={COLORS.inkSoft}
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  stroke={COLORS.inkSoft}
                  fontSize={11}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  formatter={(v, name) => [money(v), name === "total" ? "Full portfolio" : "Accessible now"]}
                  labelFormatter={(y) => `Year ${y}`}
                  contentStyle={{ fontFamily: FONTS.body, fontSize: 12, borderRadius: 8 }}
                />
                {fiNumber > 0 && (
                  <ReferenceLine
                    y={fiNumber}
                    stroke={COLORS.coral}
                    strokeDasharray="4 4"
                    label={{ value: "FI number", fill: COLORS.coral, fontSize: 11, position: "insideTopLeft" }}
                  />
                )}
                <Area type="monotone" dataKey="total" stroke={COLORS.gold} fill="url(#totalGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="accessible" stroke={COLORS.teal} fill="url(#accGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div
            style={{
              display: "flex",
              gap: 24,
              padding: "14px 16px 20px",
              fontSize: 13,
              flexWrap: "wrap",
            }}
          >
            <LegendDot color={COLORS.gold} label="Full portfolio" />
            <LegendDot color={COLORS.teal} label="Accessible now" />
            <LegendDot color={COLORS.coral} label="FI number (target)" dashed />
          </div>
        </div>

        <div
          className="fw-grid-2"
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}
        >
          <ResultCard
            title="Full portfolio reaches FI"
            eta={monthsToYearsLabel(simulation.monthsToTotalFI)}
            ageAt={
              simulation.monthsToTotalFI !== null
                ? Math.floor(currentAge + simulation.monthsToTotalFI / 12)
                : null
            }
            accent={COLORS.gold}
          />
          <ResultCard
            title="Accessible-now funds reach FI"
            eta={monthsToYearsLabel(simulation.monthsToAccessibleFI)}
            ageAt={
              simulation.monthsToAccessibleFI !== null
                ? Math.floor(currentAge + simulation.monthsToAccessibleFI / 12)
                : null
            }
            accent={COLORS.teal}
          />
        </div>

        <p style={{ fontSize: 12, color: "rgba(247,241,228,0.45)", marginTop: 24, lineHeight: 1.6 }}>
          Estimates only — not financial advice. Cost-of-living figures are
          rough starting points; adjust every line to your own numbers. The
          "accessible now" scenario is a simplification: Roth IRA and MP2
          have partial-access nuances (contribution basis, 5-year tranches)
          not modeled account-by-account — toggle Access per account to match
          your real situation.
        </p>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, desc }) {
  return (
    <div style={{ marginTop: 44 }}>
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: 11,
          letterSpacing: "0.12em",
          color: COLORS.goldSoft,
          textTransform: "uppercase",
        }}
      >
        {eyebrow}
      </div>
      <h2
        style={{
          fontFamily: FONTS.display,
          fontWeight: 500,
          fontSize: 24,
          margin: "6px 0 4px",
        }}
      >
        {title}
      </h2>
      <p style={{ color: "rgba(247,241,228,0.6)", fontSize: 13.5, maxWidth: 560, lineHeight: 1.5 }}>
        {desc}
      </p>
    </div>
  );
}

function RunwayMeter({ label, sub, value, target, progress, eta, accentColor }) {
  return (
    <div
      style={{
        border: `1px solid rgba(247,241,228,0.14)`,
        borderRadius: 12,
        padding: 18,
        background: "rgba(247,241,228,0.03)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>{label}</div>
          <div style={{ fontSize: 11.5, color: "rgba(247,241,228,0.5)" }}>{sub}</div>
        </div>
        <div
          className="fw-num"
          style={{ fontSize: 13, color: accentColor, fontWeight: 600, whiteSpace: "nowrap" }}
        >
          {eta}
        </div>
      </div>

      <div
        style={{
          height: 8,
          borderRadius: 999,
          background: "rgba(247,241,228,0.1)",
          marginTop: 14,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: accentColor,
            borderRadius: 999,
            transition: "width 0.3s ease",
          }}
        />
      </div>
      <div
        className="fw-num"
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
          fontSize: 12.5,
          color: "rgba(247,241,228,0.7)",
        }}
      >
        <span>{money(value)}</span>
        <span>{target > 0 ? `${progress.toFixed(0)}% of ${money(target)}` : "Set a target below"}</span>
      </div>
    </div>
  );
}

function ResultCard({ title, eta, ageAt, accent }) {
  return (
    <div className="fw-card" style={{ padding: 18 }}>
      <div style={{ fontSize: 12.5, color: COLORS.inkSoft, fontWeight: 600 }}>{title}</div>
      <div className="fw-num" style={{ fontSize: 26, fontWeight: 600, color: accent, marginTop: 6 }}>
        {eta}
      </div>
      {ageAt !== null && (
        <div style={{ fontSize: 12.5, color: COLORS.inkSoft, marginTop: 4 }}>
          around age {ageAt}
        </div>
      )}
    </div>
  );
}

function LookupLink({ label, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fw-badge"
      style={{
        background: "transparent",
        border: `1px solid rgba(28,43,38,0.25)`,
        color: COLORS.ink,
        textDecoration: "none",
        cursor: "pointer",
      }}
    >
      {label} <ExternalLink size={11} />
    </a>
  );
}

function LegendDot({ color, label, dashed }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, color: COLORS.ink }}>
      <span
        style={{
          width: 14,
          height: dashed ? 0 : 8,
          borderRadius: dashed ? 0 : 999,
          background: dashed ? "transparent" : color,
          borderTop: dashed ? `2px dashed ${color}` : "none",
        }}
      />
      {label}
    </div>
  );
}
