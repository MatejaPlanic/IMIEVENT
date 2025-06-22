import React from "react";
import "./KarticaSaDogadjajem.css";
import kalendar from './slike/kalendar.svg';
import lokacija from './slike/lokacijakartica.svg';

function KarticaSaDogadjajem()
{
    return(
    <div className="kartica-dogadjaj">
        <div className="detalji-blurovani">
            <div className="leva-strana">
    <h3>Aresenal Fest</h3>

    <div className="detalj">
      <img src={kalendar} alt="Kalendar" />
      <span>25. jun 2025.</span>
    </div>

    <div className="detalj">
      <img src={lokacija} alt="Lokacija" />
      <span>Kragujevac, Srbija</span>
    </div>
  </div>

  <div className="desna-strana">
    <div className="cena-od">Cena već od</div>
    <div className="cena">3500 RSD</div>
  </div>
        </div>
    </div>
    );
}
export default KarticaSaDogadjajem;