import React from "react";
import "./ProfilUsluge.css";
import slika1 from "./concert.jpg";
import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
export default function ProfilUsluge() {

    return (
        <>
        <Heder></Heder>
         
        <div className="ProfilUsluge">
            <div className="Uslugaa">
            <div className="Usluga">
            <div className="Slikaklasa">
              <img src={slika1} className="Slika" alt="aa" >
              </img>
              </div>
              <div className="Ovojejako">
                <h2>Ovo je dogadjaj koji morate posetiti</h2>
                
              </div>
              <div className="Ovojejakoh5">
                <h5>Ovaj dogadjaj morate videti zato sto je on mnogo lud i bas je onako potreban svuda i ovde ce stojati opis neke usluge</h5>
              </div>
             
            <div className="NajjeftinijaKarta">
                <p>
            Ovo je karta neka
            </p>
            </div>
            </div>
            
            </div>
            <div className="Podaci">
            <div className="Meni">
              <div className="Karticazacene">
                <div className="slika"></div>
                <div className="opiscene">
                    <h6>Ovo je naziv cene i sta radi usluga</h6>
                    <p>Ovo je koliko kosta</p>
                </div>
                
              </div>
              <div className="Karticazacene">
                <div className="slika"></div>
                <div className="opiscene">
                    <h6>Ovo je naziv cene i sta radi usluga</h6>
                    <p>Ovo je koliko kosta</p>
                </div>
                
              </div>
              <div className="Karticazacene">
                <div className="slika"></div>
                <div className="opiscene">
                    <h6>Ovo je naziv cene i sta radi usluga</h6>
                    <p>Ovo je koliko kosta</p>
                </div>
                </div>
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

};