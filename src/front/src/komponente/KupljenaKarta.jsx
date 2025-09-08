import React, { useState, useRef, useEffect } from "react";
import "./KupljenaKarta.css";
import kartaSlika from "./arsenal.jpg";
import config from "../config";
import { FiMaximize, FiMinimize, FiBookOpen } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
const KupljenaKarta = ({
  id,
  idDogadjaja,
  lokacijaDogadjaja,
  nazivKarte,
  narudzbenica,
  SlikaDogadjaja, // koristimo samo za prikaz
  nazivDogadjaja,
  sesije, // [{ datumPocetka, vremePocetka, datumKraja, vremeKraja }]
  qrCode, // preporuka: data:image/png;base64,...
  username, // opcionalno; ako ne pošalješ, backend će uzeti iz tokena/email-a
}) => {
  const navigate = useNavigate();
  const [zoomData, setZoomData] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isEmailing, setIsEmailing] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ msg: "", type: "" }); // <- ovde pišemo poruku
  const cardRef = useRef(null);
  const [resOpen, setResOpen] = useState(false);
  const [resData, setResData] = useState([]); // List<MojeKarteVracanje>
  const [resLoading, setResLoading] = useState(false);
  const [resErr, setResErr] = useState("");
  const rsd = (n) => `${(Number(n) || 0).toLocaleString("sr-RS")} RSD`;
  const token =
    localStorage.getItem("token") || localStorage.getItem("token") || "";

  // ===== Helpers =====
  const sanitize = (v) =>
    (v || "karta").toString().replace(/[\\/:"*?<>|]+/g, "_");

  // NOVO:
  const openResources = async (e) => {
    e?.stopPropagation?.();
    if (!token) return alert("Niste ulogovani.");

    setResOpen(true);
    setResLoading(true);
    setResErr("");
    setResData([]);

    try {
      const res = await fetch(`${config.baseURL}/api/VratiKarte/Rezervisane`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        // >>> Akcija ima [FromBody] string idKarte → pošalji JSON string <<<
        body: JSON.stringify(id),
      });

      if (!res.ok)
        throw new Error(await res.text().catch(() => `HTTP ${res.status}`));
      const data = await res.json();
      setResData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setResErr("Ne postoje dostupni resursi za ovu kartu.");
    } finally {
      setResLoading(false);
    }
  };

  const saveBlobAs = async (res, filename) => {
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const buildPreviewPayload = () => {
    const s0 = (Array.isArray(sesije) && sesije[0]) || {};
    const startDate = (s0?.datumPocetka || "").toString();
    const endDate = (s0?.datumKraja || startDate).toString();
    const startTime = (s0?.vremePocetka || "").toString();
    const endTime = (s0?.vremeKraja || "").toString();

    return {
      id: id || "",
      nazivDogadjaja: nazivDogadjaja || "",
      lokacijaDogadjaja: lokacijaDogadjaja || "",
      nazivKarte: nazivKarte || "",
      username: username || "", // optionalno, backend ima fallback
      narudzbenica: narudzbenica || "",
      idDogadjaja: idDogadjaja || "",
      qrCode: qrCode || "",
      sesije: [
        {
          datumPocetka: startDate,
          vremePocetka: startTime,
          datumKraja: endDate,
          vremeKraja: endTime,
        },
      ],
    };
  };

  // ===== Actions =====
  const handleZoom = () => {
    const rect = cardRef.current.getBoundingClientRect();
    setZoomData({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  };

  const handleClose = () => {
    setZoomData(null);
    setFlipped(false);
    setEmailStatus({ msg: "", type: "" });
  };

  // Zaključaj skrol stranice dok je popup otvoren, da ostane uvek centriran
  useEffect(() => {
    if (zoomData) {
      const prev = document.body.style.overflow;
      document.body.dataset.prevOverflow = prev;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = document.body.dataset.prevOverflow || "";
        delete document.body.dataset.prevOverflow;
      };
    }
  }, [zoomData]);

  // Download: koristi preview (uvek radi), pa po želji fallback na stampaj/{narudzbenica}
  const handleDownloadPdf = async (e) => {
    e?.stopPropagation?.();
    if (!token) return alert("Niste ulogovani.");
    setIsDownloading(true);
    try {
      // 1) PREVIEW (radi bez baze)
      try {
        const payload = buildPreviewPayload();
        const res = await fetch(
          `${config.baseURL}/api/KupljenaKartaPdfKontroler/preview`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );
        if (!res.ok) throw new Error(await res.text());
        await saveBlobAs(res, `karta_${sanitize(narudzbenica || id)}.pdf`);
        return;
      } catch (_err) {
        console.warn(
          "Preview nije uspeo, pokušavam stampaj/{narudzbenica}",
          _err
        );
      }

      // 2) Opcioni fallback (ako baš želiš kroz bazu)
      if (!narudzbenica)
        throw new Error("Nema narudžbenice za stampaj/{value}.");
      const res2 = await fetch(
        `${
          config.baseURL
        }/api/KupljenaKartaPdfKontroler/stampaj/${encodeURIComponent(
          narudzbenica
        )}`,
        { method: "GET", headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res2.ok) {
        const txt = await res2.text().catch(() => "");
        throw new Error(txt || `Greška HTTP ${res2.status}`);
      }
      await saveBlobAs(res2, `karta_${sanitize(narudzbenica)}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Došlo je do greške pri preuzimanju PDF-a.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Email: ide samo na posalji-sebi-preview (bez 404 u konzoli)
  const handleSendEmail = async (e) => {
    e?.stopPropagation?.();
    if (!token) return alert("Niste ulogovani.");
    setIsEmailing(true);
    setEmailStatus({ msg: "", type: "" });

    try {
      const payload = buildPreviewPayload();
      const res = await fetch(
        `${config.baseURL}/api/KupljenaKartaPdfKontroler/posalji-sebi-preview`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `Greška HTTP ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      // ✔️ Bez alert-a — samo poruka ispod
      setEmailStatus({
        msg: `Email je poslat na vaš email${
          data?.to ? ` (${data.to})` : ""
        }. Proverite SPAM ako ne vidite mejl.`,
        type: "success",
      });
    } catch (err) {
      console.error(err);
      // I grešku prikazujemo ispod, umesto alert-a
      setEmailStatus({
        msg: "Došlo je do greške pri slanju emaila.",
        type: "error",
      });
    } finally {
      setIsEmailing(false);
    }
  };

  // ===== UI =====
  const truncateText = (val, max = 10) => {
    const s = (val ?? '').toString();
    return s.length > max ? s.slice(0, max) + '...' : s;
  };

  const CardContent = ({ truncate = false }) => (
    <div className="event-pass">
      <div
        className="event-pass-image"
        style={{
          backgroundImage: `url(${
            SlikaDogadjaja !== "" ? SlikaDogadjaja : kartaSlika
          })`,
        }}
      >
        {/* zadržavamo img radi fallback-a/SEO, ali ga vizuelno ne prikazujemo */}
        <img
          src={SlikaDogadjaja !== "" ? SlikaDogadjaja : kartaSlika}
          alt={nazivDogadjaja || "Dogadjaj"}
          aria-hidden="true"
        />
      </div>
      <div className="event-pass-info">
        <h2 className="event-pass-title">EVENT PASS</h2>
        <div className="event-pass-details">
          <div>
            <p className="label">{truncate ? truncateText('Event') : 'Event'}</p>
            <p className="value">{truncate ? truncateText(nazivDogadjaja) : (nazivDogadjaja ?? '')}</p>
          </div>
          <div>
            <p className="label">{truncate ? truncateText('Location') : 'Location'}</p>
            <p className="value">{truncate ? truncateText(lokacijaDogadjaja) : (lokacijaDogadjaja ?? '')}</p>
          </div>
          <div>
            <p className="label">{truncate ? truncateText('Start Date') : 'Start Date'}</p>
            <p className="value">{truncate ? truncateText(sesije?.[0]?.datumPocetka) : (sesije?.[0]?.datumPocetka ?? '')}</p>
          </div>
          <div>
            <p className="label">{truncate ? truncateText('End Date') : 'End Date'}</p>
            <p className="value">{truncate ? truncateText(sesije?.[0]?.datumKraja) : (sesije?.[0]?.datumKraja ?? '')}</p>
          </div>
          <div>
            <p className="label">{truncate ? truncateText('Name') : 'Name'}</p>
            <p className="value">{truncate ? truncateText(nazivKarte) : (nazivKarte ?? '')}</p>
          </div>
          <div>
            <p className="label">{truncate ? truncateText('Order #') : 'Order #'}</p>
            <p className="value">{truncate ? truncateText(narudzbenica) : (narudzbenica ?? '')}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const BackContent = () => (
    <div className="flip-back" onClick={(e) => e.stopPropagation()}>
      <div className="iznad">
        <div className="back-left">
          <h2>QR Kod za vašu kartu</h2>
          <p>Skenirajte kod na ulazu</p>
        </div>
        <div className="back-right">
          {qrCode ? (
            <img className="qr-img" src={qrCode} alt="QR Karta" />
          ) : (
            <p>Učitavanje...</p>
          )}
        </div>
      </div>

      <div className="back-bottom">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setFlipped(false);
          }}
        >
          ⬅ Nazad
        </button>
        <button
          onClick={handleSendEmail}
          disabled={isEmailing}
          aria-busy={isEmailing}
          title="Pošalji PDF ulaznicu na email"
        >
          {isEmailing ? "Slanje…" : "Email"}
        </button>
        <button
          onClick={handleDownloadPdf}
          disabled={isDownloading}
          aria-busy={isDownloading}
          title="Preuzmi PDF ulaznicu"
        >
          {isDownloading ? "Preuzimanje…" : "Preuzmi"}
        </button>
      </div>

      {/* poruka ispod dugmića */}
      <div
        aria-live="polite"
        role="status"
        style={{
          marginTop: 10,
          fontSize: 13.5,
          color: emailStatus.type === "error" ? "#B91C1C" : "#166534",
          minHeight: 18,
        }}
      >
        {emailStatus.msg}
      </div>

      {/* NOVO dugme u donjem desnom uglu */}
      <button
        className="show-resources-btn"
        title="Prikaži resurse za događaj"
        onClick={openResources}
      >
        <FiBookOpen className="sr-icon" />
        Prikaži resurse
      </button>
    </div>
  );

  return (
    <>
      {/* Originalna mala karta */}
      <div ref={cardRef} className="event-pass">
        <button className="corner-btn" onClick={handleZoom} title="Uvećaj">
          <FiMaximize size={18} />
        </button>
        <CardContent truncate />
      </div>

      {/* Popup */}
      {zoomData && (
        <div className="popup-overlay" onClick={handleClose}>
          <div
            className="zoomed-card"
            style={{
              top: zoomData.top,
              left: zoomData.left,
              width: zoomData.width,
              height: zoomData.height,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="zoomed-inner">
              <div className="flip-container">
                <div className={`flip-card ${flipped ? "flipped" : ""}`}>
                  <div className="flip-front">
                    <CardContent />
                    <div className="Ispod">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFlipped(true);
                        }}
                      >
                        Pogledaj detalje
                      </button>
                    </div>
                  </div>
                  <BackContent />
                </div>
              </div>
              <button
                className="close-btn-karte"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClose();
                }}
              >
                <FiMinimize size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
      {resOpen && (
        <div className="res-modal-overlay" onClick={() => setResOpen(false)}>
          <div className="res-modal" onClick={(e) => e.stopPropagation()}>
            <div className="res-modal-header">
              <h3>Resursi za kartu</h3>
              <button
                className="res-close"
                onClick={() => setResOpen(false)}
                aria-label="Zatvori"
              >
                ×
              </button>
            </div>

            {resLoading && <div className="res-loader">Učitavanje…</div>}
            {!resLoading && resErr && <div className="res-error">{resErr}</div>}

            {!resLoading && !resErr && (
              <div className="res-grid">
                {resData.length === 0 && (
                  <div className="res-empty">
                    Nema rezervisanih usluga za ovu kartu.
                  </div>
                )}

                {resData.map((r, i) => (
                  <div
                    className="res-card"
                    key={i}
                    onClick={() => navigate(`/usluga/${r.id}`)}
                  >
                    <div className="res-img-wrap">
                      {r.slika ? (
                        <img
                          src={r.slika}
                          alt={r.nazivRezervisane || "Usluga"}
                        />
                      ) : (
                        <div className="res-img-placeholder">Bez slike</div>
                      )}
                    </div>
                    <div className="res-body">
                      <h4 className="res-title">
                        {r.nazivRezervisane || "Usluga"}
                      </h4>
                      {r.opisRezervisane && (
                        <p className="res-desc">{r.opisRezervisane}</p>
                      )}

                      <div className="res-pill">
                        <span className="pill-name">
                          {r.nazivNaplacena || "-"}
                        </span>
                        <span className="pill-dot">•</span>
                        <span className="pill-price">
                          {rsd(r.cenaNaplacena)}
                        </span>
                        {r.nacinNaplacivanja && (
                          <>
                            <span className="pill-dot">•</span>
                            <span className="pill-pay">
                              {r.nacinNaplacivanja}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default KupljenaKarta;
