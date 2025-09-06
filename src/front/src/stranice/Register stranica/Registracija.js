import { useRef,useState, useEffect 
} from "react";
import { faCheck,faTimes,faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import "./Registracija.css"
import logo from "./strelica.png";
import config from '../../config';
import {useNavigate } from 'react-router-dom';

function Registracija () {

  const User_Reg = /^[a-zA-Z][a-zA-Z0-9-_.]{3,23}$/;
  const PWD_Reg = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  const userRef = useRef();
  const errRef = useRef();
  const [jeOrganizator, setJeOrganizator] = useState(false);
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

  const [showPopup, setShowPopup] = useState(false);

  // Rola korisnika (Korisnik / Organizator)
  const [rola, setRola] = useState("Korisnik");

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
    if(rola=="Organizator"){
      setJeOrganizator(true);
    }
  },[rola])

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

  const handleSubmit = (e) => {
    e.preventDefault();
    const v1 = User_Reg.test(user);
    const v2 = PWD_Reg.test(pwd);
    if (!v1 || !v2) {
      setErrMsg("Greska");
      return;
    }
    
    setUser('');
    setPwd('');
    setMatchPwd('');
    fetch(`${config.baseURL}/api/RegistrujKorisnika`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: user,
        email: email,
        sifra: pwd,
        // Nova polja vezana za rolu (backend može ignorisati ako nije podržano)
        Organizator: jeOrganizator
      })
    })
      .then(async (res) => {
        if (res.ok) {
          setJeOrganizator(false);
          setUser('');
          setEmail('');
          setPwd('');
          setMatchPwd('');
          setRola('');
          // Postavite stanje da prikaže pop-up
          setShowPopup(true);
          // Očistite formu
          
        } else if (res.status === 409) {
          const errorMessage = await res.text();
          setKorisnikPostoji(errorMessage || "Korisnik već postoji!");
        } else {
          setKorisnikPostoji("Greška prilikom registracije.");
        }
      })
      .catch((err) => {
        console.error(err);
        setKorisnikPostoji("Došlo je do greške u komunikaciji sa serverom.");
      });
  };

  // NOVO: useEffect za automatsku redirekciju
  useEffect(() => {
    let timer;
    if (showPopup) {
      timer = setTimeout(() => {
        setShowPopup(false);
        navigate('/');
      }, 5000);
    }

    // Čišćenje tajmera
    return () => clearTimeout(timer);
  }, [showPopup, navigate]);

  return (
    <>
      <div className="register-container">
        {/* Postojeći JSX za formu */}
        <div className="register-left">
          <span className="logo-section" onClick={() => navigate('/')}>
            <img src={logo} alt="Event logo" />
          </span>
          <h2>Otkrijte najnovije događaje</h2>
          <p>Kreirajte nalog za dnevne preporuke!</p>
        </div>

        <div className="register-right">
          <div className="separator">
            <hr /> <span><h1>Kreirajte nalog</h1></span> <hr />
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            {/* Ostatak forme za registraciju */}
            <label htmlFor="ime">
              Korisničko ime:
              <span className={validName ? "valid" : "hide"}>
                <FontAwesomeIcon icon={faCheck} />
              </span>
              <span className={validName || !user ? "hide" : "invalid"}>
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
              value={user} // Dodato da se forma očisti
            ></input>
            <p id="uidnote" className={ user && !validName ? "instructions" : "offscreen"}>
              <FontAwesomeIcon icon={faInfoCircle} />
              4 do 24 karaktera. <br></br>
              Mora da počne sa slovom<br />
              Slova,Brojevi,crte i znakovi su dozvoljeni.
            </p>

            <label htmlFor="email">
              Email:
              <span className={validEmail ? "valid" : "hide"}>
                <FontAwesomeIcon icon={faCheck} />
              </span>
              <span className={validEmail || !email ? "hide" : "invalid"}>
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
              value={email} // Dodato da se forma očisti
            ></input>
            <p id="emailnote" className={ email && !validEmail ? "instructions" : "offscreen"}>
              <FontAwesomeIcon icon={faInfoCircle} />
              Nije validan email format.
            </p>

            <label htmlFor="sifra">
              Šifra:
              <span className={validPwd ? "valid" : "hide"}>
                <FontAwesomeIcon icon={faCheck} />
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
              onBlur={() => setPwdFocus(false)}
              value={pwd} // Dodato da se forma očisti
            />
            <p id="pwdnote" className={pwd && !validPwd ? "instructions" : "offscreen"}>
              <FontAwesomeIcon icon={faInfoCircle} />
              8 do 24 karaktera.<br />
              Mora da poseduje malo i veliko slovo, broj i specijalan karakter.<br />
            </p>

            <label htmlFor="potvrda_sifre">
              Potvrdi Šifru:
              <span className={validMatch && matchPwd ? "valid" : "hide"}>
                <FontAwesomeIcon icon={faCheck} />
              </span>
              <span className={validMatch || !matchPwd ? "hide" : "invalid"}>
                <FontAwesomeIcon icon={faTimes} />
              </span>
            </label>
            <input
              type="password"
              id="potvrda_sifre"
              onChange={(e) => setMatchPwd(e.target.value)}
              required
              aria-invalid={validMatch ? "false" : "true"}
              aria-describedby="confirmnote"
              onFocus={() => setMatchFocus(true)}
              onBlur={() => setMatchFocus(false)}
              value={matchPwd} // Dodato da se forma očisti
            />
            <p id="confirmnote" className={matchPwd && !validMatch ? "instructions" : "offscreen"}>
              <FontAwesomeIcon icon={faInfoCircle} />
              Mora se podudarati sa šifrom
            </p>
            {/* Rola korisnika */}
            <label htmlFor="rola">
              Izaberite tip naloga:
            </label>
            <select
              id="rola"
              value={rola}
              onChange={(e) => setRola(e.target.value)}
              className="role-select"
            >
              <option value="Korisnik">Običan korisnik</option>
              <option value="Organizator">Organizator</option>
            </select>
            <button className="submit-btn" disabled={!validName || !validEmail || !validPwd || !validMatch ? true : false}>
              Kreiraj Nalog
            </button>
            <p className={korisnikPostoji ? "korisnikPostoji" : "ok"}>{korisnikPostoji}</p>
          </form>
          <br />
          <p>
            Imate nalog?<br />
            <span className="login-link">
              <a href="/login">Ulogujte se</a>
            </span>
          </p>
        </div>
      </div>

      {/* Pop-up prozor */}
      {showPopup && (
        <div className="ppopup-overlay">
          <div className="ppopup-content">
            <h2>Verifikacija je poslata na email!</h2>
            <p>
              Da biste se ulogovali u aplikaciju, potvrdite verifikaciju
              klikom na link koji smo vam poslali.
            </p>
            <p style={{ marginTop: '10px', fontSize: '0.9em' }}>
              Prozor će se automatski zatvoriti za 5 sekundi.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Registracija;