//4A628A

//gradient F6FFFC BAE6E8

import "./Logovanje.css"
import logo from './LOGOIMIEVENT2.png';
import gugl from './IkonicaGugl.webp'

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
          <input type="email" placeholder="Uneti vašu Email adresu" />

          <label>Šifra</label>
          <input type="password" placeholder="Uneti vašu šifru" />
          <br/>
          <button id="prijaviSe">Prijavi se</button>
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