import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import HederLogovan from "../../komponente/HederLogovan";
import Loader, { CenteredLoader } from "../../komponente/Loader";
import Footer from "../../komponente/Footer";
import { MapContainer, TileLayer, Polygon, Marker, Popup, ZoomControl } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./DogadjajKlik.css";
import config from "../../config"
import profilslika from "./profil.png"
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const TABOVI = [
  "O događaju",
  "Mapa",
  "Karte",
  "Galerija",
  "Resursi",
  "O organizatoru",
];

function todayString() {
  const d = new Date();
  return d.toISOString().split("T")[0];
}

function formatDatum(dt) {
  if (!dt) return "";
  return new Date(dt).toLocaleDateString("sr-Latn-RS", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
function formatVreme(vreme) {
  if (!vreme) return "";
  if (String(vreme).length > 5) return String(vreme).substring(0, 5);
  return vreme;
}
function sesijePeriod(sesije) {
  if (!sesije?.length) return "";
  const datumi = sesije.map((s) => new Date(s.datumPocetka));
  const min = new Date(Math.min(...datumi));
  const max = new Date(Math.max(...datumi));
  if (min.getTime() === max.getTime()) return formatDatum(min);
  return `${formatDatum(min)} - ${formatDatum(max)}`;
}
function minCenaKarta(karte) {
  if (!karte?.length) return null;
  return Math.min(...karte.map((k) => +k.cena || 0));
}

export default function DogadjajKlik() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [dogadjaj, setDogadjaj] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null); 
  const [showModal, setShowModal] = useState(false);
  const openImageModal = (imageSrc) => {
    setSelectedImage(imageSrc);
    setShowModal(true);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
    setShowModal(false);
  };
  useEffect(() => {
    if (!id) return;
    const ac = new AbortController();
    let mounted = true;

    (async () => {
      try {
        const res = await fetch(`${config.baseURL}/api/VratiDogadjajId/${id}`, {
          signal: ac.signal,
        });
        const data = await res.json();
        if (!mounted) return;
        setDogadjaj(data);
        setLoading(false);

        // ne čekamo – ali i ovo zaštitimo od tokena koji može nestati
  const token = localStorage.getItem("token");
        if (token) {
          fetch(`${config.baseURL}/api/Aktivnost`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              Tip: "Pregled",
              Aktinovst: `Pogledali ste detalje događaja: ${data.naziv}`,
              datum: todayString(),
            }),
          }).catch(() => {});
        }
      } catch (e) {
        if (e.name !== "AbortError") {
          if (mounted) setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      ac.abort();
    };
  }, [id]);


  if (loading)
    return (
      <>
        <HederLogovan />
        <div className="main-1200"><div className="tab-sadrzaj"><CenteredLoader text="Učitavanje detalja…" minHeight={240} /></div></div>
        <Footer />
      </>
    );
  if (!dogadjaj)
    return (
      <>
        <HederLogovan />
        <div className="main-1200"><div className="tab-sadrzaj">Događaj nije pronađen</div></div>
        <Footer />
      </>
    );

  return (
    <>
      <HederLogovan />
     
      <div className="main-1200">
        <div className="dogadjajklik-tabovi-bar">
          {TABOVI.map((tab, i) => (
            <button
              className={activeTab === i ? "tab-btn active-tab" : "tab-btn"}
              key={i}
              onClick={() => setActiveTab(i)}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="tab-sadrzaj">
          {activeTab === 0 && <TabOdogadjaju dogadjaj={dogadjaj} />}
          {activeTab === 1 && <TabMapa mapa={dogadjaj.mapa} />}
          {activeTab === 2 && (
            <TabKarte
              dogadjajId={id}
              karte={dogadjaj.karte}
              sesije={dogadjaj.sesije}
              dogadjaj={dogadjaj}
              setDogadjaj={setDogadjaj}
              lokacija={dogadjaj.lokacija}
              naziv={dogadjaj.naziv}
            />
          )}
          
          {activeTab === 3 && <TabGalerija slike={dogadjaj.slike} openImageModal={openImageModal}/>}
          {activeTab === 4 && <TabResursi resursi={dogadjaj.usluge} tvojeUsluge={dogadjaj.tvojeUsluge} podeventovi={dogadjaj.podDogadjaji} />}
          {activeTab === 5 && <TabOrganizator kreatorId={dogadjaj.korisnikId} />}
        </div>
      </div>
      {showModal && (
        <div className="modal-bg" onClick={closeImageModal}>
          <div className="modal-content-image" onClick={(e) => e.stopPropagation()}>
            <img src={selectedImage} alt="Uvećana slika" className="modal-image" />
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}
  
function TabOdogadjaju({ dogadjaj }) {
  const navigate=useNavigate();
  const [korisnik, setKorisnik] = useState({
      id: "",
      username: "",
      email: "",
      slika: null,
    });
useEffect(() => {
  const token = localStorage.getItem("token");
    fetch(`${config.baseURL}/api/DajKorisnikaParcijalno`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setKorisnik({
          id: data.id,
          username: data.username,
          email: data.email,
          slika: data.slika? data.slika : profilslika,
        });
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });
  }, []);
  const glavnaSlika = dogadjaj.slike?.length
    ? `data:image/jpeg;base64,${dogadjaj.slike[0]}`
    : "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=cover&w=900&q=80";
  return (
    <section className="dogadjajtab-maininfo">
      <div className="dogadjajtab-mainimg-wrap">
  <img className="dogadjajtab-mainimg" src={glavnaSlika} alt="Slika događaja" />
  {korisnik.id === dogadjaj.korisnikId && (
    <div className="dogadjajtab-organizer-actions">
      <button onClick={() => navigate(`/dogadjaj-uredjivanje/${dogadjaj.id}`)}>
        Pogledaj kao organizator
      </button>
    </div>
  )}
</div>
      
      <div className="dogadjajtab-mainblock">
        <div className="dogadjajtab-titleline">
          {dogadjaj.kategorija?.map((kategorija, i) => (
            <span key={i} className="dogadjajtab-kat">{kategorija}</span>
          ))}
          {dogadjaj.karte?.length > 0 && minCenaKarta(dogadjaj.karte) > 0 && (
            <span className="dogadjajtab-karteinfoline">
              🎫 Karte već od <b>{minCenaKarta(dogadjaj.karte)} RSD</b>
            </span>
          )}
          {(!dogadjaj.karte || minCenaKarta(dogadjaj.karte) === 0) && (
            <span className="dogadjajtab-karteinfoline-besplatno">
              BESPLATAN DOGAĐAJ
            </span>
          )}
        </div>
        <h1 className="dogadjajtab-naziv">{dogadjaj.naziv}</h1>
        <div className="dogadjajtab-infobar">
          <span>📍 {dogadjaj.lokacija}</span>
          <span>📅 {sesijePeriod(dogadjaj.sesije)}</span>
          <span>🕓 {dogadjaj.sesije?.length || 0} dana</span>
        </div>
        <div className="dogadjajtab-opis">{dogadjaj.opis}</div>
        <div className="dogadjajtab-sesije">
          <b>Sesije:</b>
          <ul>
            {dogadjaj.sesije?.length > 0
              ? dogadjaj.sesije.map((s, i) => (
                  <li key={i}>
                    {formatDatum(s.datumPocetka)} - {formatDatum(s.datumKraja)} | {formatVreme(s.vremePocetka)} - {formatVreme(s.vremeKraja)}
                  </li>
                ))
              : <li>Nema sesija.</li>}
          </ul>
        </div>
        <div className="dogadjajtab-brojke">
          <span><b>Resursa:</b> {dogadjaj.usluge?.length || 0}</span>
          <span><b>Slika:</b> {dogadjaj.slike?.length || 0}</span>
        </div>
      </div>
    </section>
  );
}

// MAPA
function TabMapa({ mapa }) {
  if (
    !mapa ||
    ((!mapa.zone || mapa.zone.length === 0) &&
      (!mapa.pinovi || mapa.pinovi.length === 0))
  ) {
    return (
      <div className="dogadjajtab-mapa-wrap">
        <span className="dogadjajtab-mapablank">Nema mape za ovaj događaj.</span>
      </div>
    );
  }
  const zone = mapa.zone || mapa.Zone || [];
  const pinovi = mapa.pinovi || mapa.Pinovi || [];
  const tipovi = mapa.tipovi || mapa.Tipovi || [];
  const centar = mapa.centar || mapa.Centar || [44.0128, 20.9110];
  const zoom = Number(mapa.zoom ?? mapa.Zoom ?? 14);
  const getPinTip = (tipId) => tipovi.find((t) => (t.Id || t.id) === (tipId));

  const legendWrap = {
    marginTop: 14,
    borderRadius: 16,
    padding: "14px 16px",
    background: "#f7f9fc",
    boxShadow: "0 2px 14px rgba(0,0,0,.06)",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16
  };
  const legendSection = {
    background: "#fff",
    borderRadius: 12,
    border: "1px solid #e7ecf5",
    padding: 12,
    minHeight: 72
  };
  const legendTitle = {
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: ".04em",
    color: "#3c4a67",
    marginBottom: 10,
    textTransform: "uppercase"
  };
  const list = { display: "flex", flexWrap: "wrap", gap: 10 };
  const item = {
    display: "flex",
    alignItems: "center",
    gap: 10,
    border: "1px solid #e7ecf5",
    borderRadius: 10,
    padding: "8px 10px",
    height: 40,
    minWidth: 150
  };
  const pinIconBox = {
    width: 24,
    height: 24,
    borderRadius: 6,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    background: "#f1f4fb",
  };
  const zoneColorBox = (bg) => ({
    width: 16,
    height: 16,
    borderRadius: 4,
    background: bg || "#9bb6ff",
    border: "1px solid rgba(0,0,0,.15)"
  });
  const itemText = { fontSize: 14, color: "#2e3852", fontWeight: 600, whiteSpace: "nowrap" };

  return (
    <div className="dogadjajtab-mapa-bigwrap">
      <MapContainer
        center={centar}
        zoom={zoom}
        style={{ width: "100%", height: 450, borderRadius: "22px" }}
        scrollWheelZoom={true}
        dragging={true}
        doubleClickZoom={true}
        zoomControl={false}
        attributionControl={false}
        touchZoom={true}
        keyboard={true}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ZoomControl position="topright" />

        {zone.map((zona) => (
          <Polygon
            key={zona.Id || zona.id}
            positions={zona.Tacke || zona.tacke}
            pathOptions={{
              color: zona.Boja || zona.boja || "#2196f3",
              fillColor: zona.Boja || zona.boja || "#2196f3",
              fillOpacity: 0.21,
              weight: 2,
            }}
          >
            <Popup>
              <b>{zona.Opis || zona.opis}</b>
            </Popup>
          </Polygon>
        ))}
        {pinovi.map((pin) => {
          const tip = getPinTip(pin.TipId || pin.tipId);
          return (
            <Marker
              key={pin.Id || pin.id}
              position={pin.Pozicija || pin.pozicija}
              icon={L.divIcon({
                className: "",
                html: `<div style="
                  background:transparent;
                  border:none;
                  border-radius:16px;
                  font-size:1.6rem;
                  padding:2px 6px;
                  ">${tip?.Emoji || tip?.emoji || "📍"}</div>`,
                iconSize: [36, 36],
                iconAnchor: [18, 36],
              })}
            >
              <Popup>
                <b>{tip?.Naziv || tip?.naziv || "Pin"}</b>
                <br />
                {pin.Opis || pin.opis}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* LEGENDA */}
      <div style={legendWrap}>
        <div style={legendSection}>
          <div style={legendTitle}>Pinovi</div>
          <div style={list}>
            {tipovi.length === 0 && (
              <div style={{ color: "#6b778c", fontSize: 14 }}>Nema definisanih pinova</div>
            )}
            {tipovi.map((t, i) => (
              <div key={i} style={item}>
                <div style={pinIconBox}>{t.Emoji || t.emoji || "📍"}</div>
                <div style={itemText}>{t.Naziv || t.naziv}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={legendSection}>
          <div style={legendTitle}>Zone</div>
          <div style={list}>
            {zone.length === 0 && (
              <div style={{ color: "#6b778c", fontSize: 14 }}>Nema zona</div>
            )}
            {zone.map((z, i) => (
              <div key={i} style={item}>
                <div style={zoneColorBox(z.Boja || z.boja)} />
                <div style={itemText}>{z.Opis || z.opis}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TabKarte({ dogadjajId, karte, sesije, dogadjaj, setDogadjaj, lokacija, naziv }) {
  const [kolicine, setKolicine] = useState({});
  const [prikaziPopup, setPrikaziPopup] = useState(false);
const [selektovanaKarta, setSelektovanaKarta] = useState(null);
const [izabraneUsluge, setIzabraneUsluge] = useState([]);
  const [dodato, setDodato] = useState({});
  // Modal sa potvrdom uspešne kupovine
  const [kupovinaUspesna, setKupovinaUspesna] = useState(null); // { nazivKarte, kolicina, ukupno }
  // Modal za poruke/greške umesto alert()
  const [porukaModal, setPorukaModal] = useState(null); // { title, text }
  if (!karte?.length || (minCenaKarta(karte) === 0 && karte.length === 1)) {
    return <div className="karte-besplatno">Ovaj događaj je <b>besplatan</b>.</div>;
  }

  const handleKolicinaChange = (karta, value) => {
    let novaKolicina = parseInt(value, 10);
    if (isNaN(novaKolicina) || novaKolicina < 0) novaKolicina = 0;
    if (karta.dostupneKarte != null && novaKolicina > karta.dostupneKarte) {
      novaKolicina = karta.dostupneKarte;
    }
    setKolicine((prev) => ({ ...prev, [karta.naziv]: novaKolicina }));
  };

  const kupiKartu = (karta) => {
  const token = localStorage.getItem("token");
    const kolicina = kolicine[karta.naziv] || 0;
    if (kolicina <= 0) {
  setPorukaModal({ title: "Greška", text: "Molimo odaberite količinu veću od nule." });
      return;
    }
    
    const ukupnaCena = karta.cena * kolicina;
    const dostupno = karta.dostupneKarte;
    const podaciZaKupovinu = {
      ukupnoPara: ukupnaCena,
      karta: {
        idDogadjaja: dogadjajId,
        nazivKarte: karta.naziv,
        lokacijadogadjaja: dogadjaj.lokacija,
        nazivDogadjaja: naziv,
        SlikaDogadjaja: dogadjaj.slike?.[0],
        sesije:karta.sesije,
        rezervisaneUsluge: izabraneUsluge
      },
      kolicina,
      
    };
    if(dostupno!=null)
    {
      podaciZaKupovinu.dostupno = karta.dostupneKarte;
    }
    else{
      podaciZaKupovinu.dostupno = -1;
    }

    fetch(`${config.baseURL}/api/KupiKarte`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(podaciZaKupovinu),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.poruka?.startsWith("Greška:")) {
          const azuriraneKarte = dogadjaj.karte.map((k) =>
            k.naziv === karta.naziv
              ? { ...k, dostupneKarte: k.dostupneKarte !== null ? k.dostupneKarte - kolicina : null }
              : k
          );
          setDogadjaj({ ...dogadjaj, karte: azuriraneKarte });
          setKolicine((prev) => ({ ...prev, [karta.naziv]: 0 }));
          // Prikaži modal o uspešnoj kupovini sa detaljima
          setKupovinaUspesna({
            poruka: data.poruka || "Uspešno ste kupili karte.",
            nazivKarte: karta.naziv,
            kolicina,
            ukupno: ukupnaCena,
          });
        } else {
      // Prikaži grešku kroz modal
      setPorukaModal({ title: "Greška", text: data.poruka });
        }
      })
    .catch(() => setPorukaModal({ title: "Greška", text: "Došlo je do greške prilikom kupovine. Pokušajte ponovo." }));

  };

  return (
    <div className="karte-mainlist">
      {karte.map((karta, i) => (
        <div className="karte-card-long" key={i}>
          <div className="karte-row1">
            <span className="karte-naziv">{karta.naziv}</span>
            <span className="karte-cena">{karta.cena} RSD</span>
          </div>
          <div className="karte-row2">
            <div>
              <b>Važi za:</b>
              <ul className="sesije-lista">
                {(karta.sesije?.length ? karta.sesije : sesije)?.map((s, si) => (
                  <li key={si} className="sesija-item">
                    <div className="sesija-datum">
                      {formatDatum(s.datumPocetka)} - {formatDatum(s.datumKraja)}
                    </div>
                    <div className="sesija-vreme">
                      {formatVreme(s.vremePocetka)} - {formatVreme(s.vremeKraja)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="karte-odabir-wrap">
              <input
                type="number"
                min="0"
                max={karta.dostupneKarte}
                value={kolicine[karta.naziv] || 0}
                onChange={(e) => handleKolicinaChange(karta, e.target.value)}
                className="karte-kolicina"
              />
              <button
  onClick={() => {
    setSelektovanaKarta(karta);
    setIzabraneUsluge([]); // resetuj čekirane usluge
    setPrikaziPopup(true);
  }}
  className="karte-dodaj"
  disabled={(kolicine[karta.naziv] || 0) <= 0 || (karta.dostupneKarte !== null && karta.dostupneKarte <= 0)}
>
  Kupi
</button>
            </div>
            {karta.dostupneKarte !== null ? (
              <span className="karte-dostupno">Dostupno: {karta.dostupneKarte}</span>
            ) : (
              <span className="karte-dostupno">Dostupno: Neograničeno</span>
            )}
          </div>
        </div>
      ))}
      {prikaziPopup && selektovanaKarta && (
        <div className="kupovina-overlay" onClick={() => setPrikaziPopup(false)}>
          <div className="kupovina-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kupovina-header">
              <div className="kupovina-icon">🎫</div>
              <div>
                <h3 className="kupovina-title">Kupovina karte</h3>
                <p className="kupovina-subtitle">Da li ste sigurni da želite da kupite ovu kartu i po želji dodate resurse?</p>
              </div>
            </div>

            <div className="kupovina-summary">
              <div className="summary-left">
                <div className="summary-line"><span className="label">Karta:</span><span className="value">{selektovanaKarta.naziv}</span></div>
                <div className="summary-line"><span className="label">Količina:</span><span className="value">{kolicine[selektovanaKarta.naziv] || 0}</span></div>
              </div>
              <div className="summary-right">
                <div className="ukupno-label">Ukupno</div>
                <div className="ukupno-vrednost">{(selektovanaKarta.cena * (kolicine[selektovanaKarta.naziv] || 0)).toLocaleString('sr-Latn-RS')} RSD</div>
              </div>
            </div>

            <div className="kupovina-usluge">
              <div className="kupovina-usluge-title">Dodatni resursi (opciono)</div>
              {selektovanaKarta.usluge?.length > 0 ? (
                <div className="kupovina-usluge-grid">
                  {selektovanaKarta.usluge.map((usluga, i) => {
                    const selected = izabraneUsluge.includes(usluga);
                    return (
                      <label key={i} className={"usluga-chip" + (selected ? " selected" : "")}
                             onKeyDown={(e) => {
                               if (e.key === 'Enter' || e.key === ' ') {
                                 e.preventDefault();
                                 setIzabraneUsluge((prev) => prev.includes(usluga) ? prev.filter((u) => u !== usluga) : [...prev, usluga]);
                               }
                             }}
                             tabIndex={0}>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => {
                            setIzabraneUsluge((prev) =>
                              prev.includes(usluga)
                                ? prev.filter((u) => u !== usluga)
                                : [...prev, usluga]
                            );
                          }}
                        />
                        <span className="usluga-chip-name">{usluga.naziv}</span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="kupovina-usluge-empty">Ova karta nema dodatnih resursa.</div>
              )}
            </div>

            <div className="kupovina-footer">
              <button className="btn btn-secondary" onClick={() => setPrikaziPopup(false)}>Odustani</button>
              <button
                className="btn btn-primary"
                disabled={(kolicine[selektovanaKarta.naziv] || 0) <= 0}
                onClick={() => {
                  kupiKartu(selektovanaKarta, izabraneUsluge);
                  setPrikaziPopup(false);
                }}
              >
                Potvrdi kupovinu
              </button>
            </div>
          </div>
        </div>
      )}
      {kupovinaUspesna && (
        <div className="kupovina-overlay" onClick={() => setKupovinaUspesna(null)}>
          <div className="kupovina-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kupovina-header">
              <div className="kupovina-icon" style={{ background: '#2ea44f' }}>✅</div>
              <div>
                <h3 className="kupovina-title">Uspešna kupovina</h3>
                <p className="kupovina-subtitle">{kupovinaUspesna.poruka}</p>
              </div>
            </div>
            <div className="kupovina-summary">
              <div className="summary-left">
                <div className="summary-line"><span className="label">Karta:</span><span className="value">{kupovinaUspesna.nazivKarte}</span></div>
                <div className="summary-line"><span className="label">Količina:</span><span className="value">{kupovinaUspesna.kolicina}</span></div>
              </div>
              <div className="summary-right">
                <div className="ukupno-label">Ukupno</div>
                <div className="ukupno-vrednost">{kupovinaUspesna.ukupno.toLocaleString('sr-Latn-RS')} RSD</div>
              </div>
            </div>
            <div className="kupovina-footer">
              <button className="btn btn-primary" onClick={() => setKupovinaUspesna(null)}>Zatvori</button>
            </div>
          </div>
        </div>
      )}
      {porukaModal && (
        <div className="kupovina-overlay" onClick={() => setPorukaModal(null)}>
          <div className="kupovina-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kupovina-header">
              <div className="kupovina-icon" style={{ background: '#d73a49' }}>❗</div>
              <div>
                <h3 className="kupovina-title">{porukaModal.title || 'Obaveštenje'}</h3>
                <p className="kupovina-subtitle">{porukaModal.text}</p>
              </div>
            </div>
            <div className="kupovina-footer">
              <button className="btn btn-primary" onClick={() => setPorukaModal(null)}>Zatvori</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabGalerija({ slike, openImageModal }) {
if (!slike || slike.length === 0)
return <div className="galerija-blank">Nema slika za prikaz.</div>;
  return (
    <div className="galerija-grid">
      {slike.map((slika, i) => (
        <img
          key={i}
          src={`data:image/jpeg;base64,${slika}`}
          alt={`Slika ${i + 1}`}
          className="galerija-img"
          onClick={() => openImageModal(`data:image/jpeg;base64,${slika}`)} 
        />
      ))}
    </div>
  );
}

function TabResursi({ resursi, tvojeUsluge,podeventovi }) {
  const idKorisnika = localStorage.getItem("id");
  const [popupOpen, setPopupOpen] = useState(false);
  const [odabranaUsluga, setOdabranaUsluga] = useState(null);
  const [odabranaUslugalokalna, setOdabranaUslugalokalna] = useState(null);
  if (!resursi?.length && !tvojeUsluge?.length)
    return <div className="resursi-blank">Nema resursa za ovaj događaj.</div>;

  const handleKlik = (usluga, tip) => {
    tip === "lokalni" ? setOdabranaUslugalokalna(usluga) : setOdabranaUsluga(usluga);
    setPopupOpen(true);
  };

  const zatvoriPopup = () => {
    setPopupOpen(false);
    setOdabranaUslugalokalna(null);
    setOdabranaUsluga(null);
  };

  const kreirani = [
    ...(resursi?.filter((r) => r.kreiranOdId === idKorisnika) || []),
    ...(tvojeUsluge || []),
  ];
  const unajmljeni =
    resursi?.filter(
      (r) => r.kreiranOdId !== idKorisnika && !r.jePoddogadj
    ) || [];

  const Sekcija = ({ naslov, lista, tip }) => (
    <>
      <h3 className="resursi-sekcija-naslov">{naslov}</h3>
      {lista.length === 0 ? (
        <div className="resursi-blank">Nema stavki u ovoj sekciji.</div>
      ) : (
        <div className="resursi-grid">
          {lista.map((r, i) => (
            <div className="resurs-card" key={i} onClick={() => handleKlik(r, tip)}>
              <div className="resurs-naziv">{r.naziv}</div>
              <div className="resurs-opis">
                {r.opis
                  ? r.opis
                      .split(" ")
                      .map((rec) => (rec.length > 10 ? rec.slice(0, 10) + "…" : rec))
                      .slice(0, 10)
                      .join(" ")
                  : "Nema opisa."}
              </div>
            </div>
          ))}
        </div>
      )}
      {popupOpen && odabranaUsluga && (
        <div className="modal-bg" onClick={zatvoriPopup}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{odabranaUsluga.naziv}</h2>
            {odabranaUsluga.slike?.[0] && (
              <img
                src={`data:image/jpeg;base64,${odabranaUsluga.slike[0]}`}
                alt="Usluga"
                style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 10 }}
              />
            )}
            <p><b>Lokacija:</b> {odabranaUsluga.lokacija || "Neodredjeno"}</p>
            {odabranaUsluga.opis && <p><b>Opis:</b> {odabranaUsluga.opis}</p>}
            <div className="paketiUsluge">
              {odabranaUsluga.izabraniPaket && odabranaUsluga?.izabraniPaket?.map((paket, idx) => (
                <div className="paketic" key={idx}>
                  <p><b>Paket:</b> {paket.nazivUsluge}</p>
                  <p><b>Cena:</b> {paket.cenaUsluge} RSD</p>
                  <p><b>Način naplate:</b> {paket.nacinNaplacivanja}</p>
                </div>
              ))}
            </div>
            <button onClick={zatvoriPopup} style={{ marginTop: 15 }}>
              Zatvori
            </button>
          </div>
        </div>
      )}
      {popupOpen && odabranaUslugalokalna && (
        <div className="popup-overlay" onClick={zatvoriPopup}>
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <h2>Količina: {odabranaUslugalokalna.kolicina}</h2>
            <button onClick={zatvoriPopup} className="popup-close-btn">Zatvori</button>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="resursi-sekcije">
      <Sekcija naslov=" Resursi koje sam unajmio" lista={unajmljeni} />
      <Sekcija naslov=" Resursi koje sam kreirao" lista={kreirani} tip={"lokalni"} />
      <Sekcija naslov=" Desavanja" lista={podeventovi  || []} />
    </div>
  );
}

function TabOrganizator({ kreatorId }) {
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [greska, setGreska] = useState(false);
  useEffect(() => {
    if (!kreatorId) {
      setGreska(true);
      return;
    }
    const ac = new AbortController();
    let mounted = true;

    fetch(`${config.baseURL}/api/DajKorisnika/po-id/${kreatorId}`, {
      headers: {
  Authorization: "Bearer " + localStorage.getItem("token"),
      },
      signal: ac.signal,
    })
      .then(async (response) => {
        if (!response.ok) { if (mounted) setGreska(true); return; }
        const text = await response.text();
        if (!mounted) return;
        if (!text) { setGreska(true); return; }
        try { setOrg(JSON.parse(text)); } catch { setGreska(true); }
      })
      .catch((e) => {
        if (e.name !== "AbortError") setGreska(true);
      });

    return () => { mounted = false; ac.abort(); };
  }, [kreatorId]);

  if (greska)
    return <div className="org-blank">Organizator nije pronađen ili nemate pristup.</div>;
  if (!org) return <div className="org-loading"><CenteredLoader text="Učitavanje organizatora…" minHeight={160} /></div>;
  return (
    <div className="org-card">
      {console.log(org)}
      <img
        src={
          org.slikaBase64 != null
            ? `data:image/jpeg;base64,${org.slikaBase64}`
            : profilslika
        }
        alt="Organizator"
        className="org-img"
        onClick={() => navigate(`/profilJavni/${kreatorId}`)}
      />
      <div className="org-info">
        <div className="org-ime">{org.ime} {org.prezime}</div>
        <div className="org-username">@{org.username}</div>
        <div className="org-email">{org.email}</div>
        <div className="org-zanimanje">{org.zanimanje}</div>
        <div className="org-omeni">{org.omeni}</div>
      </div>
    </div>
  );
}
