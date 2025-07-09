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
  const [email,setEmail] = useState('');
  const [validEmail,setValidEmail] = useState(false);
  const [emailFocus,setEmailFocus] = useState(false);

  const [pwd,setPwd] = useState('');
  const [validPwd,setValidPwd] = useState(false);
  const [pwdFocus,setPwdFocus] = useState(false);

  const[success,setSuccess] = useState(false);
  useEffect(() => {
    const result = PWD_Reg.test(pwd);
    console.log(result);
    console.log(pwd);
    setValidPwd(result);
  },[pwd])

  useEffect(() => {
    setValidEmail(email);
  },[email])



  
  
  return (
    <>
    {success ? (
      <section>
        <h1>Uspesno!</h1>
      </section>
    ) : (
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

      <form  className="register-form">
     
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
          <button className="submit-btn" disabled={ !validEmail || !validPwd ? true:false}>
            Kreiraj Nalog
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
    </div>)
  }</>
  );
  }

export default Logovanje;

