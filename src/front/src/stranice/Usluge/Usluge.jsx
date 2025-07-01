import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
import Strelica from "./strelica.png";
import "./Usluge.css";
import React, { useState, useEffect } from "react";
import Traka from "../../komponente/TrakaUsluge";
import { useStep } from './StepContext';
import NextButton from '../../komponente/Dugme';

function Usluge()
{

  const [naziv, setNaziv] = useState("");
  const [datum, setDatum] = useState("");
  const [vremePocetno, setVremePocetno] = useState("");
  const [lokacija, setLokacija] = useState("");
  const { currentStep } = useStep();


  useEffect(() => {
    for (let i = 1; i <= 4; i++) {
      const step = document.getElementById(`step-${i}`);
      const label = document.getElementById(`label-${i}`);
      const bullet = document.getElementById(`bullet-${i}`);

      if (step && label && bullet) {
        if (i <= currentStep) {
          step.classList.add("active");
        } else {
          step.classList.remove("active");
        }
      }
    }

    const progress = document.getElementById("progress-line");
    if (progress) {
      const percent = ((currentStep) / 4) * 100;
      progress.style.width = `${percent}%`;
    }
  }, [currentStep]);

    


    const validate = () => {
        if (!naziv || !datum || !vremePocetno || !lokacija) {
            alert("Molimo popunite sva obavezna polja označena zvezdicom.");
            return false;
        }

        return true
        
    };
    return(
        <>
            <Heder/>
            
            <div id="gornji-deo">

                <div id="kreiraj-dogadjaj">
                    <img src={Strelica} id="strelica" />
                    <p id="tekst-dogadjaj">Kreiraj svoju uslugu</p>
                </div>

                <Traka/>

            </div>

            <div id="forma-usluge">

                <h2 className="sekcija-naslov">Opis događaja</h2>
                <div className="forma-red">
                    <label className="label-levo">Naziv Usluge <span className="zvezdica">*</span></label>
                    <input
                        className="input-siroki"
                        type="text"
                        placeholder="Unesite naziv vašeg događaja"
                        value={naziv}
                        onChange={(e) => setNaziv(e.target.value)}
                    />
                </div>

                <h2 className="sekcija-naslov">Datum i vreme</h2>

                <div className="forma-red">
                    <label className="label-levo">Sesije <span className="zvezdica">*</span></label>

                    <div className="flex-datum-vreme">
                    <div className="mini-blok">
                        <label>Početan datum <span className="zvezdica">*</span></label>
                        <input
                        type="date"
                        value={datum}
                        onChange={(e) => setDatum(e.target.value)}
                        />
                    </div>
                    <div className="mini-blok">
                        <label>Početno vreme <span className="zvezdica">*</span></label>
                            <input
                            type="time"
                            value={vremePocetno}
                            onChange={(e) => setVremePocetno(e.target.value)}
                            />
                    </div>
                    <div className="mini-blok">
                        <label>Završno vreme</label>
                        <input type="time" />
                    </div>
                    <button className="btn-add" aria-label="Dodaj uslugu">+</button>
                    </div>
                </div>

                <h2 className="sekcija-naslov">Lokacija</h2>

                <div className="forma-red">
                    <label className="label-levo">Gde će se vaš događaj održati <span className="zvezdica">*</span></label>
                    <select className="input-siroki"  value={lokacija}
                        onChange={(e) => setLokacija(e.target.value)}>
                    <option value="" selected disabled>Izaberite lokaciju</option>
                    <option>Beograd</option>
                    <option>Novi Sad</option>
                    <option>Niš</option>
                    </select>
                </div>

                <h2 className="sekcija-naslov">Dodatne Informacije</h2>

                <div className="forma-red">
                    <label className="label-levo">Opis Događaja</label>
                    <textarea className="textarea-siroka" placeholder="Ovde ostavljamo detaljan opis događaja"></textarea>
                </div>

                <div id="dugme-nastavi">
                    <NextButton onValidate={validate} nextPage={'/cene-usluge'} />
                </div>

            </div>

            <Footer/>


        </>
    );
}

export default Usluge;