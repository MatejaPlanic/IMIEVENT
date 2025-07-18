import React, { useEffect, useState } from 'react';
// import uslugePodaci from './usluge';
import UslugaKartica from '../../komponente/UslugaKartica';
import './UslugeStranica.css';
import HederLogovan from '../../komponente/HederLogovan';
import { useFetcher } from 'react-router-dom';

const UslugeStranica = () => {
  const [pretraga, setPretraga] = useState('');
  const [kategorija, setKategorija] = useState('');
  const [lokacija, setLokacija] = useState('');

  const [uslugePodaci,setUslugePodaci] =useState([]);

  const sveKategorije = ["Ketering","Pića"];
  const sveLokacije = ["Beograd","Kragujevac","Novi Sad","Nis","uueuue"];

const fetchFiltered = async () => {

try{
    const res = await fetch("http://localhost:5167/api/VratiParcijalnoUsluge",{
      method:"POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        naziv:pretraga,
        lokacija:lokacija,
        opis:"",
        kategorija:kategorija
      })
    });

    const data=await res.json();
    setUslugePodaci(data);
}
catch(err){

}

console.log(kategorija);
};


useEffect(()=>{
fetchFiltered();
},[pretraga,kategorija,lokacija]);
 
  

  return (
    <>
    <HederLogovan/>
    <div className="usluge-stranica">
      {/* Leva strana: filteri */}
      <div className="filteri">
        <h3>Filteri</h3>

        <label>Pretraga:</label>
        <input
          type="text"
          value={pretraga}
          onChange={(e) => setPretraga(e.target.value)}
        />
        {console.log(sveKategorije)}
        <label>Kategorija:</label>
        <select value={kategorija} onChange={(e) => setKategorija(e.target.value)}>
          <option value="">Sve</option>
          {sveKategorije.map((kat, i) => <option key={i} value={kat}>{kat}</option>)}
        </select>

        <label>Lokacija:</label>
        <select value={lokacija} onChange={(e) => setLokacija(e.target.value)}>
          <option value="">Sve</option>
          {sveLokacije.map((lok, i) => <option key={i} value={lok}>{lok}</option>)}
        </select>
      </div>

   
      <div className="kartice">
        {uslugePodaci.map(usluga => {
          console.log(usluga);
          
                  return(
          <UslugaKartica key={usluga.id} usluga={usluga} />
                  );
})}
      </div>
      
    
    </div>
    </>
    
  );
};

export default UslugeStranica;
