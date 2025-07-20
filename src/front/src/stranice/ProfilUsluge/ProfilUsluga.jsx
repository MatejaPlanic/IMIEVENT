import React, { useState,useEffect } from "react";
import "./ProfilUsluge.css";
import slika1 from "./concert.jpg";
import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
import { useParams } from "react-router-dom";
export default function ProfilUsluge() {
 const { id } = useParams();
 const [usluga,setUsluga] = useState();
 const [Sslike,setSslike]= useState();
 const [PocetnaSlika,setPocetnaSlika]=useState();
useEffect(() =>{
    
    const UzmiUslugu = async()=>{
        console.log("id iz URL-a:", id);
        const resultat = await fetch(`http://localhost:5167/api/VratiUslugu?id=${id}`, {
        }
        ).then((resultat)=>resultat.json())
        .then((data)=>{
            setUsluga(data);
            console.log(data);
            
        }).catch((err) => {
      console.error("Greška prilikom dohvatanja transakcija:", err);
    });
};
    if(id) {UzmiUslugu();
    
}

 },[id])
 

    return (
        <>
        <Heder></Heder>
         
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
                <h4>{usluga?.nizCena[0].nazivUsluge}</h4>
                <p>
            {usluga?.nizCena[0].cenaUsluge} - {usluga?.nizCena[0].nacinNaplacivanja}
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
                    <h6>{cena.nazivUsluge}</h6>
                    <p>{cena.cenaUsluge} - {cena.nacinNaplacivanja}</p>
                </div>
                
              </div>)
              })}
              
            </div>
            <div className="ProfilKorisnika">
                <div className="BoxLevaStrana">
                    <div id="slika">
                    <img src={slika1} alt="" className="aa"/>
                    </div>
                    <div className="manjestvari">
                    <h3>Ime</h3>
                    <p>Kratak opis</p>
                    </div>
                </div>
                <div className="OpisKorisnika">
                    <div className="Opis">Lorem ipsum dolor, sit amet consectetur adipisicing elit. Iure culpa enim quis ducimus, tempore tenetur maiores quaerat </div>
                    <div className="Opis">Lorem ipsum dolor, sit amet consectetur adipisicing elit. Iure culpa enim quis ducimus, tempore tenetur maiores quaerat</div>
                    <div className="Opis">Lorem ipsum dolor, sit amet consectetur adipisicing elit. Iure culpa enim quis ducimus, tempore tenetur maiores quaerat</div>
                </div>
            </div>
            <div className="Galerija">
                <h2>Galerija</h2>
                <div className="slike">
                <div className="VelikaSlika">
                    <img src={slika1} alt="" className="VelikaSlika1"/>
                </div>
                <div className="slika1manja">
                     <img src={slika1} alt="" className="malaslika"/>
                     <img src={slika1} alt="" className="malaslika"/>
                </div>
                </div>
            </div>
            <div className="iznadTagovi">
            <div className="Tagovi">
            <h3>Kategorije</h3>
            <div className="tg">
            <span id="tag">Muzika</span>
            <span id="tag">Uaaa</span>
            <span id="tag">Masalaaaaa</span>
            <span id="tag">Masalaaaaa</span>
            <span id="tag">Masalaaaaa</span>
            <span id="tag">Masalaaaaa</span>
            <span id="tag">Masalaaaaa</span>

            <span id="tag">Masalaaaaa</span>

            <span id="tag">Masalaaaaa</span>


            </div>
            </div>
            <div className="opissire">
            <p>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Ducimus labore aliquid voluptates necessitatibus iusto odio totam in voluptatum, repellendus distinctio nostrum sint quos officiis officia sunt nihil accusantium inventore cupiditate.</p>
            </div>
        </div>
        </div>

        </div>
        <Footer></Footer>
        </>
    );

}