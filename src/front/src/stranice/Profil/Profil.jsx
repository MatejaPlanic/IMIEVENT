import Strelica from "./strelica.png";
import HederLogovan from "../../komponente/HederLogovan";
import Logo from "../../komponente/logo.png";
import Footer from "../../komponente/Footer";
import profilSlike from "./profil.png";
import ListaPracenih from "../../komponente/ListaPracenih";
import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Profil.css";
import ListaPratilaca from "../../komponente/ListaPratioca";
import { FiDollarSign, FiKey } from "react-icons/fi";
import config from "../../config";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faTimes,
  faInfoCircle,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import Loader, { CenteredLoader } from "../../komponente/Loader";
const USER_RE = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
const PWD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

function StatCard({ label, value, onClick }) {
  return (
    <div
      className="profil-stat-card"
      onClick={onClick}
      style={{ cursor: "pointer" }}
    >
      <div className="profil-stat-label">{label}</div>
      <div className="profil-stat-value">{value}</div>
    </div>
  );
}

export default function Profil() {
  const [isOrganizator, setIsOrganizator] = useState(false);
  const [slikaPromena, setSlikaPromena] = useState("");
  const [openPraceni, setOpenPraceni] = useState(false);
  const [openPratioci, setOpenPratioci] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const [showCredentialsForm, setShowCredentialsForm] = useState(false);
  // Validacija za formu kredencijala
  const [validUsername, setValidUsername] = useState(false);
  const [usernameFocus, setUsernameFocus] = useState(false);

  const [validNewPwd, setValidNewPwd] = useState(false);
  const [newPwdFocus, setNewPwdFocus] = useState(false);

  const [validMatch, setValidMatch] = useState(false);
  const [matchFocus, setMatchFocus] = useState(false);

  const [showPwd, setShowPwd] = useState({
    old: false,
    new: false,
    rep: false,
  });
  const togglePwd = (key) => setShowPwd((s) => ({ ...s, [key]: !s[key] }));

  const [errMsg, setErrMsg] = useState("");
  const [credentials, setCredentials] = useState({
    username: "",
    staraLozinka: "",
    novaLozinka: "",
    ponovljenaLozinka: "",
  });
  const [isSavingCreds, setIsSavingCreds] = useState(false);
  const [oldPwdFocus, setOldPwdFocus] = useState(false);
  const hasOldPwd = (credentials.staraLozinka || "").length > 0;
  const canSubmitCreds =
    validUsername && validNewPwd && validMatch && !!credentials.staraLozinka;

  useEffect(() => {
    if (showCredentialsForm) {
      setCredentials((c) => ({
        ...c,
        staraLozinka: "",
        novaLozinka: "",
        ponovljenaLozinka: "",
      }));
      setErrMsg("");
    }
  }, [showCredentialsForm]);
  // Popup
  const [showPopup, setShowPopup] = useState(false);
  const [popup, setPopup] = useState({ title: "", message: "", success: true });

  const handleBack = React.useCallback(() => {
    if (showCredentialsForm) {
      setShowCredentialsForm(false);
    } else {
      navigate(-1);
    }
  }, [showCredentialsForm, navigate]);
  // Validacija username-a
  useEffect(() => {
    setValidUsername(USER_RE.test(credentials.username || ""));
  }, [credentials.username]);

  // Validacija nove lozinke + poklapanje
  useEffect(() => {
    const vPwd = PWD_RE.test(credentials.novaLozinka || "");
    setValidNewPwd(vPwd);
    setValidMatch(
      !!credentials.novaLozinka &&
        credentials.novaLozinka === (credentials.ponovljenaLozinka || "")
    );
  }, [credentials.novaLozinka, credentials.ponovljenaLozinka]);
  
  // Resetuj grešku kad korisnik upisuje
  useEffect(() => {
    setErrMsg("");
  }, [
    credentials.username,
    credentials.staraLozinka,
    credentials.novaLozinka,
    credentials.ponovljenaLozinka,
  ]);

  const [profil, setProfil] = useState({
    ime: "",
    prezime: "",
    datumRodjenja: "",
    zanimanje: "",
    oMeni: "",
    brojKreiranihDogadjaja: "",
    brojZapracenihKorisnika: "",
    brojKreiranihResursa: "",
    brojPosecenihDogadjaja: "",
    profilnaSlika: profilSlike,
    profilnaSlikaBase64: null,
    Organizator:false,
  });
  const [interesovanja, setInteresovanja] = useState([]);
  const [poruka, setPoruka] = useState("");
  const [loading, setLoading] = useState(true);

  const handleChangeCredentials = (e) => {
    const { name, value } = e.target;
    setCredentials((c) => ({
      ...c,
      [name]: value,
    }));
  };
  function dobMinDateString() {
    const y = new Date().getFullYear() - 122;
    return `${y}-01-01`;
  }
  function dobMaxDateString() {
    const y = new Date().getFullYear() - 18;
    return `${y}-12-31`;
  }
  const handleSaveCredentials = async () => {
    setErrMsg("");
    setPoruka("");

    // ako ipak pozoveš direktno bez spoljnog provere:
    if (!validUsername) {
      setErrMsg("Neispravan username.");
      return;
    }
    if (!credentials.staraLozinka) {
      setErrMsg("Unesite staru lozinku.");
      return;
    }
    if (!validNewPwd) {
      setErrMsg("Nova lozinka nije dovoljno jaka.");
      return;
    }
    if (!validMatch) {
      setErrMsg("Lozinke se ne poklapaju.");
      return;
    }

    if (isSavingCreds) return;
    setIsSavingCreds(true);
    try {
      const res = await fetch(`${config.baseURL}/api/PromenaLozinkeKontroler`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          StaraLozinka: credentials.staraLozinka,
          NovaLozinka: credentials.novaLozinka,
          PonovljenaLozinka: credentials.ponovljenaLozinka,
          NoviUsername: credentials.username,
        }),
      });

      if (res.ok) {
        const message = await res.text();
        setPopup({
          title: "Uspešno",
          message: message || "Korisničko ime i lozinka su promenjeni.",
          success: true,
        });
        setShowPopup(true);
        setCredentials((c) => ({
          ...c,
          staraLozinka: "",
          novaLozinka: "",
          ponovljenaLozinka: "",
        }));
      } else {
        const error = await res.text();
        throw new Error(error || "Greška prilikom promene kredencijala.");
      }
    } catch (e) {
      setPopup({
        title: "Greška",
        message: e.message || "Došlo je do greške.",
        success: false,
      });
      setShowPopup(true);
    } finally {
      setIsSavingCreds(false);
    }
  };

  useEffect(() => {
    async function fetchProfil() {
      try {
        // Ucitaj rolu iz JWT
        const token = localStorage.getItem("token");
        if (token) {
          try {
            const base64Url = token.split(".")[1];
            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
            );
            const payload = JSON.parse(jsonPayload);
            const roleKeys = [
              "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
              "role",
              "roles",
            ];
            let org = false;
            for (const k of roleKeys) {
              const v = payload?.[k];
              if (!v) continue;
              if (Array.isArray(v)) org = v.includes("Organizator");
              else if (typeof v === "string") org = v === "Organizator";
              if (org) break;
            }
            setIsOrganizator(org);
          } catch {}
        }
        // FETCH PROFIL
        const res = await fetch(`${config.baseURL}/api/DajKorisnika`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) throw new Error("Neuspešan zahtev za korisnika.");

        const tekst = await res.text();
        if (!tekst) throw new Error("Prazan odgovor za korisnika.");

        const k = JSON.parse(tekst);

        setProfil((p) => ({
          ...p,
          ime: k?.ime || "",
          prezime: k?.prezime || "",
          datumRodjenja: k?.datumRodjenja || "",
          zanimanje: k?.zanimanje || "",
          oMeni: k?.omeni || "",
          brojKreiranihDogadjaja: k?.brojKreiranihDogadjaja || 0,
          BrojPracenih: k?.brojPracenih || 0,
          brojKreiranihResursa: k?.brojKreiranihResursa || 0,
          BrojPratioca: k?.brojPratioca || 0,
          profilnaSlika:
            k?.slikaBase64 && k?.slikaBase64 !== "nema"
              ? `data:image/jpeg;base64,${k.slikaBase64}`
              : profilSlike,
          profilnaSlikaBase64: null,
          Organizator:k?.organizator || false,
        }));

        setCredentials((c) => ({ ...c, username: k.username || "" }));
        const intRes = await fetch(`${config.baseURL}/api/VratiInteresovanje`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const intText = await intRes.text();
        if (intText) {
          const intData = JSON.parse(intText);
          setInteresovanja(intData || []);
        } else {
          setInteresovanja([]);
        }
      } catch (err) {
        console.log(err);
        setPoruka("Greška prilikom učitavanja profila! (Uloguj se ponovo)");
      } finally {
        setLoading(false);
      }
    }
    fetchProfil();
  }, []);

  const handleImageClick = () => fileInputRef.current.click();
  const handleSkloniImage = async () => {
    setProfil((p) => ({
      ...p,
      profilnaSlika: profilSlike,
      profilnaSlikaBase64: "nema", // ili null – zavisi šta backend očekuje
    }));
    setSlikaPromena("Slika je uklonjena.");

    try {
      const res = await fetch(`${config.baseURL}/api/UpdateKorisnika`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ SlikaBase64: "nema" }), // ako backend traži null, stavi null
      });
      if (!res.ok) throw new Error(await res.text());
      setPoruka("Profilna slika uklonjena.");
    } catch (err) {
      console.error(err);
      setPoruka("Greška pri uklanjanju profilne slike.");
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result.split(",")[1];

      // 1) odmah prikaži u UI
      setProfil((p) => ({
        ...p,
        profilnaSlika: ev.target.result,
        profilnaSlikaBase64: base64,
      }));
      setSlikaPromena("Nova slika je izabrana.");

      // 2) AUTOSAVE u bazu – pošalji samo SlikaBase64
      try {
        const res = await fetch(`${config.baseURL}/api/UpdateKorisnika`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ SlikaBase64: base64 }),
        });
        if (!res.ok) throw new Error(await res.text());
        setPoruka("Profilna slika sačuvana.");
      } catch (err) {
        console.error(err);
        setPoruka("Greška pri čuvanju profilne slike.");
      }
    };
    reader.readAsDataURL(file);
  };

  // helper – ostavlja samo slova (bilo koje azbuke)
const onlyLetters = (s = "") =>
  s.normalize("NFC").replace(/[^\p{L}]/gu, "");

const handleChange = (e) => {
  const { name, value } = e.target;
  const cleaned = (name === "ime" || name === "prezime")
    ? onlyLetters(value)
    : value;

  setProfil((p) => ({ ...p, [name]: cleaned }));
};


  useEffect(() => {
    if (poruka) {
      const timer = setTimeout(() => {
        setPoruka("");
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [poruka]);
  useEffect(() => {
    if (slikaPromena) {
      const timer = setTimeout(() => {
        setSlikaPromena("");
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [slikaPromena]);

  const handleSave = async () => {
    setPoruka("");
    try {
      await fetch(`${config.baseURL}/api/UpdateKorisnika`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          Ime: profil?.ime,
          Prezime: profil?.prezime,
          DatumRodjenja: profil?.datumRodjenja,
          Zanimanje: profil?.zanimanje,
          Omeni: profil?.oMeni,
          SlikaBase64: profil?.profilnaSlikaBase64,
        }),
      });
      setPoruka("Podaci su uspešno sačuvani.");
    } catch (e) {
      setPoruka("Greška prilikom čuvanja podataka.");
    }
  };

  if (loading)
    return (
      
        <div className="DogadjajPrepravka page-shell">
        <HederLogovan />
        <div className="DogadjajPrepravka dogadjaj-uredi">
          <CenteredLoader text="Učitavanje uređivanja…" minHeight={320} />
        </div>
        <Footer />
      </div>
    );

  async function fetchPraceni() {
    try {
      const res = await fetch(
        `${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!res.ok) throw new Error("Neuspešan zahtev");
      const data = await res.json();

      return data;
    } catch (error) {
      console.error("Greška prilikom fetchovanja zapraćenih:", error);
      return [];
    }
  }
  async function fetchPratioci() {
    try {
      const res = await fetch(
        `${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaPratilaca`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!res.ok) throw new Error("Neuspešan zahtev");
      const data = await res.json();

      return data;
    } catch (error) {
      console.error("Greška prilikom fetchovanja zapraćenih:", error);
      return [];
    }
  }

  return (
    <div className="profil-app-root">
      <HederLogovan />
      <div className="sadrzaj">
      <div className="profil-main">
        <div className="profil-header-row">
          <img
            src={Strelica}
            className="profil-back-arrow"
            onClick={() => handleBack()}
            alt="nazad"
          />
          <div>
            <h2 className="profil-title">Profil</h2>
            <p className="profil-desc">
              Opišite sebe, vaša interesovanja i povežite se sa drugim
              korisnicima sa istim zanimanjima!
            </p>
          </div>
        </div>
        {!showCredentialsForm ? (
          <div className="profil-card-row">
            <div className="profil-form-col">
              <div className="profil-form-group">
                <label className="profil-label">Ime</label>
                <input
                  className="profil-input"
                  name="ime"
                  value={profil.ime}
                  onChange={handleChange}
                  onBeforeInput={(e) => {
                    if (e.data && /[^\p{L}]/u.test(e.data)) e.preventDefault();
                  }}
                  onPaste={(e) => {
                    const txt = e.clipboardData.getData("text");
                    if (/[^\p{L}]/u.test(txt)) e.preventDefault();
                  }}
                  placeholder="Unesite ime"
                />
              </div>
              <div className="profil-form-group">
                <label className="profil-label">Prezime</label>
                <input
                  className="profil-input"
                  name="prezime"
                  value={profil.prezime}
                  onChange={handleChange}
                  onBeforeInput={(e) => {
                    if (e.data && /[^\p{L}]/u.test(e.data)) e.preventDefault();
                  }}
                  onPaste={(e) => {
                    const txt = e.clipboardData.getData("text");
                    if (/[^\p{L}]/u.test(txt)) e.preventDefault();
                  }}
                  placeholder="Unesite prezime"
                />
              </div>
              <div className="profil-form-group">
                <label className="profil-label">Datum rođenja</label>
                <input
                  className="profil-input"
                  type="date"
                  name="datumRodjenja"
                  value={profil.datumRodjenja}
                  min={dobMinDateString()} // <<< NOVO
                  max={dobMaxDateString()}
                  onChange={handleChange}
                  placeholder="Kada ste rođeni?"
                />
              </div>
              <div className="profil-form-group">
                <label className="profil-label">Zanimanje</label>
                <input
                  className="profil-input"
                  name="zanimanje"
                  value={profil.zanimanje}
                  onChange={handleChange}
                  placeholder="Vaše zanimanje"
                />
              </div>
              <div className="profil-form-group">
                <label className="profil-label">O meni</label>
                <textarea
                  className="profil-input"
                  style={{ minHeight: 54, resize: "vertical" }}
                  name="oMeni"
                  value={profil.oMeni}
                  onChange={handleChange}
                  placeholder="Dodajte zanimljivosti o sebi"
                />
              </div>
            </div>

            <div className="profil-image-col">
              <div className="profil-image-wrapper">
                <img
                  src={profil.profilnaSlika}
                  className="profil-image"
                  onClick={handleImageClick}
                  alt="profilna"
                />
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
              </div>
              <p className="ProfilOrganizator" >
               {profil.organizator ? "Organizator" : "Korisnik"}
              </p>
              <p className="profil-image-text" onClick={handleImageClick}>
                Promenite profilnu sliku
              </p>
              <p className="profil-image-text" onClick={handleSkloniImage}>
                Uklonite profilnu sliku
              </p>
              <p className={slikaPromena ? "vidisePromena" : "nevidisePromena"}>
                {slikaPromena}
              </p>
              <div className="profil-buttons">
                <button
                  className="profil-action-btn"
                  onClick={() => navigate("/novcanik")}
                >
                  <FiDollarSign className="profil-btn-icon" />
                  <span>Novčanik</span>
                </button>

                <button
                  className="profil-action-btn"
                  onClick={() => setShowCredentialsForm(true)}
                >
                  <FiKey className="profil-btn-icon" />
                  <span>Promeni kredencijale</span>
                </button>
              </div>
              {/* INTERESOVANJA ISPOD PROFILNE SLIKE */}
              {interesovanja.length > 0 && (
                <div className="profil-interesovanja-section profil-interesovanja-right">
                  <div className="profil-interesovanja-title">
                    Tvoja interesovanja
                  </div>
                  <div className="profil-interesovanja-list">
                    {interesovanja.map(
                      (grp, i) =>
                        grp.tagovi &&
                        grp.tagovi.length > 0 && (
                          <div key={i} className="profil-interesovanja-grupa">
                            {grp.kategorija && (
                              <span className="profil-interesovanja-kat">
                                {grp.kategorija}:
                              </span>
                            )}
                            {grp.tagovi.map((tag, idx) => (
                              <span
                                key={idx}
                                className="profil-interesovanje-tag"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="profil-card-row">
              <div className="profil-form-col">
                {/* Gornja traka za greške (samo za kredencijale) */}
                {errMsg && <div className="cred-error">{errMsg}</div>}

                <div className="profil-form-group">
                  <label className="profil-label">
                    Username
                    <span className={validUsername ? "valid" : "hide"}>
                      <FontAwesomeIcon icon={faCheck} />
                    </span>
                    <span
                      className={
                        validUsername || !credentials.username
                          ? "hide"
                          : "invalid"
                      }
                    >
                      <FontAwesomeIcon icon={faTimes} />
                    </span>
                  </label>
                  <input
                    className="profil-input"
                    placeholder="Novi username"
                    name="username"
                    value={credentials.username}
                    onChange={handleChangeCredentials}
                    onFocus={() => setUsernameFocus(true)}
                    onBlur={() => setUsernameFocus(false)}
                    aria-invalid={validUsername ? "false" : "true"}
                    aria-describedby="usernote"
                  />
                  <p
                    id="usernote"
                    className={
                      usernameFocus && credentials.username && !validUsername
                        ? "instructions"
                        : "offscreen"
                    }
                  >
                    <FontAwesomeIcon icon={faInfoCircle} /> 4–24 karaktera. Mora
                    početi slovom. Dozvoljeni: slova, brojevi, minus, donja
                    crta.
                  </p>
                </div>

                <div className="profil-form-group">
                  <label className="profil-label">
                    Stara lozinka
                    <span className={hasOldPwd ? "valid" : "hide"}>
                      <FontAwesomeIcon icon={faCheck} />
                    </span>
                    <span
                      className={hasOldPwd || !oldPwdFocus ? "hide" : "invalid"}
                    >
                      <FontAwesomeIcon icon={faTimes} />
                    </span>
                  </label>

                  <div className="profil-input-wrap">
                    <input
                      type={showPwd.old ? "text" : "password"}
                      className="profil-input"
                      placeholder="Unesite staru lozinku"
                      name="staraLozinka"
                      value={credentials.staraLozinka}
                      onChange={handleChangeCredentials}
                      onFocus={() => setOldPwdFocus(true)}
                      onBlur={() => setOldPwdFocus(false)}
                      aria-invalid={hasOldPwd ? "false" : "true"}
                      aria-describedby="oldpwdnote"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="pwd-toggle"
                      onClick={() => togglePwd("old")}
                      aria-label={
                        showPwd.old ? "Sakrij lozinku" : "Prikaži lozinku"
                      }
                      aria-pressed={showPwd.old}
                    >
                      <FontAwesomeIcon
                        icon={showPwd.old ? faEyeSlash : faEye}
                      />
                    </button>
                  </div>

                  <p
                    id="oldpwdnote"
                    className={
                      oldPwdFocus && !hasOldPwd ? "instructions" : "offscreen"
                    }
                  >
                    <FontAwesomeIcon icon={faInfoCircle} /> Ovo je vaša trenutna
                    lozinka – obavezno polje.
                  </p>
                </div>

                <div className="profil-form-group">
                  <label className="profil-label">
                    Nova lozinka
                    <span className={validNewPwd ? "valid" : "hide"}>
                      <FontAwesomeIcon icon={faCheck} />
                    </span>
                    <span
                      className={
                        validNewPwd || !credentials.novaLozinka
                          ? "hide"
                          : "invalid"
                      }
                    >
                      <FontAwesomeIcon icon={faTimes} />
                    </span>
                  </label>

                  <div className="profil-input-wrap">
                    <input
                      type={showPwd.new ? "text" : "password"}
                      className="profil-input"
                      placeholder="Unesite novu lozinku"
                      name="novaLozinka"
                      value={credentials.novaLozinka}
                      onChange={handleChangeCredentials}
                      onFocus={() => setNewPwdFocus(true)}
                      onBlur={() => setNewPwdFocus(false)}
                      aria-invalid={validNewPwd ? "false" : "true"}
                      aria-describedby="pwdnote"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="pwd-toggle"
                      onClick={() => togglePwd("new")}
                      aria-label={
                        showPwd.new ? "Sakrij lozinku" : "Prikaži lozinku"
                      }
                      aria-pressed={showPwd.new}
                    >
                      <FontAwesomeIcon
                        icon={showPwd.new ? faEyeSlash : faEye}
                      />
                    </button>
                  </div>

                  <p
                    id="pwdnote"
                    className={
                      newPwdFocus && !validNewPwd ? "instructions" : "offscreen"
                    }
                  >
                    <FontAwesomeIcon icon={faInfoCircle} /> 8–24 karaktera. Mora
                    sadržati malo i veliko slovo, broj i specijalan znak
                    (!@#$%).
                  </p>
                </div>

                <div className="profil-form-group">
                  <label className="profil-label">
                    Potvrdi novu lozinku
                    <span
                      className={
                        validMatch && credentials.ponovljenaLozinka
                          ? "valid"
                          : "hide"
                      }
                    >
                      <FontAwesomeIcon icon={faCheck} />
                    </span>
                    <span
                      className={
                        validMatch || !credentials.ponovljenaLozinka
                          ? "hide"
                          : "invalid"
                      }
                    >
                      <FontAwesomeIcon icon={faTimes} />
                    </span>
                  </label>

                  <div className="profil-input-wrap">
                    <input
                      type={showPwd.rep ? "text" : "password"}
                      className="profil-input"
                      placeholder="Potvrdite novu lozinku"
                      name="ponovljenaLozinka"
                      value={credentials.ponovljenaLozinka}
                      onChange={handleChangeCredentials}
                      onFocus={() => setMatchFocus(true)}
                      onBlur={() => setMatchFocus(false)}
                      aria-invalid={validMatch ? "false" : "true"}
                      aria-describedby="matchnote"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="pwd-toggle"
                      onClick={() => togglePwd("rep")}
                      aria-label={
                        showPwd.rep ? "Sakrij lozinku" : "Prikaži lozinku"
                      }
                      aria-pressed={showPwd.rep}
                    >
                      <FontAwesomeIcon
                        icon={showPwd.rep ? faEyeSlash : faEye}
                      />
                    </button>
                  </div>

                  <p
                    id="matchnote"
                    className={
                      matchFocus && !validMatch ? "instructions" : "offscreen"
                    }
                  >
                    <FontAwesomeIcon icon={faInfoCircle} /> Lozinke moraju biti
                    iste.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="profil-stats-row">
          {isOrganizator && (
            <div onClick={() => navigate("/vasi-dogadjaji")}>
              <StatCard
                label="Broj kreiranih događaja"
                value={profil.brojKreiranihDogadjaja}
              />
            </div>
          )}
          <div onClick={() => setOpenPraceni(true)}>
            <StatCard
              label="Broj zapraćenih korisnika"
              value={profil.BrojPracenih}
            />
          </div>
          <ListaPracenih
            open={openPraceni}
            onClose={() => setOpenPraceni(false)}
            fetchPraceni={fetchPraceni}
            setProfil={setProfil}
          />
          <div onClick={() => setOpenPratioci(true)}>
            <StatCard label="Broj pratioca" value={profil.BrojPratioca} />
          </div>
          <ListaPratilaca
            open={openPratioci}
            onClose={() => setOpenPratioci(false)}
            fetchPratioca={fetchPratioci}
            setProfil={setProfil}
          />
          {isOrganizator && (
            <div onClick={() => navigate("/vasi-dogadjaji")}> 
              <StatCard
                label="Broj kreiranih resursa"
                value={profil.brojKreiranihResursa}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          className="profil-save-btn"
          onClick={() => {
            if (showCredentialsForm) {
              if (!canSubmitCreds) {
                if (!validUsername) setErrMsg("Neispravan username.");
                else if (!credentials.staraLozinka)
                  setErrMsg("Unesite staru lozinku.");
                else if (!validNewPwd)
                  setErrMsg("Nova lozinka nije dovoljno jaka.");
                else if (!validMatch) setErrMsg("Lozinke se ne poklapaju.");
                return; // ne šalji request
              }
              handleSaveCredentials();
            } else {
              handleSave();
            }
          }}
          disabled={showCredentialsForm ? isSavingCreds : false} // disable SAMO dok šalješ
        >
          {showCredentialsForm && isSavingCreds ? "Čuvam..." : "Sačuvaj izmene"}
        </button>

        {poruka && (
          <div
            className={`profil-poruka ${
              poruka.startsWith("Podaci")
                ? "profil-poruka-success"
                : "profil-poruka-error"
            }`}
          >
            {poruka}
          </div>
        )}
      </div>
      {showPopup && (
        <div
          className="ppopup-overlay"
          onClick={(e) => {
            if (e.target.classList.contains("ppopup-overlay"))
              setShowPopup(false);
          }}
        >
          <div
            className={`ppopup-content ${
              popup.success ? "ppopup-success" : "ppopup-error"
            }`}
            role="dialog"
            aria-modal="true"
          >
            <h2>{popup.title}</h2>
            <p>{popup.message}</p>
            <div className="ppopup-actions">
              <button
                className="ppopup-btn"
                onClick={() => {
                  setShowPopup(false);
                  if (popup.success) setShowCredentialsForm(false);
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
      <footer>
      <Footer />
      </footer>
    </div>
  );
}
