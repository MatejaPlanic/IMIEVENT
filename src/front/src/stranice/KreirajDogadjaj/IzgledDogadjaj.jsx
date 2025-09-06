import Footer from "../../komponente/Footer";
import HederLogovan from "../../komponente/HederLogovan";
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDogadjaj } from "./DogadjajContext";
import "./IzgledDogadjaj.css";
import PrikazDogadjajMape from "./PrikazDogadjajMape";
import config from "../../config";
import Loader from "../../komponente/Loader";
// Helper za lep prikaz datuma/vremena
function toHHMM(t) {
  if (!t) return "";
  // Ako je ISO datetime ili string sa 'T'/'Z'/tz
  if (typeof t === "string" && (t.includes("T") || t.endsWith("Z") || t.includes("+"))) {
    const d = new Date(t);
    if (!isNaN(d)) {
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    }
  }
  // HH:MM ili HH:MM:SS(.sss)
  if (typeof t === "string") {
    const m = t.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2}(?:\.\d+)?)?$/);
    if (m) return `${m[1].padStart(2, "0")}:${m[2].padStart(2, "0")}`;
    // Fallback: split po :
    const parts = t.split(":");
    if (parts.length >= 2) {
      return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
    }
  }
  // Date objekat
  if (t instanceof Date && !isNaN(t)) {
    const hh = String(t.getHours()).padStart(2, "0");
    const mm = String(t.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }
  return "";
}

function formatDatumSesije(s) {
  if (!s) return "";

  const datumPoc = s.datumPocetka || s.DatumPocetka || s.pocetanDatum || "";
  const vremePoc = s.vremePocetka || s.VremePocetka || s.pocetnoVreme || "";
  const datumKraj = s.datumKraja || s.DatumKraja || s.krajnjiDatum || "";
  const vremeKraj = s.vremeKraja || s.VremeKraja || s.krajnjeVreme || "";

  if (!datumPoc) return "";

  const datPoc = new Date(datumPoc);
  const datKraj = datumKraj ? new Date(datumKraj) : datPoc;
  if (isNaN(datPoc)) return "";

  const danPoc = String(datPoc.getDate()).padStart(2, "0");
  const mesPoc = String(datPoc.getMonth() + 1).padStart(2, "0");
  const godPoc = datPoc.getFullYear();

  const danKraj = String(datKraj.getDate()).padStart(2, "0");
  const mesKraj = String(datKraj.getMonth() + 1).padStart(2, "0");
  const godKraj = datKraj.getFullYear();

  const tPoc = toHHMM(vremePoc);
  const tKraj = toHHMM(vremeKraj);

  if (!datumKraj || datPoc.toDateString() === datKraj.toDateString()) {
    let rez = `${danPoc}.${mesPoc}.${godPoc}.`;
    if (tPoc) rez += ` (${tPoc}`;
    if (tKraj) rez += ` - ${tKraj})`;
    else if (tPoc) rez += `)`;
    return rez;
  }

  let rez = `${danPoc}.${mesPoc}.${godPoc}.`;
  if (tPoc) rez += ` (${tPoc})`;
  rez += ` - ${danKraj}.${mesKraj}.${godKraj}.`;
  if (tKraj) rez += ` (${tKraj})`;

  return rez;
}


function mapFrontendToBackendMap(mapa) {
  if (!mapa) return null;
  return {
    Zone: mapa.zones || [],
    Pinovi: mapa.pins || [],
    Tipovi: mapa.pinTypes || [],
    Centar: mapa.centar || [],
    Zoom: mapa.zoom || 15,
  };
}

export default function IzgledDogadjaj() {
  const [prikaziPopup, setPrikaziPopup] = useState(false);
  const [selektovanaUsluga, setSelektovanaUsluga] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInput = useRef();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { dogadjaj, setDogadjaj } = useDogadjaj();

  const openImageModal = (slika) => {
    setSelectedImage(slika);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  function todayString() {
    const d = new Date();
    return d.toISOString().split("T")[0];
  }

  function base64ToFile(base64String, filename) {
    const arr = base64String.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append(
        "dogadjaj",
        JSON.stringify({
          ...dogadjaj,
          Mapa: mapFrontendToBackendMap(dogadjaj.Mapa),
          Slike: undefined,
          Usluge: dogadjaj.Usluge?.map((usl) => ({
            ...usl,
            izabraniPaket: Array.isArray(usl.izabraniPaket)
              ? usl.izabraniPaket.flat()
              : [usl.izabraniPaket],
          })),
        })
      );
      dogadjaj.Slike?.forEach((slika, i) => {
        const isFullBase64 = slika.startsWith("data:");
        const fullBase64 = isFullBase64 ? slika : `data:image/jpeg;base64,${slika}`;
        const file = base64ToFile(fullBase64, `slika${i}.jpg`);
        formData.append("slike", file);
      });
      const res = await fetch(`${config.baseURL}/api/PrimajDogadjaj`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: formData,
      });

      if (!res.ok) {
        alert("Greška pri čuvanju događaja.");
      }
      const noviId = await res.text();

      await fetch(`${config.baseURL}/api/Aktivnost`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          Tip: "Kreiranje Dogadjaja",
          Aktinovst: `Kreirali ste događaj: ${dogadjaj.Naziv}`,
          datum: todayString(),
        }),
      });

      const preview = {
        Id: noviId,
        Kategorija: dogadjaj.Kategorija,
        Naziv: dogadjaj.Naziv,
        Sesije: dogadjaj.Sesije,
        Lokacija: dogadjaj.Lokacija,
        Karte: dogadjaj.Karte,
        Slike: dogadjaj.Slike,
      };

      const res2 = await fetch(`${config.baseURL}/api/DodajDatume/Novi`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preview),
      });

      if (!res2.ok) {
        alert("DOGADJAJ NIJE SACUVAN LEPO");
        return;
      }

      setDogadjaj({});
      navigate("/pocetna");
    } catch (err) {
      console.log("GRESKAA", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-root">
      <HederLogovan />
      <div className="sadrzaj">
        {loading && (
          <div style={{ display: 'grid', placeItems: 'center', minHeight: '40vh' }}>
            <Loader text="Čuvanje događaja…" />
          </div>
        )}
        <div id="izlged-dogadjajbg">
          <div id="izlged-content">
            <div id="izgled-title-row">
              <button id="izgled-back" onClick={() => navigate(-1)}>
                &larr;
              </button>
              <h1 id="izgled-title">Kreiraj svoj događaj</h1>
            </div>

            <div className="event-preview-section">
              <label className="event-preview-label">Naziv događaja:</label>
              <p>{dogadjaj.Naziv || "Nije uneto"}</p>
            </div>

            {/* -------- NOVI PRIKAZ KATEGORIJA -------- */}
            <div className="event-preview-section">
              <label className="event-preview-label">Kategorije:</label>
              {dogadjaj.Kategorija && dogadjaj.Kategorija.length > 0 ? (
                <div className="event-preview-chips">
                  {dogadjaj.Kategorija.map((kat, idx) => (
                    <span className="event-chip" key={idx}>
                      {kat}
                    </span>
                  ))}
                </div>
              ) : (
                <p>Nije uneto</p>
              )}
            </div>
            {/* ----------------------------------------- */}

            <div className="event-preview-section">
              <label className="event-preview-label">Lokacija:</label>
              <p>{dogadjaj.Lokacija || "Nije uneto"}</p>
            </div>

            <div className="event-preview-section">
              <label className="event-preview-label">Opis:</label>
              <p>{dogadjaj.Opis || "Nije uneto"}</p>
            </div>

            {dogadjaj.Slike && dogadjaj.Slike.length > 0 && (
              <div className="event-preview-section">
                <label className="event-preview-label">Slike:</label>
                <div className="event-preview-gallery">
                  {dogadjaj.Slike.map((slika, i) => (
                    <img
                      key={i}
                      src={`data:image/jpeg;base64,${slika}`}
                      alt={`Slika ${i + 1}`}
                      className="event-preview-image"
                      onClick={() => openImageModal(`data:image/jpeg;base64,${slika}`)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Glavne sesije */}
            <div className="event-preview-section">
              <label className="event-preview-label">Sesije:</label>
              {dogadjaj.Sesije && dogadjaj.Sesije.length > 0 ? (
                <ul className="event-preview-sessions">
                  {dogadjaj.Sesije.map((sesija, i) => (
                    <li key={i}>{formatDatumSesije(sesija)}</li>
                  ))}
                </ul>
              ) : (
                <p>Nema unetih sesija.</p>
              )}
            </div>

            {/* KARTE PRIKAZ */}
            {dogadjaj.Karte && dogadjaj.Karte.length > 0 && (
              <div className="event-preview-section">
                <label className="event-preview-label">Karte:</label>
                <div className="event-preview-tickets">
                  {dogadjaj.Karte.map((karta, idx) => (
                    <div className="event-ticket-card" key={idx}>
                      <div style={{ fontWeight: 600 }}>
                        {karta.besplatna
                          ? "Besplatna karta"
                          : `${karta.naziv} – ${karta.cena} RSD`}
                      </div>
                      {karta.sesije && karta.sesije.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                          {karta.sesije.map((s, j) => (
                            <span
                              key={j}
                              style={{
                                background: "#eaf0fd",
                                borderRadius: 7,
                                padding: "2.5px 9px",
                                fontSize: 14,
                                marginTop: 4,
                              }}
                            >
                              {formatDatumSesije(s)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Usluge */}
            {dogadjaj.Usluge && dogadjaj.Usluge.length > 0 && (
              <div className="event-preview-section">
                <label className="event-preview-label">Usluge:</label>
                <div className="event-preview-services">
                  {dogadjaj.Usluge.map((usluga, i) => (
                    <div
                      className="event-service-card"
                      key={i}
                      onClick={() => {

                        setSelektovanaUsluga(usluga);

                        setPrikaziPopup(true);
                      }}
                    >
                      {usluga?.slike && usluga.slike.length > 0 ? (
                        <img
                          className="event-preview-image"
                          src={`data:image/jpeg;base64,${usluga.slike[0]}`}
                          alt={usluga?.naziv || "Usluga"}
                        />
                      ) : (
                        <div className="placeholder-image">Nema slike</div>
                      )}
                      <div className="event-service-info">
                        <h4>{usluga?.naziv}</h4>
                        <p>Lokacija: {usluga?.lokacija}</p>
                        {usluga?.izabraniPaket && (
                          <p>
                            Paket: {usluga?.izabraniPaket?.nazivUsluge} - {usluga?.izabraniPaket?.cenaUsluge} RSD
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* NOVI PRIKAZ PODDOGADJAJA  */}
            {dogadjaj.PodDogadjaji && dogadjaj.PodDogadjaji.length > 0 && (
              <div className="event-preview-section">
                <label className="event-preview-label">Poddogađaji:</label>
                <div className="event-preview-services">
                  {dogadjaj.PodDogadjaji.map((pod, i) => (
                    <div key={i} className="event-service-card">
                      {pod.slika && (
                        <img
                          className="event-preview-image"
                          src={pod.slika || ""}
                          alt={pod.naziv || "Poddogađaj"}
                        />
                      )}
                      <div className="event-service-info">
                        <h4>{pod.naziv || ""}</h4>
                        <p>Opis: {pod.opis || "Nije uneto"}</p>
                        {pod.sesije && pod.sesije.length > 0 && (
                          <div className="event-preview-sessions-pod">
                            <p>Sesije:</p>
                            <ul className="event-preview-sessions-ul">
                              {pod.sesije.map((sesija, j) => (
                                <li key={j}>{formatDatumSesije(sesija)}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* PRIKAZ DOGADJAJ MAPE (READONLY) */}
            {dogadjaj.Mapa && (
              <div className="event-preview-section">
                <label className="event-preview-label">Mapa događaja:</label>
                <PrikazDogadjajMape mapa={dogadjaj.Mapa} />
              </div>
            )}

            <div className="event-preview-action">
              <button
                type="button"
                className="event-preview-submit"
                disabled={loading}
                onClick={handleSave}
              >
                {loading ? "Čuvam..." : "Sačuvaj i završi"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {prikaziPopup && selektovanaUsluga && (
        <div className="modal-bg" onClick={() => setPrikaziPopup(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{selektovanaUsluga.naziv}</h2>
            <img
              src={`data:image/jpeg;base64,${selektovanaUsluga.slike[0]}`}
              alt="Usluga"
              style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 10 }}
            />
            <p>
              <b>Lokacija:</b> {selektovanaUsluga.lokacija}
            </p>
            {selektovanaUsluga.opis && <p>
              <b>Opis:</b> {selektovanaUsluga.opis}
            </p>}
            <div className="paketiUsluge">
              {selektovanaUsluga.izabraniPaket && selektovanaUsluga?.izabraniPaket?.map((paket) => (
                <div className="paketic">
                  <p>
                    <b>Paket:</b> {paket.nazivUsluge}
                  </p>
                  <p>
                    <b>Cena:</b> {paket.cenaUsluge} RSD
                  </p>
                  <p>
                    <b>Način naplate:</b> {paket.nacinNaplacivanja}
                  </p>
                </div>
              ))}
            </div>
            <button onClick={() => setPrikaziPopup(false)} style={{ marginTop: 15 }}>
              Zatvori
            </button>
          </div>
        </div>
      )}
      {/* Modal za prikaz uvećane slike */}
      {selectedImage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1001,
          }}
          onClick={closeImageModal}
        >
          <img
            src={selectedImage}
            alt="Uvećana slika"
            style={{ maxWidth: "90%", maxHeight: "90%", objectFit: "contain" }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      <Footer />
    </div>
  );
}