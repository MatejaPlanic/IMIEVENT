import React, { useEffect, useState } from "react";
import "./JavniProfil.css";
import profil from './profil.png';
import config from "../config";
import arsenal from "./arsenal.jpg";
import Loader, { CenteredLoader } from "./Loader";
import slika from "./profil.png";
function StatCard({ label, value, onClick }) {
  return (
    <div 
      className="profil-stat-card" 
      onClick={onClick} 
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <div className="profil-stat-label">{label}</div>
      <div className="profil-stat-value">{value}</div>
    </div>
  );
}

const JavniProfil = ({ idkorisnika }) => {
  const [korisnik, setKorisnik] = useState(null);
  const [ja, setJa] = useState(null);
  const [sviPraceni, setSviPraceni] = useState([]);
  const [prati, setPrati] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [dogadjaji, setDogadjaji] = useState([]);
  const [showDogadjaji, setShowDogadjaji] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [strana, setStrana] = useState(1);
  const [velicinaStrane] = useState(3);
  const [imaJos, setImaJos] = useState(false);

  const todayString = () => new Date().toISOString().split("T")[0];

  const idOf = (x) => x?.id || x?._id || x?.Id || x?.ID || "";
  const titleOf = (x) => x?.naziv || x?.nazivDogadjaja || x?.nazivResursa || "Bez naziva";
  const subOf = (x) => x?.lokacijaDogadjaja || x?.lokacija || x?.opis || "";
  const imgOf = (x) => {
    const b64 = x?.slikaBase64 || x?.slikaDogadjaja || x?.SlikaDogadjaja || x?.slika || null;
    return b64 ? (b64.startsWith("data:") ? b64 : `data:image/png;base64,${b64}`) : null;
  };

  const goTo = (id) => window.location.href = `/dogadjaj/${id}`;

  const fetchKorisnici = async () => {
    try {
      const [resJa, resKorisnik, resPraceni] = await Promise.all([
  fetch(`${config.baseURL}/api/DajKorisnika`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }),
  fetch(`${config.baseURL}/api/DajKorisnika/po-id/${idkorisnika}`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }),
  fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      ]);

      setJa(await resJa.json());
      setKorisnik(await resKorisnik.json());
      setSviPraceni(await resPraceni.json());
    } catch (err) {
      console.error("Greška prilikom dohvatanja korisnika:", err);
    }
  };
useEffect(() => {
  const load = async () => {
    await fetchKorisnici();
  };
  load();
}, [idkorisnika, refresh]);


  useEffect(() => {
    if (sviPraceni && idkorisnika) {
      setPrati(sviPraceni.some(k => String(k.id) === String(idkorisnika)));
    }
  }, [sviPraceni, idkorisnika]);

  const prikaziDogadjaje = async (novaStrana = 1) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${config.baseURL}/api/SaljiDogadjaje/filtrirani`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ korisnikId: idkorisnika, strana: novaStrana, velicinaStrane })
      });
      const data = await res.json();
      setDogadjaji(data.dogadjaji || []);
      setImaJos(data.hasNextPage);
      setStrana(novaStrana);
      setShowDogadjaji(true);
    } catch (err) {
      console.error(err);
      setError("Greška prilikom dohvatanja događaja");
    } finally {
      setLoading(false);
    }
  };

  const sledecaStrana = () => { if (imaJos) prikaziDogadjaje(strana + 1); };
  const prethodnaStrana = () => { if (strana > 1) prikaziDogadjaje(strana - 1); };

  const dodaj = async () => {
    try {
  await fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${idkorisnika}`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
  if (localStorage.getItem("token")) {
        await fetch(`${config.baseURL}/api/Aktivnost`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
          body: JSON.stringify({ Tip: "Pracenja", Aktinovst: `Zapratili ste korisnika: ${korisnik.username}`, datum: todayString() })
        });
      }
      setRefresh(prev => !prev);
    } catch (err) { console.error(err); }
  };

  const izbrisi = async () => {
    for(const korisnik of sviPraceni)
    {
      if(String(korisnik) === String(idkorisnika))
      {        
        return;
      }
    }
    try {
  await fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${idkorisnika}`, { method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
  if (localStorage.getItem("token")) {
        await fetch(`${config.baseURL}/api/Aktivnost`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
          body: JSON.stringify({ Tip: "Otpracenja", Aktinovst: `Otpratili ste korisnika: ${korisnik.username}`, datum: todayString() })
        });
      }
      setRefresh(prev => !prev);
    } catch (err) { console.error(err); }
  };

  if (!korisnik) return (
    <CenteredLoader text="Učitavanje profila…" minHeight={320} />
  );

  const datum = korisnik.datumRodjenja ? new Date(korisnik.datumRodjenja).toLocaleDateString() : "";

  return (
    <>
      <div className="profil-javni-container">
        {/* Profil header */}
        <div className="profil-header">
          <div className="profil-header-gore">
            <img
              src={korisnik?.slikaBase64 != null
                ? `data:image/jpeg;base64,${korisnik?.slikaBase64}`
                : slika}
              alt={korisnik?.ime}
              className="profil-slika"
            />

            <div className="profil-prati-zaprati">
              <div className="profil-brojke">
                <div className="brojka">
                  <p className="brojka-labela">Prati</p>
                  <p className="brojka-vrednost">{korisnik?.brojPracenih}</p>
                </div>
                <div className="brojka">
                  <p className="brojka-labela">Pratioci</p>
                  <p className="brojka-vrednost">{korisnik?.brojPratioca}</p>
                </div>
              </div>
              {String(ja?.id) !== String(idkorisnika) && (
                prati ? (
                  <button className="profil-header-goreb" onClick={izbrisi}>Otprati</button>
                ) : (
                  <button className="profil-header-goreb" onClick={dodaj}>Prati</button>
                )
              )}
            </div>
          </div>
          <h2>{korisnik?.ime} {korisnik?.prezime}</h2>
          <p className="profil-opis">{korisnik?.omeni || "Ovaj korisnik još nema opis."}</p>
        </div>

        {/* Srednji deo */}
        <div className="profil-srednji-deo">
          <div className="profil-datum">
            <p className="profil-datum-datumtekst">Rodjen/a:</p>
            <p className="profil-datum-datum">{datum || "?????"}</p>
          </div>
          <div className="profil-zanimanja">
            <p className="profil-zanimanjaTekst">Cime se bavim:</p>
            <p className="profil-zanimanjap">{korisnik?.zanimanje || "?????"}</p>
          </div>
        </div>

        {/* Interesovanja */}
        <div className="profil-interesovanja">
          <h3>Interesovanja</h3>
          {korisnik?.interesovanja?.length > 0 ? korisnik.interesovanja.map((i, idx) => (
            <div key={idx} className="interesovanje-blok">
              <h4>{i.kategorija}</h4>
              <div className="tag-container">
                {Array.isArray(i.tagovi) && i.tagovi.length > 0 ? i.tagovi.map((tag, tIdx) => (
                  <span key={tIdx} className="tag">{tag}</span>
                )) : <p style={{color: "gray"}}>Nema tagova.</p>}
              </div>
            </div>
          )) : <p>Korisnik još nije dodao interesovanja.</p>}
        </div>

        {/* Stat cards */}
        <div className="profil-stats-row">
          <StatCard label="Broj kreiranih događaja" value={korisnik?.brojKreiranihDogadjaja} onClick={() => prikaziDogadjaje(1)} />
          <StatCard label="Broj kreiranih resursa" value={korisnik?.brojKreiranihResursa} />
        </div>
      </div>

      {/* Popup dogadjaji */}
      {showDogadjaji && (
        <div className="pp-overlay" onClick={() => setShowDogadjaji(false)}>
          <div className="pp-box" onClick={e => e.stopPropagation()}>
            <div className="pp-head">
              <h3>Kreirani Dogadjaji</h3>
              <button className="pp-close" onClick={() => setShowDogadjaji(false)}>✕</button>
            </div>

            {loading && (
              <div className="pp-state"><CenteredLoader text="Učitavanje događaja…" minHeight={160} /></div>
            )}
            {error && !loading && <div className="pp-err">{error}</div>}

            {!loading && !error && dogadjaji.length > 0 && (
              <>
                <div className="pp-grid">
                  {dogadjaji.map((x, i) => (
                    <div key={idOf(x) || i} className="pp-card" onClick={() => goTo(idOf(x))}>
                      <img className="pp-img" src={imgOf(x) || arsenal} alt={titleOf(x)} />
                      <div className="pp-body">
                        <div className="pp-title">{titleOf(x)}</div>
                        {subOf(x) && <div className="pp-sub">{subOf(x)}</div>}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="pp-pagination">
  {strana > 1 && (
    <button onClick={prethodnaStrana}>← Prethodna</button>
  )}
  <span>Strana {strana}</span>
  {imaJos && (
    <button onClick={sledecaStrana}>Sledeća →</button>
  )}
</div>
              </>
            )}

            {!loading && !error && dogadjaji.length === 0 && <div className="pp-state">Nema stavki.</div>}
          </div>
        </div>
      )}
    </>
  );
};

export default JavniProfil;
