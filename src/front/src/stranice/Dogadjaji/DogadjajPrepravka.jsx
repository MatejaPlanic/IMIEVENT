import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FiCalendar, FiClock, FiTrash2, FiPlusCircle } from "react-icons/fi";
import "./DogadjajUredi.css";

export default function DogadjajUredi() {
  const { id } = useParams();
  const [dogadjaj, setDogadjaj] = useState(null);
  const [loading, setLoading] = useState(true);
  const [novaSesija, setNovaSesija] = useState({
    datumPocetka: "",
    vremePocetka: "",
    datumKraja: "",
    vremeKraja: ""
  });
  const [novaKarta, setNovaKarta] = useState({ naziv: "", cena: "", kolicina: "" });
  const [kartaError, setKartaError] = useState("");
  const [sesijaError, setSesijaError] = useState("");
  const [NemaKarata,setNemaKarata] = useState(false);

  const gradovi = [
    "Beograd","Novi Sad","Niš","Kragujevac","Subotica","Zrenjanin","Pančevo",
    "Čačak","Novi Pazar","Kraljevo","Smederevo","Leskovac","Užice","Valjevo",
    "Vranje","Šabac","Požarevac","Sombor","Pirot","Zaječar","Drugo"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDogadjaj((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddKarta = () => {
    if (!novaKarta.naziv || !novaKarta.cena || !novaKarta.kolicina) {
      setKartaError("Popunite sva polja za kartu!");
      return;
    }
    setDogadjaj({
      ...dogadjaj,
      karte: [...(dogadjaj.karte || []), novaKarta]
    });
    setNovaKarta({ naziv: "", cena: "", kolicina: "" });
    setKartaError("");
  };

  const handleRemoveKarta = (index) => {
    setDogadjaj({
      ...dogadjaj,
      karte: dogadjaj.karte.filter((_, i) => i !== index)
    });
  };

  const todayString = () => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  };

  const minDateString = () => todayString();

  useEffect(() => {
    if (!id) return;
    const ac = new AbortController();
    let mounted = true;

    (async () => {
      try {
        const res = await fetch(`http://localhost:5167/api/VratiDogadjajId/${id}`, {
          signal: ac.signal,
        });
        const data = await res.json();
        if (!mounted) return;
        setDogadjaj(data);
        setLoading(false);
        if (!data.karte || data.karte.length === 0 || !data.karte[0].naziv) setNemaKarata(true);
        else setNemaKarata(false);
        console.log(data.karte);
        const token = sessionStorage.getItem("token");
        if (token) {
          fetch("http://localhost:5167/api/Aktivnost", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              Tip: "Pregled",
              Aktivnost: `Pogledali ste detalje događaja: ${data.naziv}`,
              datum: todayString(),
            }),
          }).catch(() => {});
        }
      } catch (e) {
        if (e.name !== "AbortError" && mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      ac.abort();
    };
  }, [id]);

  const PromeniNazivDogadjaja = (e) => {
    setDogadjaj({ ...dogadjaj, [e.target.name]: e.target.value });
  };

  const handleAddSesija = () => {
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } = novaSesija;
    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setSesijaError("Popunite sva polja za sesiju!");
      return;
    }
    setDogadjaj({
      ...dogadjaj,
      sesije: [...(dogadjaj.sesije || []), { datumPocetka, vremePocetka, datumKraja, vremeKraja }]
    });
    setNovaSesija({ datumPocetka: "", vremePocetka: "", datumKraja: "", vremeKraja: "" });
    setSesijaError("");
  };

  const handleRemoveSesija = (index) => {
    setDogadjaj({
      ...dogadjaj,
      sesije: dogadjaj.sesije.filter((_, i) => i !== index)
    });
  };

  if (loading) return <p>Učitavanje...</p>;
  if (!dogadjaj) return <p>Nema podataka</p>;
  function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("sr-RS", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
  return (
    <div className="dogadjaj-uredi">
    <div className="page-wrapper">
      <div className="form-grid">
        {/* Leva kolona */}
        <div className="card">
          <h5>Naziv<p>*</p></h5>
          <input
            type="text"
            name="naziv"
            value={dogadjaj.naziv}
            onChange={PromeniNazivDogadjaja}
          />

          <h5>Opis<p>*</p></h5>
          <input
            type="text"
            name="opis"
            value={dogadjaj.opis}
            onChange={PromeniNazivDogadjaja}
          />

          <label>
            Gde se nalazi vaš dogadjaj <span className="zvezdica">*</span>
          </label>
          <select
            name="lokacija"
            value={dogadjaj.lokacija}
            onChange={handleChange}
          >
            <option value="" disabled>Izaberite lokaciju</option>
            {gradovi.map((grad, idx) => (
              <option key={idx} value={grad}>{grad}</option>
            ))}
          </select>
        </div>

        {/* Desna kolona */}
        <div className="card">
          <div className="formcard-title blue-title">Datum i vreme</div>
          {(!dogadjaj.sesije || dogadjaj.sesije.length === 0) ? (
            <p className="no-sessions">Nema kreiranih sesija</p>
          ) : (
            <>
              <div className="sesija-heder">
                <span>Datum početka</span>
                <span>Vreme početka</span>
                <span>Datum kraja</span>
                <span>Vreme kraja</span>
              </div>
              {dogadjaj.sesije.map((sesija, i) => (
                <div key={i} className="sesija-itemm">
                  <span><FiCalendar /> {sesija.datumPocetka}</span>
                  <span><FiClock /> {sesija.vremePocetka}</span>
                  <span><FiCalendar /> {sesija.datumKraja}</span>
                  <span><FiClock /> {sesija.vremeKraja}</span>
                  <button type="button" onClick={() => handleRemoveSesija(i)}>
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </>
          )}

          <div className="datetime-row">
            <input type="date" value={novaSesija.datumPocetka} min={minDateString()} onChange={(e) => setNovaSesija({ ...novaSesija, datumPocetka: e.target.value })} />
            <input type="time" value={novaSesija.vremePocetka} onChange={(e) => setNovaSesija({ ...novaSesija, vremePocetka: e.target.value })} />
            <input type="date" value={novaSesija.datumKraja} min={novaSesija.datumPocetka || minDateString()} onChange={(e) => setNovaSesija({ ...novaSesija, datumKraja: e.target.value })} />
            <input type="time" value={novaSesija.vremeKraja} onChange={(e) => setNovaSesija({ ...novaSesija, vremeKraja: e.target.value })} />
            <button type="button" onClick={handleAddSesija}><FiPlusCircle /></button>
          </div>

          {sesijaError && <div className="sesija-error">{sesijaError}</div>}
        </div>
      </div>

      {/* Karte ispod */}
<div className="karte-wrapper">
  <h3>Karte</h3>

  <div className="karte-options">
    <label>
      <input
        type="checkbox"
        checked={NemaKarata === true}
        onChange={() => setNemaKarata(true)}
      />
      Besplatno
    </label>

    <label>
      <input
        type="checkbox"
        checked={NemaKarata === false}
        onChange={() => setNemaKarata(false)}
      />
      Sa kartama
    </label>
  </div>

  {NemaKarata ? (
    <div className="karte-info-besplatno">
      🎉 Ovaj događaj je besplatan!
    </div>
  ) : (
    dogadjaj.karte.map((karta,i) => (
 <div className="karte-sale-form">
      <div className="karte-sale-section">
        <div className="karte-sale-label">Napravite karte za prodaju</div>
        <div className="karte-sale-list">
          <div className="karte-sale-item">
            {/* Naziv karte i cena */}
            <div className="karte-sale-row" style={{ alignItems: "center", gap: 10 }}>
              <input
                className="karte-sale-input"
                type="text"
                placeholder={karta.naziv}
                style={{ flex: 1 }}
              />
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  className="karte-sale-input"
                  type="number"
                  min={0}
                  placeholder="Cena"
                  style={{ width: "90px" }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 4 }} className="radio-label">
                    <input type="radio" name="tipCene" /> Plaćena
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 4 }} className="radio-label">
                    <input type="radio" name="tipCene" /> Besplatna
                  </label>
                </div>
              </div>
            </div>

            {/* Sesije */}
            <div className="karte-sale-row">
              <input className="karte-sale-input" type="date" />
              <input className="karte-sale-input" type="time" placeholder="Vreme početka" />
              <input className="karte-sale-input" type="date" />
              <input className="karte-sale-input" type="time" placeholder="Vreme kraja" />
              <button type="button" className="karte-sale-add" title="Dodaj sesiju">
                <FiPlusCircle size={22} />
              </button>
            </div>

            {/* Prikaz sesija (primerni placeholder) */}
            <div style={{ marginTop: 4, display: "flex", flexWrap: "wrap", gap: 8 }}>
              <div style={{ background: "#eaf0fd", borderRadius: 8, padding: "4px 10px", display: "flex", alignItems: "center", gap: 7, fontSize: 15 }}>
                <span>2025-08-13 - 2025-08-15</span>
                <span>10:00 - 18:00</span>
                <button type="button" style={{ background: "none", border: "none", color: "#be2a2a", cursor: "pointer" }}>
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>

            {/* Broj karata i dugme */}
            <div className="karte-sale-row" style={{ marginTop: 12, justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  className="karte-sale-input"
                  type="number"
                  min={1}
                  placeholder="Broj karata"
                  style={{ width: "150px" }}
                />
                <div className="radio-group" style={{ display: "flex", gap: 8 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 4 }} className="radio-label">
                    <input type="radio" name="tipBrojaKarata" /> Ograničeno
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 4 }} className="radio-label">
                    <input type="radio" name="tipBrojaKarata" /> Neograničeno
                  </label>
                </div>
              </div>
              <button type="button" className="karte-sale-add" title="Dodaj ovu kartu">
                <FiPlusCircle size={20} style={{ marginRight: 5 }} />
                Dodaj kartu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )))}
</div>


    </div>
    </div>
  );
}
