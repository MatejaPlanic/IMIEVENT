import { LevaStrana } from '../LogIn stranica/Logovanje';
import gugl from './IkonicaGugl.webp'
import "./Registracija.css"
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import config from '../../config';
function DesnaStrana()
{
  
  const [korisnik, setKorisnik] = useState({
    username: '',
    email: '',
    sifra: ''
  });

  const navigate = useNavigate();

  const registrujKorisnika = () => {
    fetch(`${config.baseURL}/api/RegistrujKorisnika`, {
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
          alert("Korisnik već postoji!");
        } else {
          alert("Greška prilikom registracije.");
        }
      })
      .catch((err) => alert("Greška: " + err.message));
  };


  return(
    <div id="desnaStrana">
    
      <div id="pomocni">
        
        <p id='x'>X</p>

        <h2>Kreiraj Nalog</h2>

        <div id="dugmadZaPrijavu">
          <button id="google">
            
            <img id="gugl" src={gugl}></img>  Kreiraj pomoću Google
            
          </button>
        </div>

        <div id="ili">
          <hr /><span>ILI</span><hr />
        </div>

        <div id="forma">
          <label>Username</label>
          <input type='text' placeholder="Uneti vaše ime"  value={korisnik.username}
          onChange={(e) => setKorisnik({ ...korisnik, username: e.target.value })} />
          <label>Email Adresa</label>
          <input type="email" placeholder="Uneti vašu Email adresu"  value={korisnik.email}
          onChange={(e) => setKorisnik({ ...korisnik, email: e.target.value })} />

          <label>Šifra</label>
          <input type="password" placeholder="Uneti vašu šifru"  value={korisnik.sifra}
          onChange={(e) => setKorisnik({ ...korisnik, sifra: e.target.value })} />
          <br/>
          <button id="prijaviSe" onClick={registrujKorisnika}>Kreiraj Nalog</button>
        </div>
        <br/>
        <p id="loginlink">
          <b>Nemate nalog?</b> <span id="span">Log in</span>
        </p>

      </div>

    
    </div>


  );
}


export default function Registracija()
{
    return(
        <div id='glavniDiv'>
        <LevaStrana></LevaStrana>
        <DesnaStrana></DesnaStrana>
        </div>

    );
}