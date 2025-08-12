import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FiCalendar, FiClock, FiTrash2, FiPlusCircle } from "react-icons/fi";
import "./DogadjajUredi.css"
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
  const handleChange = (e) => {
  const { name, value } = e.target;
  setDogadjaj((prev) => ({
    ...prev,
    [name]: value
  }));
};
  const gradovi = [ "Beograd",
  "Novi Sad",
  "Niš",
  "Kragujevac",
  "Subotica",
  "Zrenjanin",
  "Pančevo",
  "Čačak",
  "Novi Pazar",
  "Kraljevo",
  "Smederevo",
  "Leskovac",
  "Užice",
  "Valjevo",
  "Vranje",
  "Šabac",
  "Požarevac",
  "Sombor",
  "Pirot",
  "Zaječar",
  "Drugo"
];
  const [sesijaError, setSesijaError] = useState("");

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
      sesije: [...(dogadjaj.sesije || []), { datumPocetka: datumPocetka, vremePocetka: vremePocetka, datumKraja: datumKraja, vremeKraja: vremeKraja }]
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

  return (
    <div>
      <div className="Opis">
        <h5>Naziv<p>*</p></h5>
        <input type="text" name="naziv" value={dogadjaj.naziv} onChange={PromeniNazivDogadjaja} />

        <h5>Opis<p>*</p></h5>
        <input type="text" name="opis" value={dogadjaj.opis} onChange={PromeniNazivDogadjaja} />

        <h5>Lokacija<p>*</p></h5>
        <div className="forma-red">
          <label className="label-levo">Gde se nalazi vaš dogadjaj <span className="zvezdica">*</span></label>
         
          <select
            className="input-siroki"
            name="lokacija"
            value={dogadjaj.lokacija}
            onChange={handleChange}
          >
            <option value="" disabled>Izaberite lokaciju</option> 
           { gradovi.map((grad) =>(
            <option value={grad}>{grad}</option>
            ))}
          </select>

        </div>

        <div className="formcard">
          <div className="formcard-title blue-title">Datum i vreme</div>
          <div className="datetime-card">
            <div className="datetime-header-row">
              <label className="datetime-label">Sesije<span className="required">*</span></label>
            </div>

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
                <div className="sesija-lista">
                  {dogadjaj.sesije.map((sesija, i) => (
                    <div key={i} className="sesija-item">
                      <div className="sesija-info">
                        <span><FiCalendar /> {sesija.datumPocetka}</span>
                        <span><FiClock /> {sesija.vremePocetka}</span>
                        <span><FiCalendar /> {sesija.datumKraja}</span>
                        <span><FiClock /> {sesija.vremeKraja}</span>
                        <button type="button" className="sesija-remove-btn" onClick={() => handleRemoveSesija(i)}>
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="datetime-row datetime-row-new">
              <div className="datetime-field">
                <FiCalendar className="input-icon" />
                <input type="date" value={novaSesija.datumPocetka} min={minDateString()} onChange={(e) => setNovaSesija({ ...novaSesija, datumPocetka: e.target.value })} />
              </div>
              <div className="datetime-field">
                <FiClock className="input-icon" />
                <input type="time" value={novaSesija.vremePocetka} onChange={(e) => setNovaSesija({ ...novaSesija, vremePocetka: e.target.value })} />
              </div>
              <div className="datetime-field">
                <FiCalendar className="input-icon" />
                <input type="date" value={novaSesija.datumKraja} min={novaSesija.datumPocetka || minDateString()} onChange={(e) => setNovaSesija({ ...novaSesija, datumKraja: e.target.value })} />
              </div>
              <div className="datetime-field">
                <FiClock className="input-icon" />
                <input type="time" value={novaSesija.vremeKraja} onChange={(e) => setNovaSesija({ ...novaSesija, vremeKraja: e.target.value })} />
              </div>
              <div className="datetime-plus">
                <button type="button" className="plus-btn" onClick={handleAddSesija}>
                  <FiPlusCircle />
                </button>
              </div>
            </div>

            {sesijaError && (
              <div className="sesija-error">
                {sesijaError}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
