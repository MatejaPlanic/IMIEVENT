import React from "react";
import "./Heder.css";
import logo from './slike/logo.png';
import zvezda from './slike/zvezda.png';
import nalog from './slike/nalog.png';
import kasa from './slike/kasa.png';


function Heder(){
    return(
    <header className="heder">
      <div className="heder-levo">
        <div className="logo"><a href=""><img src={logo} alt=""  /></a></div>
        <div className="imi">IMI<br />Event</div>
        <nav className="linkovi">
          <a href="#">Vaši <br /> Događaji</a>
          <a href="#">Kalendar</a>
          <a href="#">Događaji</a>
          <a href="#">Kontakt</a>
        </nav>
      </div>

      <div className="heder-desno">
        <button className="kreiraj-dogadjaj">Kreiraj <br /> Događaj</button>

        <div className="ikonice">
          <div><a href="#"><img src={zvezda} alt="" style={{ width: '35px', height: '35px', marginLeft: '10px'  }} />Omiljeno</a></div>
          <div><a href="#"><img src={kasa} alt="" style={{ width: '32px', height: '32px', marginBottom: '5px' }}  />Kasa</a></div>
          <div><a href="#"><img src={nalog} alt="" style={{ width: '32px', height: '32px', marginBottom: '5px'  }} />Nalog</a></div>
          
        </div>
      </div>
      
    </header>


    );
}

export default Heder;











