import PrikazFudbalera from "./PrikazFudbalera"
import Dugme from "./Dugme";
import Input from "./Input";
import { useState } from "react";

interface Fudbaler {
  id: number;
  ime: string;
  prezime: string;
  tim: string;
  brGolova: number;
  brAsistencija: number;
}


function App()
{
  const [fudbaleri, setFudbaleri] = useState<Fudbaler[]>([]);

  const ucitajFudbalere = () => {
    fetch("http://localhost:5261/api/dajfudbalere")
      .then((response) => response.json())
      .then((data) => setFudbaleri(data))
      .catch((error) => console.error("Greska pri hvatanju podataka", error));
  };

   const [fudbaler, setFudbaler] = useState({
    id: 0,
    ime: '',
    prezime: '',
    tim: '',
    brGolova: 0,
    brAsistencija: 0
  });

  const [igrac,setIzbrisanog] = useState({
    id: 0,
    ime: '',
    prezime: '',
    tim: '',
    brGolova: 0,
    brAsistencija: 0
  })

  const [fudbalskiIgrac,setFudbalskogIgraca] = useState({
    id: 0,
    ime: '',
    prezime: '',
    tim: '',
    brGolova: 0,
    brAsistencija: 0
  })

  const azurirajFudbalera = () =>{
    fetch("http://localhost:5261/api/azurirajfudbalera", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fudbalskiIgrac)
    })
    .then(res => {
      if(res.ok) {
        alert('Fudbaler azuriran uspešno!');
      } else {
        alert('Greška prilikom azuriranja fudbalera.');
      }
    })
    .catch(err => alert('Greška: ' + err.message));
  };

  const izrisiFudbalera = () =>{
     fetch("http://localhost:5261/api/obrisifudbalera", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(igrac)
    })
    .then(res => {
      if(res.ok) {
        alert('Fudbaler izbrisan uspešno!');
      } else {
        alert('Greška prilikom brisanja fudbalera.');
      }
    })
    .catch(err => alert('Greška: ' + err.message));
  };

  const dodajFudbalera = () => {
    fetch("http://localhost:5261/api/dodajfudbalera", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fudbaler)
    })
    .then(res => {
      if(res.ok) {
        alert('Fudbaler dodat uspešno!');
      } else {
        alert('Greška prilikom dodavanja fudbalera.');
      }
    })
    .catch(err => alert('Greška: ' + err.message));
  };


  return (

    <div id="glavniDiv">

      <div id="divInputi">
        
        <Input fudbaler={fudbaler} setFudbaler={setFudbaler} setIgrac={setIzbrisanog} setFudbalskiIgrac={setFudbalskogIgraca}></Input>
      </div>

      <div id="fudbaleriDiv">

        <PrikazFudbalera fudbaleri={fudbaleri}>
          
        </PrikazFudbalera>

        <div id="divDugmici">

          <Dugme tekst="Prikazi igrace" onClick={ucitajFudbalere}></Dugme>
          <Dugme tekst="Dodaj igraca" onClick={dodajFudbalera}></Dugme>
          <Dugme tekst="Izbrisi igraca" onClick={izrisiFudbalera}></Dugme>
          <Dugme tekst="Azuriraj igraca" onClick={azurirajFudbalera}></Dugme>

        </div>

      </div>

      

    </div>

  )
}

export default App;