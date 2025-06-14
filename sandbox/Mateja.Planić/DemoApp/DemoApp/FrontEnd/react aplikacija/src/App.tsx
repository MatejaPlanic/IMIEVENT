import PrikazFudbalera from "./PrikazFudbalera"
import Dugme from "./Dugme";
import Input from "./Input";
import { useState } from "react";

interface Fudbaler {
  id: string;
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


  return (

    <div id="glavniDiv">

      <div id="divInputi">
        
        <Input tekst="Id"></Input>
        <Input tekst="Ime"></Input>
        <Input tekst="Prezime"></Input>
        <Input tekst="Broj Golova"></Input>
        <Input tekst="Broj Asistencija"></Input>

      </div>

      <div id="fudbaleriDiv">

        <PrikazFudbalera fudbaleri={fudbaleri}>
          
        </PrikazFudbalera>

        <div id="divDugmici">

          <Dugme tekst="Prikazi igrace" onClick={ucitajFudbalere}></Dugme>
          <Dugme tekst="Dodaj igraca" onClick={ucitajFudbalere}></Dugme>
          <Dugme tekst="Izbrisi igraca" onClick={ucitajFudbalere}></Dugme>
          <Dugme tekst="Azuriraj igraca" onClick={ucitajFudbalere}></Dugme>

        </div>

      </div>

      

    </div>

  )
}

export default App;