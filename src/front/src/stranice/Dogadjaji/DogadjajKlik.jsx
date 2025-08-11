import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { MapContainer, TileLayer, Polygon, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./DogadjajKlik.css";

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
  return new Date(dt).toLocaleDateString("sr-RS", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
function formatVreme(vreme) {
  if (!vreme) return "";
  if (vreme.length > 5) return vreme.substring(0, 5);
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
  let min = Math.min(...karte.map((k) => +k.cena || 0));
  return min;
}

export default function DogadjajKlik() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState(0);
  const [dogadjaj, setDogadjaj] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`http://localhost:5167/api/VratiDogadjajId/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setDogadjaj(data);
        setLoading(false);
        console.log(dogadjaj);
        fetch("http://localhost:5167/api/Aktivnost", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + sessionStorage.getItem("token"),
        },
        body: JSON.stringify({
          Tip: "Pregled",
          Aktinovst: `Pogledali ste detalje događaja: ${data.naziv}`,
          datum: todayString(),
        }),
      });
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <>
        <HederLogovan />
        <div className="main-1200"><div className="tab-sadrzaj">Učitavanje...</div></div>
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
            />
          )}
          {activeTab === 3 && <TabGalerija slike={dogadjaj.slike} />}
          {activeTab === 4 && <TabResursi resursi={dogadjaj.usluge} tvojeUsluge={dogadjaj.tvojeUsluge} />}
          {activeTab === 5 && <TabOrganizator kreatorId={dogadjaj.korisnikId} />}
        </div>
      </div>
      <Footer />
    </>
  );
}

function TabOdogadjaju({ dogadjaj }) {
  const glavnaSlika = dogadjaj.slike?.length
    ? `data:image/jpeg;base64,${dogadjaj.slike[0]}`
    : "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=cover&w=900&q=80";
  return (
    <section className="dogadjajtab-maininfo">
      <div className="dogadjajtab-mainimg-wrap">
        <img className="dogadjajtab-mainimg" src={glavnaSlika} alt="Slika događaja" />
      </div>
      <div className="dogadjajtab-mainblock">
        <div className="dogadjajtab-titleline">
          {dogadjaj.kategorija.map((kategorija,i) => (
          <span className="dogadjajtab-kat">{kategorija}</span>
          ))
          }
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
                    {formatDatum(s.datumPocetka)} -{formatDatum(s.datumKraja)}| {formatVreme(s.vremePocetka)} - {formatVreme(s.vremeKraja)}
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
  // Mala/velika slova fallback
  const zone = mapa.zone || mapa.Zone || [];
  const pinovi = mapa.pinovi || mapa.Pinovi || [];
  const tipovi = mapa.tipovi || mapa.Tipovi || [];
  const centar = mapa.centar || mapa.Centar || [44.0128, 20.9110];
  const zoom = mapa.zoom || mapa.Zoom || 14;
  const getPinTip = (tipId) => tipovi.find((t) => (t.Id || t.id) === (tipId || t.TipId));

  return (
    <div className="dogadjajtab-mapa-bigwrap">
      <MapContainer
        center={centar}
        zoom={zoom}
        style={{ width: "100%", height: 450, borderRadius: "22px" }}
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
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
                  font-size:2rem;
                  padding:2px 6px;
                  ">${
                    tip?.Emoji || tip?.emoji || "📍"
                  }</div>`,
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
      <div className="dogadjajtab-mapa-legenda">
        <span><b>PINOVI:</b> {tipovi.map((t, i) => (
          <span key={i} className="dogadjajtab-pinlegend"><span className="dogadjajtab-pinicon">{t.Emoji || t.emoji}</span> {t.Naziv || t.naziv}</span>
        ))}</span>
        <span style={{marginLeft:40}}><b>ZONE:</b> {zone.map((z, i) => (
          <span key={i} className="dogadjajtab-zonelegend"><span style={{background:z.Boja || z.boja}} className="dogadjajtab-zonecolor"></span> {z.Opis || z.opis}</span>
        ))}</span>
      </div>
    </div>
  );
}

function TabKarte({ dogadjajId, karte, sesije, dogadjaj,setDogadjaj}) {
  const [kolicine, setKolicine] = useState({});
  const [dodato, setDodato] = useState({});
  if (!karte?.length || (minCenaKarta(karte) === 0 && karte.length === 1)) {
    return <div className="karte-besplatno">Ovaj događaj je <b>besplatan</b>.</div>;
  }

  const updateDostupnost = (karta, razlika) => {
        const podaciZaUpdate = {
            id: dogadjajId,
            nazivKarte: karta.naziv,
            kolicina: razlika,
        };

        fetch("http://localhost:5167/api/UpdateDostupnost", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(podaciZaUpdate),
        })
        .then(res => {
            if (res.ok) {
                console.log(`Uspešno ažurirana dostupnost za ${razlika}.`);
                
                const azuriraneKarte = dogadjaj.karte.map(k => {
                    if (k.naziv === karta.naziv) {
                        return {
                            ...k,
                            dostupneKarte: (k.dostupneKarte || 0) - razlika
                        };
                    }
                    return k;
                });
                
                setDogadjaj({ ...dogadjaj, karte: azuriraneKarte });
            } else {
                console.error("Greška pri ažuriranju dostupnosti karte.");
            }
        })
        .catch(error => {
            console.error("Došlo je do greške prilikom poziva API-ja:", error);
        });
    };

  const handleKolicina = (karta, v) => {
        
        let novaKolicina = parseInt(v, 10) || 0;


        if (karta.dostupneKarte !== null) {
            novaKolicina = Math.min(novaKolicina, karta.dostupneKarte);
        }
        novaKolicina = Math.max(0, novaKolicina);


        const prethodnaKolicina = kolicine[karta.naziv] || 0;


        const razlika = novaKolicina - prethodnaKolicina;


        setKolicine(prevKolicine => ({ ...prevKolicine, [karta.naziv]: novaKolicina }));
        

        if (razlika !== 0) {
            updateDostupnost(karta, razlika);
        }
    };


    const kupiKartu = (karta) => {
        const kolicina = kolicine[karta.id] || 1;
        const cenaPoKarti = parseFloat(karta.cena);

        if (isNaN(cenaPoKarti)) {
            console.error("Cena karte nije ispravna.");
            return;
        }

        const ukupnaCena = cenaPoKarti * kolicina;

        fetch("http://localhost:5167/api/KupiKarte", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + sessionStorage.getItem("token"),
            },
            body: JSON.stringify(ukupnaCena),
        })
        .then(res => res.json())
        .then(data => {
            if (data.uspesno) {
                alert(`Uspešno ste kupili ${kolicina} kartu/e!`);
            } else {
                alert(`Greška pri kupovini: ${data.poruka}`);
            }
        })
        .catch(error => {
            console.error("Došlo je do greške prilikom kupovine:", error);
            alert("Došlo je do greške prilikom kupovine. Pokušajte ponovo.");
        });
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
                onChange={(e) => handleKolicina(karta, e.target.value)}
                className="karte-kolicina"
              />
              <button
                onClick={() => kupiKartu(karta)}
                className="karte-dodaj"
                disabled={kolicine[karta.naziv] <= 0 || karta.dostupneKarte <= 0}
              >
                Kupi
              </button>
            </div>
             <span className="karte-dostupno">Dostupno: {karta.dostupneKarte}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TabGalerija({ slike }) {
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
        />
      ))}
    </div>
  );
}
function TabResursi({ resursi, tvojeUsluge }) {
  const idKorisnika = sessionStorage.getItem("id");
  const [popupOpen, setPopupOpen] = useState(false);
  const [odabranaUsluga, setOdabranaUsluga] = useState(null);
  const [odabranaUslugalokalna, setOdabranaUslugalokalna] = useState(null);


  if (!resursi?.length && !tvojeUsluge?.length)
    return <div className="resursi-blank">Nema resursa za ovaj događaj.</div>;

  const handleKlik = (usluga,tip) => {
    tip=="lokalni" ? setOdabranaUslugalokalna(usluga) : setOdabranaUsluga(usluga);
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
  const poddogadjaji = resursi?.filter((r) => r.jePoddogadj === true) || [];
  const unajmljeni =
    resursi?.filter(
      (r) => r.kreiranOdId !== idKorisnika && !r.jePoddogadj
    ) || [];

  // Sekcija ostaje ista kao pre


  const Sekcija = ({ naslov, lista, tip}) => (
    <>
      <h3 className="resursi-sekcija-naslov">{naslov}</h3>
      {lista.length === 0 ? (
        <div className="resursi-blank">Nema stavki u ovoj sekciji.</div>
      ) : (
        <div className="resursi-grid">
          {lista.map((r, i) => (
            <div className="resurs-card" key={i} onClick={tip=="lokalni" ? () => handleKlik(r,tip) : () => handleKlik(r,tip)}>
              <div className="resurs-naziv">{r.naziv}</div>
              <div className="resurs-opis"> {r.opis
    ? r.opis
        .split(" ")
        .map((rec) => (rec.length > 10 ? rec.slice(0, 10) + "…" : rec))
        .slice(0, 10) // eventualno ograničiš broj reči
        .join(" ")
    : "Nema opisa."}</div>
            </div>
          ))}
        </div>
      )}
       {popupOpen && odabranaUsluga && (
        <div className="modal-bg" onClick={zatvoriPopup}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <h2>{odabranaUsluga.naziv}</h2>
      <img
        src={`data:image/jpeg;base64,${odabranaUsluga.slike[0]}`}
        alt="Usluga"
        style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 10 }}
      />
      <p><b>Lokacija:</b> {odabranaUsluga.lokacija}</p>
      {odabranaUsluga.opis && <p><b>Opis:</b> {odabranaUsluga.opis}</p>}
      <div className="paketiUsluge">
        
      {odabranaUsluga.izabraniPaket && odabranaUsluga?.izabraniPaket?.map((paket) =>(
        <div className="paketic">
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
      )}{popupOpen && odabranaUslugalokalna && (
        <div className="popup-overlay" onClick={zatvoriPopup}>
          <div
            className="popup-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Kolicina: {odabranaUslugalokalna.kolicina}</h2>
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
      <Sekcija naslov=" Desavanja" lista={poddogadjaji} />
    </div>
  );
}

function TabOrganizator({ kreatorId }) {
  var navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [greska, setGreska] = useState(false);
  useEffect(() => {
    if (!kreatorId) {
      setGreska(true);
      return;
    }
    fetch(`http://localhost:5167/api/DajKorisnika/po-id/${kreatorId}`, {
      headers: {
        Authorization: "Bearer " + sessionStorage.getItem("token"),
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          setGreska(true);
          return;
        }
        const text = await response.text();
        if (!text) {
          setGreska(true);
          return;
        }
        try {
          const data = JSON.parse(text);
          setOrg(data);
        } catch {
          setGreska(true);
        }
      })
      .catch(() => setGreska(true));
  }, [kreatorId]);
  console.log(sessionStorage.getItem("token"));
  if (greska)
    return (
      <div className="org-blank">Organizator nije pronađen ili nemate pristup.</div>
    );
  if (!org) return <div className="org-loading">Učitavanje...</div>;
  return (
    <div className="org-card">
      <img
        src={
          org.slikaBase64
            ? `data:image/jpeg;base64,${org.slikaBase64}`
            : "https://ui-avatars.com/api/?name=" +
              encodeURIComponent(org.ime || org.username || "Korisnik")
        }
        alt="Organizator"
        className="org-img"
        onClick={()=>navigate(`/profilJavni/${kreatorId}`)}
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
