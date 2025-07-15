import HederLogovan from "../../komponente/HederLogovan"
import Footer from "../../komponente/Footer";
import Traka from "../../komponente/TrakaUsluge";
import Strelica from "./strelica.png";
import "./CeneUsluge.css";
import NextButton from "../../komponente/Dugme";
import React, { useState } from "react";
import { useStep } from "./StepContext";
import { useNavigate } from "react-router-dom";


export default function CeneUsluga() {
  const { uslugaPodaci, setUslugaPodaci,currentStep,setCurrentStep } = useStep();

  const [nazivUsluge, setNazivUsluge] = useState("");
  const [cenaUsluge, setCenaUsluge] = useState("");
  const [nacinNaplacivanja, setNacinNaplacivanja] = useState("");
  const navigate = useNavigate();
  const handleAddCena = () => {
    if (nazivUsluge && cenaUsluge && nacinNaplacivanja) {
      const novaCena = {
        nazivUsluge,
        cenaUsluge: parseFloat(cenaUsluge),
        nacinNaplacivanja
      };

      setUslugaPodaci(prev => ({
        ...prev,
        nizCena: [...(prev.nizCena || []), novaCena]
      }));

      setNazivUsluge("");
      setCenaUsluge("");
      setNacinNaplacivanja("");
    }
  };

  const isValid = nazivUsluge && cenaUsluge && nacinNaplacivanja;


    const handleRemoveCena = (index) => {
        setUslugaPodaci(prev => ({
            ...prev,
            nizCena: prev.nizCena.filter((_, i) => i !== index)
        }));
    };

  return (
    <>
      <HederLogovan />
      <div id="gornji-deo">
        <div id="kreiraj-dogadjaj">
          <img 
          src={Strelica} 
          id="strelica" 
           onClick={() => {
            if (currentStep > 1) {
              setCurrentStep(prev => prev - 1);
            }
            navigate("/usluge");
          }}
          />
          <p id="tekst-dogadjaj">Kreiraj svoju uslugu</p>
        </div>
        <Traka />
      </div>

      <div className="sadrzaj-cena">

        {uslugaPodaci.nizCena && uslugaPodaci.nizCena.length > 0 && (
          <div className="prikaz-cena">
            {uslugaPodaci.nizCena.map((cena, idx) => (
              <p key={idx} onClick={()=>handleRemoveCena(idx)}>
                {cena.nazivUsluge} – {cena.cenaUsluge} / {cena.nacinNaplacivanja}
              </p>
            ))}
          </div>
        )}
        <div className="input-row">
          <div className="input-group">
            <label>Naziv usluge</label>
            <input
              type="text"
              placeholder="Unesite naziv usluge"
              value={nazivUsluge}
              onChange={(e) => setNazivUsluge(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Cena usluge</label>
            <input
              type="number"
              placeholder="0.00"
              step="0.01"
              min="0"
              value={cenaUsluge}
              onChange={(e) => setCenaUsluge(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Način naplaćivanja</label>
            <input
              type="text"
              placeholder="Sat"
              value={nacinNaplacivanja}
              onChange={(e) => setNacinNaplacivanja(e.target.value)}
            />
          </div>
          <button
            className="btn-add"
            aria-label="Dodaj uslugu"
            onClick={handleAddCena}
            disabled={!isValid}
          >
            +
          </button>
        </div>

        <div id="divCene">
          <NextButton nextPage={"/mediji"} />
        </div>
      </div>

      <Footer />
    </>
  );
}
