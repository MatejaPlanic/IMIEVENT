import { LevaStrana } from '../LogIn stranica/Logovanje';
import gugl from './IkonicaGugl.webp'
import "./Registracija.css"


function DesnaStrana()
{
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
          <label>Ime</label>
          <input type='text' placeholder="Uneti vaše ime" />
          <label>Email Adresa</label>
          <input type="email" placeholder="Uneti vašu Email adresu" />

          <label>Šifra</label>
          <input type="password" placeholder="Uneti vašu šifru" />
          <br/>
          <button id="prijaviSe">Kreiraj Nalog</button>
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