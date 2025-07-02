import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
import Traka from "../../komponente/TrakaUsluge";
import Strelica from "./strelica.png";
import "./CeneUsluge.css"
import NextButton from "../../komponente/Dugme";


export default function CeneUsluga()
{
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
            
            <div className="input-row">
                    <div className="input-group">
                        <label>Naziv usluge</label>
                        <input type="text" placeholder="Unesite naziv usluge" />
                    </div>
                    <div className="input-group">
                        <label>Cena usluge</label>
                        <input type="number" placeholder="0.00" step="0.01" min="0" />
                    </div>
                    <div className="input-group">
                        <label>Način naplaćivanja</label>
                        <input type="text" placeholder="Sat" />
                    </div>
                    <button className="btn-add" aria-label="Dodaj uslugu">+</button>
            </div>

            <div id="divCene">
                <NextButton nextPage={'/mediji'}/>
            </div>

            <Footer></Footer>

        </>
    );
}