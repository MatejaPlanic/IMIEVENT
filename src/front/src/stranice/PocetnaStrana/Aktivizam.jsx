import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import KarticaSaDogadjajem from "./KarticaSaDogadjajem";
import "./Aktivizam.css";

export default function Aktivizam() {
  const navigate = useNavigate();

  const [dogadjajiBeograd, setDogadjajiBeograd] = useState([]);
  const [dogadjajiKragujevac, setDogadjajiKragujevac] = useState([]);
  const [dogadjajiFilter, setDogadjajiFilter] = useState([]);

  const handleClick = (dogadjaj) => {
    navigate(`/dogadjaj/${dogadjaj.id}`);
  };

  const fetchFiltered = async (grad, setGrad,interesovanje) => {
    try {
      const res = await fetch("http://localhost:5167/api/SaljiDogadjaje/filtrirani", {
        method: "POST",
        headers: { "Content-Type": "application/json"
        },
        body: JSON.stringify({
          naziv: "",
          cenaDogadjaja: null,
          lokacija: grad ? grad : "",
          datumOd: null,
          datumDo: null,
          interesovanja: interesovanje ? interesovanje : null,
          strana: 1,
          velicinaStrane: 6
        }),
      });

      if (!res.ok) throw new Error(`Greška za grad: ${grad}`);
      const data = await res.json();
      setGrad(data.dogadjaji);
    } catch (err) {
      console.error("Fetch greška:", err);
    }
  };

  useEffect(() => {
    fetchFiltered("Beograd", setDogadjajiBeograd,null);
    fetchFiltered("Kragujevac", setDogadjajiKragujevac,null);
     fetchFiltered("", setDogadjajiFilter,["Drugo"]);
  }, []);

  const renderDogadjaji = (naslov, lista) => (
    <div id="aktivizamdeo">
      <h3>
        Istražite <b>{naslov}</b>
      </h3>
      <div id="kartice">
        <p>‹</p>
        <div id="grid">
          {lista.slice(0, 6).map((dogadjaj, index) => {
            const prvaSesija = dogadjaj.sesija;
            const datumDetalj = prvaSesija
              ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-RS", {
                  day: "2-digit",
                  month: "2-digit",
                })
              : "";

            const datum = prvaSesija
              ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-RS", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "";

            const cena = dogadjaj.karta?.cena ?? "Besplatno";
            const imageBase64 = dogadjaj.slika
              ? `data:image/jpeg;base64,${dogadjaj.slika}`
              : undefined;

            return (
                <div className="Aktivizam">
              <KarticaSaDogadjajem 
                key={index}
                id={dogadjaj.id}
                image={imageBase64}
                title={dogadjaj.naziv || "?????"}
                date={datum}
                tip={dogadjaj.tip}
                lokacija={dogadjaj.lokacija}
                datumDetalj={datumDetalj}
                cena={cena}
                onClickFun={() => handleClick(dogadjaj)}
               />
               </div>
            );
          })}
        </div>
        <p>›</p>
      </div>
    </div>
  );

  return (
    <div id="aktivizam">
      {renderDogadjaji("Beograd", dogadjajiBeograd)}
      {renderDogadjaji("Kragujevac", dogadjajiKragujevac)}
      {renderDogadjaji("Drugo", dogadjajiFilter)}
    </div>
  );
}
