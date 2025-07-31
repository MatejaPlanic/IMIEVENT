import { useRef,useState, useEffect 
} from "react";
import { faCheck,faTimes,faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import "./Registracija.css"

import config from '../../config';
import {useNavigate } from 'react-router-dom';

  function Registracija () {

  const User_Reg = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
  const PWD_Reg = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const userRef = useRef();
  const errRef = useRef();

  const [user,setUser] = useState('');
  const [validName,setValidName] = useState(false);
  const [userFocus,setUserFocus] = useState(false);

  const [email,setEmail] = useState('');
  const [validEmail,setValidEmail] = useState(false);
  const [emailFocus,setEmailFocus] = useState(false);

  const [pwd,setPwd] = useState('');
  const [validPwd,setValidPwd] = useState(false);
  const [pwdFocus,setPwdFocus] = useState(false);

  const [matchPwd,setMatchPwd] = useState('');
  const [validMatch,setValidMatch] = useState(false);
  const [matchFocus,setMatchFocus] = useState(false);
  const [korisnikPostoji,setKorisnikPostoji] =useState();
  const[errMsg,setErrMsg] = useState('');
  const[success,setSuccess] = useState(false);

  const [korisnik, setKorisnik] = useState({
    username: '',
    email: '',
    sifra: ''
  });


  useEffect(() => {
    userRef.current.focus();
  },[])

  useEffect(() => {
    const result = User_Reg.test(user);
    console.log(result);
    console.log(user);
    setValidName(result);
  },[user])


  useEffect(() => {
    const result = PWD_Reg.test(pwd);
    console.log(result);
    console.log(pwd);
    setValidPwd(result);
    const match = pwd === matchPwd;
    setValidMatch(match);
  },[pwd,matchPwd])

  useEffect(() => {
    const result = emailRegex.test(email)
    setValidEmail(result);
  },[email])

  useEffect(() => {
    setErrMsg('');
  },[user,pwd,matchPwd])
const navigate = useNavigate();
  const handleSubmit = (e)=>
  {
    
    e.preventDefault();
    const v1=User_Reg.test(user);
    const v2= PWD_Reg.test(pwd);
    if(!v1 || !v2)
    {
      setErrMsg("Greska");
      return;
    }
    setSuccess(true);
    fetch(`http://localhost:5167/api/RegistrujKorisnika`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
      username: user,
      email: email,
      sifra: pwd})
    })
   
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          const token = data.token;

        if (token) {
          sessionStorage.setItem("token", token); 
          
          postavi();
        } else {
          alert("Token nije dobijen.");
        }
          postavi();
        } else if (res.status === 409) {
          setKorisnikPostoji("Korisnik već postoji!")
          
        } else {
          alert("Greška prilikom registracije.");
        }
      })
      .catch();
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
      <p>Kreirajte nalog za dnevne preporuke!</p>
    </div>
    
      <div className="register-right">
      <button className="google-btn">
        <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" />
        Kreiraj pomoću Google
      </button>

      <div className="separator">
        <hr /> <span>ILI</span> <hr />
      </div>

      <form onSubmit={handleSubmit} className="register-form">
     
        <label htmlFor="ime">
          Korisničko ime:
          <span className={validName ?
            "valid" : "hide"}>
              <FontAwesomeIcon icon={faCheck} />
          </span>
          <span className={validName  || !user ? "hide" : "invalid"}>
            <FontAwesomeIcon icon={faTimes} />
          </span>
        </label>
        <input
          type="text"
          id="ime"
          ref={userRef}
          autoComplete="off"
          onChange={(e) => setUser(e.target.value)}
          required
          aria-invalid={validName ? "false" : "true"}
          aria-describedby="uidnote"
          onFocus={() => setUserFocus(true)}
          onBlur={() => setUserFocus(false)}
        ></input>
        <p id="uidnote" className={userFocus && user && !validName ? "instructions" : "offscreen"}>
          <FontAwesomeIcon icon={faInfoCircle} />
          4 do 24 karaktera. <br></br>
          Mora da pocne sa slovom<br/>
          Slova,Brojevi,crte i znakovi su dozvoljeni.
        </p>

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

          <label htmlFor="potvrda_sifre">
            Potvrdi Sifru:
            <span className={validMatch && matchPwd ? "valid" : "hide"}>
            <FontAwesomeIcon icon= {faCheck}/>
            </span>
            <span className={validMatch || !matchPwd ? "hide" : "invalid"}>
            <FontAwesomeIcon icon= {faTimes}/>
            </span>
          </label>
          <input 
          type="password"
          id="potvrda_sifre"
          onChange={(e) => setMatchPwd(e.target.value)}
          required
          aria-invalid={validMatch?"false":"true"}
          aria-describedby="confirmnote"
          onFocus={()=>setMatchFocus(true)}
          onBlur={() => setMatchFocus(false)}
          >          
          </input>
          <p id="confirmnote" className={matchFocus && !validMatch ? "instructions" : "offscreen"
          }>
            <FontAwesomeIcon icon={faInfoCircle}/>
            Mora se podudarati sa sifrom
          </p>
          <button className="submit-btn" disabled={!validName || !validEmail || !validPwd || !validMatch ? true:false}>
            Kreiraj Nalog
          </button>
          <p className={korisnikPostoji? "korisnikPostoji" : "ok"}>{korisnikPostoji}</p>
      </form>
      <br></br>
      <p>
        Imate nalog?<b/>
        <span className="login-link">
          <a href="/login">Ulogujte se</a>
        </span>
      </p>
      </div>
    </div>
  </>
  );
  }

export default Registracija;
