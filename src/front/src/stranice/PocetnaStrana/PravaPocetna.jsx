import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import config from "../../config";
import "./PocetnaNova.css";
export default function PravaPocetna() {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const [isOrganizator, setIsOrganizator] = useState(false);
  const [isSmall, setIsSmall] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia && window.matchMedia('(max-width: 480px)').matches;
  });

  useEffect(() => {
    // Parse JWT to determine if user is an organizer
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const payload = JSON.parse(jsonPayload);
      const roleKeys = [
        "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
        "role",
        "roles",
      ];
      let org = false;
      for (const k of roleKeys) {
        const v = payload?.[k];
        if (!v) continue;
        if (Array.isArray(v)) org = v.includes("Organizator");
        else if (typeof v === "string") org = v === "Organizator";
        if (org) break;
      }
      setIsOrganizator(org);
    } catch {
      // ignore decode errors
    }
  }, []);

  // Responsive: track <= 480px to simplify cards on tiny screens
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(max-width: 480px)');
    const handler = (e) => setIsSmall(e.matches);
    // add listener (with fallback for older browsers)
    try { mql.addEventListener('change', handler); } catch { mql.addListener(handler); }
    setIsSmall(mql.matches);
    return () => { try { mql.removeEventListener('change', handler); } catch { mql.removeListener(handler); } };
  }, []);


  return (
    <div id="pocetna-prava" style={styles.page}>
      <HederLogovan />

      <main style={{
        ...styles.main,
        ...(isSmall ? { padding: '24px 14px' } : {}),
      }}>
        <section style={styles.hero}>
          <h1 style={{...styles.title, ...(isSmall ? { fontSize: 28 } : {})}}>Dobrodošli 👋</h1>
          <p style={{...styles.subtitle, ...(isSmall ? { fontSize: 14, marginTop: 6 } : {})}}>Brz pristup najčešćim akcijama</p>
        </section>

        <section style={{
          ...styles.grid,
          ...(isSmall ? { gridTemplateColumns: '1fr', gap: 12 } : {}),
        }}>
          {isOrganizator && (
            <button
              style={{
                ...styles.card,
                ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
                ...(hovered === "kreiraj" ? styles.cardHover : {}),
                ...styles.card1,
              }}
              onMouseEnter={() => setHovered("kreiraj")}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered("kreiraj")}
              onBlur={() => setHovered(null)}
              onClick={() => navigate("/kreiraj-dogadjaj")}
            >
              <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
                <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>🎉</span>
                <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Kreiraj događaj</h3>
              </div>
              <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
                Postavi naziv, vreme, lokaciju, zone i cene karata. Objavi kada
                bude spreman.
              </p>
              <div style={styles.cardHint}>Akcija: započni kreiranje</div>
            </button>
          )}

      <button
            style={{
              ...styles.card,
        ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
              ...(hovered === "dogadjaji" ? styles.cardHover : {}),
              ...styles.card2,
            }}
            onMouseEnter={() => setHovered("dogadjaji")}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered("dogadjaji")}
            onBlur={() => setHovered(null)}
            onClick={() => navigate("/dogadjaji")}
          >
            <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
              <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>🎟️</span>
              <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Pogledaj događaje</h3>
            </div>
            <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
              Pregledaj sve događaje, uređuj detalje, karte i pod-događaje.
            </p>
            <div style={styles.cardHint}>Akcija: otvori listu događaja</div>
          </button>

      <button
            style={{
              ...styles.card,
        ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
              ...(hovered === "profil" ? styles.cardHover : {}),
              ...styles.card3,
            }}
            onMouseEnter={() => setHovered("profil")}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered("profil")}
            onBlur={() => setHovered(null)}
            onClick={() => navigate("/profil")}
          >
            <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
              <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>👤</span>
              <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Moj profil</h3>
            </div>
            <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
              Ažuriraj podatke, lozinku i sliku profila. Pogledaj statistiku
              naloga.
            </p>
            <div style={styles.cardHint}>Akcija: uredi profil</div>
          </button>

          {isOrganizator && (
      <button
              style={{
                ...styles.card,
        ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
                ...(hovered === "usluge" ? styles.cardHover : {}),
                ...styles.card4,
              }}
              onMouseEnter={() => setHovered("usluge")}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered("usluge")}
              onBlur={() => setHovered(null)}
              onClick={() => navigate("/usluge")}
            >
              <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
                <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>🛠️</span>
                <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Kreiraj uslugu</h3>
              </div>
              <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
                Dodaj novu uslugu sa opisom i cenama koje nudiš organizatorima.
              </p>
              <div style={styles.cardHint}>Akcija: dodaj uslugu</div>
            </button>
          )}

      <button
            style={{
              ...styles.card,
        ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
              ...(hovered === "sve-usluge" ? styles.cardHover : {}),
              ...styles.card5,
            }}
            onMouseEnter={() => setHovered("sve-usluge")}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered("sve-usluge")}
            onBlur={() => setHovered(null)}
            onClick={() => navigate("/sve-usluge")}
          >
            <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
              <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>🧾</span>
              <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Pogledaj usluge</h3>
            </div>
            <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
              Pregled svih usluga koje se mogu unajmiti u kreiranju događaja.
            </p>
            <div style={styles.cardHint}>Akcija: otvori listu usluga </div>
          </button>

          {isOrganizator ? (
      <button
              style={{
                ...styles.card,
        ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
                ...(hovered === "aktivnost" ? styles.cardHover : {}),
                ...styles.card6,
              }}
              onMouseEnter={() => setHovered("aktivnost")}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered("aktivnost")}
              onBlur={() => setHovered(null)}
              onClick={() => navigate("/vasi-dogadjaji")}
            >
              <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
                <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>📝</span>
                <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Pogledaj svoje resurse</h3>
              </div>
              <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
                Pogledaj sve događaje, usluge koje si kreirao, kao i aktivnosti i
                događaje za koje si kupio karte.
              </p>
              <div style={styles.cardHint}>Akcija: pogledaj svoje resurse</div>
            </button>
          ) : (
      <button
              style={{
                ...styles.card,
        ...(isSmall ? { padding: '18px 16px', fontSize: 17, minHeight: 'unset' } : {}),
                ...(hovered === "kalendar" ? styles.cardHover : {}),
                ...styles.card6,
              }}
              onMouseEnter={() => setHovered("kalendar")}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered("kalendar")}
              onBlur={() => setHovered(null)}
              onClick={() => navigate("/kalendar")}
            >
              <div style={{...styles.cardHead, ...(isSmall ? { marginBottom: 4 } : {})}}>
                <span style={{...styles.emoji, ...(isSmall ? { fontSize: 24 } : {})}}>📅</span>
                <h3 style={{...styles.cardTitle, ...(isSmall ? { fontSize: 18 } : {})}}>Kalendar događaja</h3>
              </div>
              <p style={isSmall ? { display: 'none' } : styles.cardDesc}>
                Pregledaj događaje po datumima i pronađi šta te zanima.
              </p>
              <div style={styles.cardHint}>Akcija: otvori kalendar</div>
            </button>
          )}
        </section>

        {/* CTA: Interesovanja */}
        <section style={styles.cta}>
          <div style={styles.ctaText}>
            <span style={{fontWeight: 800}}>Prilagodite prikaz događaja</span> vašim interesovanjima.
          </div>
          <button
            style={styles.ctaBtn}
            onClick={() => navigate("/interesovanja")}
          >
            Uredite interesovanja
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    minHeight: "100vh",
    flexDirection: "column",
    color: "#0e1a2b",
    // 4-ugla gradient: zlato gore desno + dole levo; plava gore levo + dole desno
    background:
      "radial-gradient(1500px 1000px at 100% 0%, rgba(55, 101, 170, 0.5), transparent 60%)," +
      "radial-gradient(1500px 1000px at 0% 100%, rgba(55, 101, 170, 0.5), transparent 60%)," +
      "radial-gradient(1500px 1000px at 0% 0%, rgba(95, 231, 255, 0.49), transparent 60%)," +
      "radial-gradient(1500px 1000px at 100% 100%,  rgba(95, 231, 255, 0.49), transparent 60%)," +
      "linear-gradient(135deg, #fbfbff, #eef3ff)",
  },
  main: {
    flex: 1,
    width: "100%",
    maxWidth: 1100,
    margin: "0 auto",
    padding: "40px 20px",
  },
  hero: { textAlign: "center", margin: "10px 0 20px" },
  title: { fontSize: 36, margin: 0, color: "#233454" },
  subtitle: { color: "#51658c", marginTop: 8, fontWeight: 500 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 20,
    marginTop: 24,
  },
  cta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 26,
    padding: "16px 18px",
    borderRadius: 14,
    background: "linear-gradient(135deg, #fff7d6ab, #e5f1ffab)",
    border: "1px solid #e8eefc",
    boxShadow: "0 8px 22px rgba(41,72,122,.12)",
  },
  ctaText: { color: "#253555", fontSize: 16 },
  ctaBtn: {
    background: "#2a4d85",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: 10,
    fontWeight: 800,
    boxShadow: "0 8px 16px rgba(42,77,133,.3)",
    cursor: "pointer",
  },
  cardHover: {
    background: "linear-gradient(135deg, #d3ad456c, #2b76d865)",
    border: "1px solid #bed3ff",
    boxShadow: "0 14px 34px rgba(41, 72, 122, 0.22)",
  },
  card: {
    background: "linear-gradient(135deg, #b4ec313b, #64d3ff41)",
    color: "#22324f",
    border: "1px solid #cfe0ff",
    borderRadius: 18,
    padding: "26px 26px",
    textAlign: "left",
    fontSize: 19,
    minHeight: 180,
    cursor: "pointer",
    position: "relative",
    boxShadow: "0 10px 26px rgba(41, 72, 122, 0.14)",
    transition:
      "transform .12s ease, background .25s ease, border-color .25s ease, box-shadow .25s ease",
  },
  cardHead: { display: "flex", alignItems: "center", gap: 12, marginBottom: 8 },
  emoji: { fontSize: 30, lineHeight: 1 },
  cardTitle: { margin: 0, fontSize: 24, fontWeight: 800, color: "#1f2e4a" },
  cardDesc: {
    margin: "8px 0 16px",
    color: "#425a86",
    fontSize: 16,
    lineHeight: 1.5,
  },
  cardHint: { color: "#6486bc", fontWeight: 600, fontSize: 13 },
};
