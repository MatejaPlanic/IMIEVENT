import React, { useEffect} from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../PocetnaStrana/KarticaSaDogadjajem"
import "./OmiljeniDogadjaji.css"
import KarticaSaDogadjajem from "../PocetnaStrana/KarticaSaDogadjajem";
import HederLogovan from "../../komponente/HederLogovan";
import Loader, { CenteredLoader } from "../../komponente/Loader";
import Footer from "../../komponente/Footer";
import config from "../../config";
export default function OmiljeniDogadjaji(){
    const navigate = useNavigate();
    const [omiljeni,setOmiljeni] = useState([]);
  const token = localStorage.getItem("token");
  const [refresh, setRefresh] = useState(false);
  const [loading, setLoading] = useState(true);
    const handleClick = (dogadjaj) => {
    navigate(`/dogadjaj/${dogadjaj.id}`);
  };
  useEffect(() =>{
    setLoading(true);
    fetch(`${config.baseURL}/api/OmiljeniDogadjaji/VratiOmiljeneDogadjaje`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then((res) => res.json())
          .then((data) => {
            setOmiljeni(
             data
            );
      setLoading(false);
          })
          .catch((err) => {
            console.error("Greška prilikom dohvatanja omiljenih Dogadjaja:", err);
      setLoading(false);
          });
      }, [refresh]);

    return(
    <div className="CelaStrana">
        <HederLogovan></HederLogovan>
        
        <div className="OmiljeniDogadjajiBox">
            <h2 className="naslov">Omiljeni događaji</h2>
            <div className="grid">
            {loading ? (
              <CenteredLoader text="Učitavanje omiljenih…" />
            ) : omiljeni.map((omiljen,i) =>{
            const prvaSesija = omiljen.sesija;
            const datumDetalj = prvaSesija
              ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-Latn-RS", {
                  day: "2-digit",
                  month: "2-digit",
                })
              : "";

            const datum = prvaSesija
              ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-Latn-RS", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "";

            const cena = omiljen.karta?.cena ?? "Besplatno";
            const imageBase64 = omiljen.slika
              ? `data:image/jpeg;base64,${omiljen.slika}`
              : undefined;
              return(
                    <KarticaSaDogadjajem 
                    key={i}
                    id={omiljen.id}
                    image={imageBase64}
                    title={omiljen.naziv || "?????"}
                    date={datum}
                    tip={omiljen.tip}
                    lokacija={omiljen.lokacija}
                    datumDetalj={datumDetalj}
                    cena={cena}
                    onClickFun={() => handleClick(omiljen)}
                    onZvezdicaKlik={() => setRefresh(prev => !prev)}
                    />
              )
                })}
            </div>
        </div>
        <Footer></Footer>
    </div>
    )

}
