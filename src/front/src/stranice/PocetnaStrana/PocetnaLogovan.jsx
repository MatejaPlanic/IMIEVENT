
import SearchBar from './SearchBar';
import HederLogovan from '../../komponente/HederLogovan';
import Kategorije from './Kategorije';
import Aktivizam from './Aktivizam';
import InteresovanjaZuto from '../../komponente/DogadjajiInteresovanja';
import './Aktivizam.css'
import React, { useState, useEffect } from "react";
import config from '../../config';

function PocetnaLogovan() {
   useEffect(() => {
      const pozoviApi = async () => {
        try {
          const response = await fetch(`${config.baseURL}/api/DodajDatume`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          });
  
          if (response.ok) {
            const data = await response.text();
          } else {
            alert("GRESKA PRILIKOM GRUPISANJA DOGADJAJA")
          }
        } catch (error) {}
      };
  
      pozoviApi();
    }, []);
  return (
    <div id='pocetna'>
      <HederLogovan></HederLogovan>
      
      <Kategorije/>
      <Aktivizam/>
      <InteresovanjaZuto/>
    </div>
  );
}

export default PocetnaLogovan;