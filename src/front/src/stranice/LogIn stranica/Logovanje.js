import { useRef,useState, useEffect 
} from "react";
import { faCheck,faTimes,faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import "./Logovanje.css"

import logo from './LOGOIMIEVENT2.png';
import gugl from './IkonicaGugl.webp'
import config from "../../config";
import { Navigate, useNavigate } from 'react-router-dom';
  function Logovanje () {
  const PWD_Reg = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const [email,setEmail] = useState('');
  const [validEmail,setValidEmail] = useState(false);
  const [emailFocus,setEmailFocus] = useState(false);

  const [pwd,setPwd] = useState('');
  const [validPwd,setValidPwd] = useState(false);
  const [pwdFocus,setPwdFocus] = useState(false);

  useEffect(() => {
    const result = PWD_Reg.test(pwd);
    console.log(result);
    console.log(pwd);
    setValidPwd(result);
  },[pwd])

  useEffect(() => {
    const result = emailRegex.test(email)
    setValidEmail(result);
  },[email])
    const navigate = useNavigate();
  
    const ulogujKorisnika = (e) => {
    e.preventDefault();
    console.log("aaaa")
    const v1 = emailRegex.test(email);
    const v2= PWD_Reg.test(pwd);
    if(!v1 || !v2)
    {
      console.log("greska");
      return;
    }
      fetch(`http://localhost:5167/api/UlogujKorisnika`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          {
            email:email,
            Sifra:pwd
          }
        )
      })
      .then(async (res) => {
    if (res.ok) {
      const data = await res.json();
      const token = data.token;

      if (token) {
        sessionStorage.setItem("token", token); 
        alert("Korisnik uspešno ulogovan!");
        postavi();
      } else {
        alert("Token nije dobijen.");
      }
    } else if (res.status === 409) {
      alert("Korisnik ne postoji!");
    } else {
      alert("Greška prilikom logovanja.");
    }
  })
  .catch((err) => alert("Greška: " + err.message));
    };

  const postavi = async ()=>{
    await sessionStorage.setItem("ulogovan", "true");
    navigate("/pocetna");
  }

  
  return (
    <>
    <div className="register-container">
      <div className="register-left">
      <h2>Otkrijte najnovije događaje</h2><br/>
      <p>Ulogujte se za dnevne preporuke!</p>
    </div>
    
      <div className="register-right">
      <button className="google-btn">
        <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" />
        Uloguj se pomoću Google
      </button>

      <div className="separator">
        <hr /> <span>ILI</span> <hr />
      </div>

      <form className="register-form" onSubmit={ulogujKorisnika}>
     
        <label htmlFor="email">
          Email:
          <span className={validEmail ?
            "valid" : "hide"}>
              <FontAwesomeIcon icon={faCheck} />
          </span>
          <span className={validEmail  || !email ? "hide" : "invalid"}>
            <FontAwesomeIcon icon={faTimes} />
          </span>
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
        <p id="emailnote" className={emailFocus && email && !validEmail ? "instructions" : "offscreen"}>
          <FontAwesomeIcon icon={faInfoCircle} />
          4 do 24 karaktera. <br></br>
          Mora da pocne sa slovom<br/>
          Slova,Brojevi,crte i znakovi su dozvoljeni.
        </p>

        <label htmlFor="sifra">
            Sifra:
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
          <p id="pwdnote" className={pwdFocus && !validPwd ? "instructions" : "offscreen"}>
            <FontAwesomeIcon icon={faInfoCircle}/>
            8 do 24 karaktera.<br></br>
            Mora da poseduje malo i veliko slovo, broj i specijalan karakter.<br/>
          </p>
          <button className="submit-btn" disabled={ !validEmail || !validPwd ? true:false} type="submit">
            Uloguj se
          </button>
      </form>
      <br></br>
      <p>
        Nemate nalog?<b/>
        <span className="login-link">
          <a href ="#">Kreirajte nalog</a>
        </span>
      </p>
      </div>
    </div>
  </>
  );
  }

export default Logovanje;

