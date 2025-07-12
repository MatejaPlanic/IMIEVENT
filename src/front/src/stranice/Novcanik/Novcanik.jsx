import React from "react";

import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import KupljenaKarta from "../../komponente/KupljenaKarta";
import "./Novcanik.css"





function Novcanik(){
return(
    <div id="Novcanik">

        <HederLogovan></HederLogovan>

        <div className="LevaStranaNovcanik">
            <div className="Stavke">
                <span className="Stanje">
            <h3>
                Vase stanje na racunu:
            </h3>
            <h2>3000 RSD</h2>
            </span>
            <span className="Stanje" id="dugmeNovcanik">
            <button>Dodaj jos</button>
            </span>
            </div>
            <div className="LevaStranaNovcanik">
            <div className="Transakcije"
            >
                
            </div>

            </div>
        </div>
        
    </div>

)
}



export default Novcanik;