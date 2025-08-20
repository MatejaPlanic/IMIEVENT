import React, { useEffect, useState } from "react";
import "./JavniProfil.css";
import profil from './profil.png'
import config from "../config";


function StatCard({ label, value, onClick }) {
  return (
    <div className="profil-stat-card" onClick={onClick}>
      <div className="profil-stat-label">{label}</div>
      <div className="profil-stat-value">{value}</div>
    </div>
  );
}

const JavniProfil = ({ idkorisnika }) => {
  const [refresh, setRefresh] = useState(false);
  const [korisnik,setKorisnik]= useState();
  const [ja,setJa]= useState();
  const [sviPraceni,setSviPraceni]=useState();
  console.log(idkorisnika)
  useEffect(()=>{
    fetch(`${config.baseURL}/api/DajKorisnika`,{
      headers: {
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`
                }

  useEffect(() => {
    fetch(`http://localhost:5167/api/DajKorisnika`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setJa(data);
        console.log(data);
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });

    const resultat = fetch(`${config.baseURL}/api/DajKorisnika/po-id/${idkorisnika}`,{
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("Primljena interesovanja:", data.interesovanja);
        setKorisnik(data);
        console.log(data);
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });
        console.log(korisnik);
       fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`,{
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setSviPraceni(data);
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });
       
        
  },[idkorisnika, refresh])
function todayString() {
  const d = new Date();
  return d.toISOString().split("T")[0];
}
  function dodaj(){
    fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${idkorisnika}`,{

  function dodaj() {
    fetch(
      `http://localhost:5167/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${idkorisnika}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      }
    )
      .then((res) => res.text())
      .then((data) => {
        const token = sessionStorage.getItem("token");
        if (token) {
          fetch(`${config.baseURL}/api/Aktivnost`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              Tip: "Pracenja",
              Aktinovst: `Zapratili ste korisnika: ${korisnik.username}`,
              datum: todayString(),
            }),
          }).catch(() => {});
        }
        setRefresh(prev => !prev);
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });
  }

  function izbrisi(){
    fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${idkorisnika}`,{
      method:"DELETE",
      headers: {
                    
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`
                }
    }).then((res) => res.text())
      .then((data) => {
        const token = sessionStorage.getItem("token");
        if (token) {
          fetch(`${config.baseURL}/api/Aktivnost`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              Tip: "Otpracenja",
              Aktinovst: `Otpratili ste korisnika: ${korisnik.username}`,
              datum: todayString(),
            }),
          }).catch(() => {});
        }
        setRefresh(prev => !prev);
      })
      .catch((err) => {
        console.error("Greška prilikom skidanja korisnika:", err);
      });
  }

  const datum = korisnik
    ? new Date(korisnik.datumRodjenja).toLocaleDateString()
    : "";
  const prati = sviPraceni?.includes(idkorisnika);

  if (!korisnik) {
    return (
      <div style={{ textAlign: "center", marginTop: "5vh" }}>Učitavanje...</div>
    );
  }

  return (
    <div className="profil-javni-container">
      <div className="profil-header">
        <div className="profil-header-gore">
          <img
            src={
              korisnik?.slikaBase64
                ? `data:image/jpeg;base64,${korisnik?.slikaBase64}`
                : "https://ui-avatars.com/api/?name=" +
                  encodeURIComponent(
                    korisnik?.ime || korisnik?.username || "Korisnik"
                  )
            }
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

            {String(ja?.id) !== String(idkorisnika) &&
              (prati ? (
                <button className="profil-header-goreb" onClick={izbrisi}>
                  Otprati
                </button>
              ) : (
                <button className="profil-header-goreb" onClick={dodaj}>
                  Prati
                </button>
              ))}
          </div>
        </div>
        <h2>
          {korisnik?.ime} {korisnik?.prezime}
        </h2>
        <p className="profil-opis">
          {korisnik?.omeni || "Ovaj korisnik još nema opis."}
        </p>
      </div>

      <div className="profil-srednji-deo">
        <div className="profil-datum">
          <p className="profil-datum-datumtekst">Rođen/a:</p>
          <p className="profil-datum-datum">{datum || "?????"}</p>
        </div>
        <div className="profil-zanimanja">
          <p className="profil-zanimanjaTekst">Čime se bavim:</p>
          <p className="profil-zanimanjap">{korisnik?.zanimanje || "?????"}</p>
        </div>
      </div>

      <div className="profil-interesovanja">
        <h3>Interesovanja</h3>
        {korisnik?.interesovanja && korisnik.interesovanja.length > 0 ? (
          korisnik.interesovanja.map((interesovanje, index) => (
            <div key={index} className="interesovanje-blok">
              <h4>{interesovanje.kategorija}</h4>
              <div className="tag-container">
                {Array.isArray(interesovanje.tagovi) &&
                interesovanje.tagovi.length > 0 ? (
                  interesovanje.tagovi.map((tag, i) => (
                    <span key={i} className="tag">
                      {tag}
                    </span>
                  ))
                ) : (
                  <p style={{ color: "gray" }}>Nema tagova.</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>Korisnik još nije dodao interesovanja.</p>
        )}
      </div>

      
      <div className="profil-stats-row">
        <StatCard
          label="Broj kreiranih događaja"
          value={korisnik?.brojKreiranihDogadjaja}
          onClick={() => {
            setMode("dogadjaji");
            setOpen(true);
          }}
        />
        <StatCard
          label="Broj kreiranih resursa"
          value={korisnik?.brojKreiranihResursa}
          onClick={() => {
            setMode("resursi");
            setOpen(true);
          }}
        />
      </div>

      
      <PopupLista
        open={open}
        onClose={() => setOpen(false)}
        mode={mode}
        korisnikId={idkorisnika}
      />
    </div>
  );
};

export default JavniProfil;
