import React from 'react';
import './UslugaKartica.css';
import { useNavigate } from 'react-router-dom';


const UslugaKartica = ({ usluga }) => {
  const navigate = useNavigate();
  const prvaSesija = usluga.sesija;
            const datum = prvaSesija
                    ? new Date(prvaSesija.datum).toLocaleDateString()
                    : "";
                    
                    return(
  <div className="usluga-karticaa" onClick={()=>navigate(`/usluga/${usluga.id}`) }>
    <h2>{usluga.naziv}</h2>
    <p className="datum">{datum}</p>
    <p className="lokacija">{usluga.lokacija}</p>
    <p>{usluga.opis}</p>
  </div>);
};

export default UslugaKartica;
