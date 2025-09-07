import { useRef,useState, useEffect 
} from "react";
import { faCheck,faTimes,faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import "./Logovanje.css"

import logo from './strelica.png';
import gugl from './IkonicaGugl.webp'
import config from "../../config";
import { Navigate, useNavigate } from 'react-router-dom';
  function Logovanje () {
  const PWD_Reg = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const User_Reg = /^[a-zA-Z][a-zA-Z0-9-_.]{3,23}$/;
  const [email,setEmail] = useState('');
  const [validEmail,setValidEmail] = useState(false);
  const [emailFocus,setEmailFocus] = useState(false);
  const [nijePrijavljen,setNijePrijavljen] =useState();
  const [pwd,setPwd] = useState('');
  const [validPwd,setValidPwd] = useState(false);
  const [pwdFocus,setPwdFocus] = useState(false);
  
  useEffect(() => {
    const result = PWD_Reg.test(pwd);
    setValidPwd(result);
  },[pwd])

useEffect(() => {
  const isLoginValid = emailRegex.test(email) || User_Reg.test(email);
  setValidEmail(isLoginValid);
}, [email]);

    const navigate = useNavigate();
  
    const ulogujKorisnika = (e) => {
    e.preventDefault();
    const v1 = emailRegex.test(email) || User_Reg.test(email);
    const v2= PWD_Reg.test(pwd);
    if(!v1 || !v2)
    {
      return;
    }
      fetch(`${config.baseURL}/api/UlogujKorisnika`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          {
            email:email,
            username:email,
            Sifra:pwd
          }
        )
      })
      .then(async (res) => {
    if (res.ok) {
      const data = await res.json();
      const token = data.token;
      if (token) {
        localStorage.setItem("token", token); 
        postavi();
      } else {
        alert("Token nije dobijen.");
      }
    } else if (res.status === 409) {
      setNijePrijavljen("Username/Email ili lozinka je pogresna");
      
    } else if (res.status === 410) {
      setNijePrijavljen("Korisnik nije verifikovan");
      
    }
    else {
      alert("Greška prilikom logovanja.");
    }
  })
  .catch((err) => alert("Greška: " + err.message));
    };

  const postavi = async ()=>{
    await localStorage.setItem("ulogovan", "true");
    navigate("/pocetna");
  }

  
  return (
    <>
    <div className="register-container">
       <div className="register-left">
        <span className="logo-section" onClick={()=>navigate('/')}>
          <img src={logo} alt="Event logo"/>
      
        </span>
        <h2>Otkrijte najnovije događaje</h2>
        <p>Svi aktuelni događaji na jednom mestu!</p>
      </div>
    
      <div className="register-right">
      
      <img src=""/>
      <div className="separator">
        <hr /> <span><h1>Ulogujte se</h1></span> <hr />
      </div>

      <form className="register-form" onSubmit={ulogujKorisnika}>
     
        <label htmlFor="email">
          Email ili korisničko ime:
          <span className={validEmail ? "valid" : "hide"}><FontAwesomeIcon icon={faCheck} /></span>
          <span className={validEmail || !email ? "hide" : "invalid"}><FontAwesomeIcon icon={faTimes} /></span>
        </label>
        <input
          type="text"
          id="email"
          autoComplete="off"
          onChange={(e) => setEmail(e.target.value)}
          required
          aria-invalid={validEmail ? "false" : "true"}
          aria-describedby="emailnote"
          onFocus={() => setEmailFocus(true)}
          onBlur={() => setEmailFocus(false)}
        ></input>
        <p id="emailnote" className={ email && !validEmail ? "instructions" : "offscreen"}>
              <FontAwesomeIcon icon={faInfoCircle} />
               Unesite <b>validan email</b> (npr. korisnik@domen.com) ili <b>korisničko ime</b>
                (počinje slovom, 4–24 znaka; dozvoljeni su slova, brojevi, '.', '_' i '-').
        </p>
          

        <label htmlFor="sifra">
            Šifra:
            <span className={validPwd ? "valid" : "hide"}>
              <FontAwesomeIcon icon={faCheck}/>
            </span>
            <span className={validPwd || !pwd ? "hide" : "invalid"}>
              <FontAwesomeIcon icon={faTimes} />
            </span>
        </label>
        <input
          type="password"
          id="sifra"
          onChange={(e) => setPwd(e.target.value)}
          required
          aria-invalid={validPwd ? "false" : "true"}
          aria-describedby="pwdnote"
          onFocus={() => setPwdFocus(true)}
          onBlur={() => setPwdFocus(false)}/>
          <p id="emailnote" className={ pwd && !validPwd ? "instructions" : "offscreen"}>
              <FontAwesomeIcon icon={faInfoCircle} />
              Lozinka mora imati 8–24 znaka, najmanje jedno malo slovo, jedno veliko slovo,
              jednu cifru i jedan od znakova: ! @ # $ %.
            </p>
          <button className="submit-btn" disabled={ !validEmail || !validPwd ? true:false} type="submit">
            Uloguj se
          </button>
            <p className={nijePrijavljen? "nijePrijavljen": "Prazno"}>{nijePrijavljen}</p>
      </form>
      <br></br>
      <p>
        Nemate nalog?<b/>
        <span className="login-link">
          <a href="/signup">Kreirajte nalog</a>
        </span>
      </p>
      </div>
    </div>
  </>
  );
  }

export default Logovanje;

