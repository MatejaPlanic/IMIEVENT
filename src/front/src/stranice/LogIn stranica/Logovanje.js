//4A628A

//gradient F6FFFC BAE6E8

import "./Logovanje.css"
import logo from './LOGOIMIEVENT2.png';
import gugl from './IkonicaGugl.webp'
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import config from "../../config";


export function LevaStrana(){
  return(

      <div id="levaStrana">
        <div id="logo">
          <img id="logoIkonica" src={logo}></img>
          <div id="logoTekst"><p>IMI <br/>Event</p></div>
        </div>
        <div id="tekst">
          <p id="crniTekst"><b>Otkrijte najnovije <br/>događaje</b></p>
          <p>
            <b>Kreirajte nalog za dnevne <br/> preporuke !</b>
          </p>
        </div>
      </div>

    

  );

}

function DesnaStrana()
{
  const [korisnik, setKorisnik] = useState({
      username: '',
      email: '',
      sifra: ''
    });
  
    const navigate = useNavigate();
  
    const ulogujKorisnika = () => {
      fetch(`${config.baseURL}/api/UlogujKorisnika`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(korisnik)
      })
        .then((res) => {
          if (res.ok) {
            alert("Korisnik uspešno ulogovan!");
            navigate("/pocetna");
          } else if (res.status === 409) {
            alert("Korisnik ne postoji!");
          } else {
            alert("Greška prilikom logovanja.");
          }
        })
        .catch((err) => alert("Greška: " + err.message));
    };


  return(
    <div id="desnaStrana">
    
      <div id="pomocni">
        
         <p id='x'>X</p>

        <h2>Uloguj se</h2>

        <div id="dugmadZaPrijavu">
          <button id="google">
            
            <img id="gugl" src={gugl}></img>  Kreiraj pomoću Google
            
          </button>
        </div>

        <div id="ili">
          <hr /><span>ILI</span><hr />
        </div>

        <div id="forma">
          <label>Email Adresa</label>
          <input type="email" placeholder="Uneti vašu Email adresu" value={korisnik.email}
          onChange={(e) => setKorisnik({ ...korisnik, email: e.target.value })} />

          <label>Šifra</label>
          <input type="password" placeholder="Uneti vašu šifru" value={korisnik.sifra}
          onChange={(e) => setKorisnik({ ...korisnik, sifra: e.target.value })} />
          <br/>
          <button id="prijaviSe" onClick={ulogujKorisnika}>Prijavi se</button>
        </div>
        <br/>
        <p id="signUpLink">
          <b>Nemate nalog?</b> <span>Sign up</span>
        </p>

      </div>

    
    </div>


  );
}


export default function Logovanje() {
  return (
    
    <div id="glavniDiv">

      <LevaStrana></LevaStrana>
      <DesnaStrana></DesnaStrana>
    
    </div>


  );
}