import "./PregledUsluge.css";
import HederLogovan from "../../komponente/HederLogovan";
import Traka from "../../komponente/TrakaUsluge";
import Footer from "../../komponente/Footer";
import { useNavigate } from "react-router-dom";
import Strelica from "./strelica.png";
import { useStep } from "./StepContext";
import NextButton from "../../komponente/Dugme";
import config from "../../config";
import React, { useEffect } from "react";
export default function PregledUsluge() {
  const navigate = useNavigate();
  const{uslugaPodaci,setUslugaPodaci,resetStep,currentStep,setCurrentStep} = useStep();
  function todayString() {
    const d = new Date();
    return d.toISOString().split("T")[0]; 
  }
useEffect(() => {
        if (currentStep !== 3) {
            setCurrentStep(3);
        }
        if(uslugaPodaci.naziv === "")
          navigate("/usluge");
    }, [currentStep, setCurrentStep]);
   const handleSubmit = async () =>{
        try {
            const res = await fetch(`${config.baseURL}/api/RegistrujUslugu`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json", 
                "Authorization": "Bearer " + localStorage.getItem("token"),
            },
            body: JSON.stringify(uslugaPodaci),
            });

            if (res.ok) {
                    await fetch(`${config.baseURL}/api/Aktivnost`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: "Bearer " + localStorage.getItem("token"),
                      },
                      body: JSON.stringify({
                        Tip: "Kreiranje Usluga",
                        Aktinovst: `Kreirali ste uslugu: ${uslugaPodaci.naziv}`,
                        datum: todayString(),
                      }),
                    });
                resetStep();
                navigate("/pocetna")
            } else {
                alert("Greška pri slanju");
            }

            
        } 
        catch (err) {
            console.error("Greška:", err);
        }

           

    }


  return (
    <div className="page-shell">
      <HederLogovan />
      <main className="page-content">
      <div id="gornji-deo">
        <div id="kreiraj-dogadjaj">
          <img src={Strelica} id="strelica" onClick={() => {
            if (currentStep > 1) {
              setCurrentStep(prev => prev - 1);
            }
            navigate(-1);
          }} />
          <p id="tekst-dogadjaj">Pregled usluge</p>
        </div>
        <Traka />
      </div>

  <div id="pregled-container">
        <div id="leva-strana">

          <div id="slika-tagovi">  
            {uslugaPodaci.SlikeBase64.length > 0 && (
                <img
                src={uslugaPodaci.SlikeBase64[0]}
                alt="Usluga slika"
                className="glavna-slika"
                />
            )}
            <div className="tagovi-pregled">
                {uslugaPodaci.Kategorije.map((k, i) => (
                <span key={i} className="tag-pregled">{k}</span>
                ))}
            </div>
          </div>

          <div className="sekcija-pregled">
            <h3>Raspoložive usluge:</h3>
            {uslugaPodaci.nizCena.map((usluga, i) => (
              <div key={i} className="usluga-kartica">
                {usluga.slika && (
                  <img src={usluga.slika} alt="slika usluge" />
                )}
                <div>
                  <p className="naziv-usluge">{usluga.nazivUsluge}</p>
                  <p>{usluga.cenaUsluge} RSD / {usluga.nacinNaplacivanja}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div id="desna-strana">
          <h2>{uslugaPodaci.naziv}</h2>
          <div className="info-vreme-lokacija">
            {uslugaPodaci.nizSesija.length > 0 && (
              <>
                <p>
                  {uslugaPodaci.nizSesija[0].datum}{" "}
                  {uslugaPodaci.nizSesija[0].vremePocetno} -{" "}
                  {uslugaPodaci.nizSesija[uslugaPodaci.nizSesija.length - 1].vremeKrajnje}
                </p>
              </>
            )}
            <p>{uslugaPodaci.lokacija}</p>
          </div>
          <p className="opis-usluge">{uslugaPodaci.opis}</p>

          {uslugaPodaci.nizSesija.length > 0 && (
            <div className="karte-sesije">
              <h3>Vaše sesije</h3>
              {uslugaPodaci.nizSesija.map((sesija, i) => (
                <div key={i} className="karta-red">
                  <div className="karta-levo">Sesija {i + 1}</div>
                  <div className="karta-desno">
                    <span>{sesija.datum}</span>
                    <span>{sesija.vremePocetno} - {sesija.vremeKrajnje}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div id="dugme-pregled">
            <NextButton onClick={handleSubmit}></NextButton>
          </div>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
}
