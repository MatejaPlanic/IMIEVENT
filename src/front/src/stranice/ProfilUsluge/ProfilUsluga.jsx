import React, { useState,useEffect } from "react";
import "./ProfilUsluge.css";
import slika1 from "./concert.jpg";
import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
import { useParams } from "react-router-dom";
import HederLogovan from "../../komponente/HederLogovan";

export default function ProfilUsluge() {
 const { id } = useParams();
 const [usluga,setUsluga] = useState();
 const [Sslike,setSslike]= useState();
 const [PocetnaSlika,setPocetnaSlika]=useState();
 const [korisnikid,setKorisnikid]=useState("");
 const [korisnik,setKorisnik]=useState();
 const [recenice,setRecenice]=useState([]);
 const [korisnikopis,setKorisnikopis]=useState();
 function izvuciTriRecenice(tekst) {
  if (typeof tekst !== "string") return [];
  return tekst
    .split(".")
    .map(r => r.trim())
    .filter(r => r.length)
    .slice(0, 3);
}
useEffect(() => {
  const token = sessionStorage.getItem("token");
    console.log(token);
     const UzmiUslugu = async () => {
    try {
      const res = await fetch(`http://localhost:5167/api/VratiUslugu?id=${id}`);
      const data = await res.json();
      setUsluga(data);
      console.log(data.korisnikId);
      setKorisnikid(data.korisnikId);
    } catch (err) {
      console.error("Greška prilikom dohvatanja usluge:", err);
    }
  };
UzmiUslugu();
       
}, [id]);

useEffect(() =>{
const UzmiKorisnika = async () => {
    try {
      const res = await fetch(`http://localhost:5167/api/VratiKorisnikaUsluga?idKorisnika=${korisnikid}`, {
        headers: {
        },
      });
      const data = await res.json();
      setKorisnik(data);
      console.log(data)
      setKorisnikopis(data.omeni ?data.omeni : "" );
    } catch (err) {
      console.error("Greška prilikom dohvatanja korisnika:", err);
    }
  };
  UzmiKorisnika();
},[korisnikid])

useEffect(() => {
  
    const prveTri = izvuciTriRecenice(korisnikopis);
    setRecenice(prveTri);
  
}, [korisnikopis]);

    return (
        <>
        <HederLogovan></HederLogovan>
         
        <div className="ProfilUsluge">
            <div className="Uslugaa">
            <div className="Usluga">
            <div className="Slikaklasa">
              <img src={usluga?.slike ? `data:image/jpeg;base64,${usluga?.slike[0]}` : "" } className="Slika" alt="aa" >
              </img>
              </div>
              <div className="Ovojejako">
                <h2>{usluga?.naziv}</h2>
              </div>
              <div className="Ovojejakoh5">
                <h5>{usluga?.opis}</h5>
              </div>
             
            <div className="NajjeftinijaKarta">
                <h4>{usluga?.nizCena[0]?.nazivUsluge}</h4>
                <p>
            {usluga?.nizCena[0]?.cenaUsluge} - {usluga?.nizCena[0]?.nacinNaplacivanja}
            </p>
            </div>
            </div>
            
            </div>
            <div className="Podaci">
            <div className="Meni">
              {usluga?.nizCena.map((cena,i) => {
                return(<div className="Karticazacene">
                <img
                 src={
                    usluga?.slike?.[i]
                    ? `data:image/jpeg;base64,${usluga?.slike[i]}`
                    : `data:image/jpeg;base64,${usluga?.slike?.[usluga?.slike?.length - 1] || ""}`}
                    alt=""
                    className="slika"
                    />
                <div className="opiscene">
                    <h6>{cena?.nazivUsluge ? cena?.nazivUsluge : ""}</h6>
                    <p>{cena?.cenaUsluge ? cena?.cenaUsluge : ""} - {cena?.nacinNaplacivanja? cena?.nacinNaplacivanja : ""}</p>
                </div>
                
              </div>)
              })}
              
            </div>
            <div className="ProfilKorisnika">
                <div className="BoxLevaStrana">
                    <div id="slika">
                    <img src={ korisnik?.slika
                    ? `data:image/jpeg;base64,${korisnik?.slika}`
                    : `data:image/jpeg;base64,${korisnik?.slika || ""}`} alt="" className="aa"/>
                    </div>
                    <div className="manjestvari">
                    <h3>{korisnik?.username}</h3>
                    <p>{korisnik?.zanimanje}</p>
                    </div>
                </div>
                <div className="OpisKorisnika">
                     {recenice.length === 0 && <p>Opis nije dostupan</p>}
                    {recenice.map((r, i) => (
                    <div key={i} className="Opis">{r}.</div>
                    ))}
</div>

            </div>
           <div className="Zajedno">
            <div className="Galerija">
                
                <h2>Galerija</h2>
                <div className="slike">
                <div className="VelikaSlika">
                    <img src={ usluga?.slike?.[0]
                    ? `data:image/jpeg;base64,${usluga?.slike[0]}`
                    : `data:image/jpeg;base64,${usluga?.slike?.[usluga?.slike?.length - 1] || ""}`} alt="" className="VelikaSlika1"/>
                </div>
                <div className="slika1manja">
                     <img src={ usluga?.slike?.[1]
                    ? `data:image/jpeg;base64,${usluga?.slike[1]}`
                    : `data:image/jpeg;base64,${usluga?.slike?.[usluga?.slike?.length - 1] || ""}`} alt="" className="malaslika"/>
                     <img src={ usluga?.slike?.[2]
                    ? `data:image/jpeg;base64,${usluga?.slike[2]}`
                    : `data:image/jpeg;base64,${usluga?.slike?.[usluga?.slike?.length - 1] || ""}`} alt="" className="malaslika"/>
                </div>
                </div>
            </div>
            <div className="iznadTagovi">
            <div className="Tagovi">
            <h3>Kategorije</h3>  
            <div className="tg">
          
            {usluga?.kategorije.map((kategorija,i) => {
                return(
                    <span key={i} id="tag">{kategorija}</span>
                )
                })
            
            }


            </div>
            </div>
            <div className="opissire">
            <p>{usluga?.opis}</p>
            <p>{usluga?.lokacija}</p>
            </div>
        </div>
        </div>
        </div>

        </div>
        <Footer></Footer>
        </>
    );

}