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


function StatCard({ label, value, onClick }) {
    return (
        <div className="profil-stat-card"  onClick={onClick} style={{ cursor: "pointer" }}>
            <div className="profil-stat-label">{label}</div>
            <div className="profil-stat-value">{value}</div>
        </div>
    );
}

export default function Profil() {
    const [slikaPromena,setSlikaPromena] = useState("");
    const [openPraceni, setOpenPraceni] = useState(false);
    const [openPratioci, setOpenPratioci] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const [showCredentialsForm, setShowCredentialsForm] = useState(false);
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
        profilnaSlika:  profilSlike,
        profilnaSlikaBase64: null,
    });
    const [interesovanja, setInteresovanja] = useState([]);
    const [poruka, setPoruka] = useState("");
    const [loading, setLoading] = useState(true);
    const [credentials, setCredentials] = useState({
        username: '',
        staraLozinka: '',
        novaLozinka: '',
        ponovljenaLozinka: ''
    });
    const handleChangeCredentials = (e) => {
        const { name, value } = e.target;
        setCredentials(c => ({
            ...c,
            [name]: value
        }));
    };
     const handleSaveCredentials = async () => {
        setPoruka("");
        try {
            const res = await fetch(`${config.baseURL}/api/PromenaLozinkeKontroler`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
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
                setPoruka(message || "Lozinka i korisničko ime uspešno promenjeni.");
            } else {
                const error = await res.text();
                throw new Error(error || "Greška prilikom promene kredencijala.");
            }
        } catch (e) {
            setPoruka(e.message);
        }
    };
    useEffect(() => {
    async function fetchProfil() {
        try {
            // FETCH PROFIL
            const res = await fetch(`${config.baseURL}/api/DajKorisnika`, {
                headers: {
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`
                }
            });
            console.log(sessionStorage.getItem("token"));
            if (!res.ok) throw new Error("Neuspešan zahtev za korisnika.");

            const tekst = await res.text();
            if (!tekst) throw new Error("Prazan odgovor za korisnika.");

            const k = JSON.parse(tekst);
            console.log(k);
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
                profilnaSlika: k?.slikaBase64 && k?.slikaBase64 !== "nema"
                    ? `data:image/jpeg;base64,${k.slikaBase64}`
                    :  profilSlike,
                profilnaSlikaBase64: null,
            }));

            setCredentials(c => ({...c, username: k.username || ''}));
            const intRes = await fetch(`${config.baseURL}/api/VratiInteresovanje`, {
                headers: {
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`
                }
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
    const handleSkloniImage = () =>  {setProfil((p) => ({
                ...p,
                profilnaSlika: profilSlike,
                profilnaSlikaBase64: "nema",
            })
            
        );;
    setSlikaPromena("Slike je uklonjena.");}
    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            setProfil((p) => ({
                ...p,
                profilnaSlika: ev.target.result,
                profilnaSlikaBase64: ev.target.result.split(",")[1],
            }));
        };
        reader.readAsDataURL(file);
        setSlikaPromena("Nova slika je izabrana.");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfil((p) => ({
            ...p,
            [name]: value,
        }));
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
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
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

    if (loading) return <div className="profil-loading">Učitavanje...</div>;

    
    async function fetchPraceni() {
    try {
        const res = await fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, {
        headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
        }
    });
        if (!res.ok) throw new Error("Neuspešan zahtev");
        const data = await res.json();
        // console.log("Podaci sa servera:", data);    
        return data; 
    } catch (error) {
        console.error("Greška prilikom fetchovanja zapraćenih:", error);
        return [];
    }
    }
    async function fetchPratioci() {
    try {
        const res = await fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaPratilaca`, {
        headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
        }
    });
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
            <div className="profil-main">
                <div className="profil-header-row">
                    <img
                        src={Strelica}
                        className="profil-back-arrow"
                        onClick={() => navigate(-1)}
                        alt="nazad"
                    />
                    <div>
                        <h2 className="profil-title">Profil</h2>
                        <p className="profil-desc">
                            Opišite sebe, vaša interesovanja i povežite se sa drugim korisnicima sa istim zanimanjima!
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
                        <p className="profil-image-text" onClick={handleImageClick}>Promenite profilnu sliku</p>
                        <p className="profil-image-text" onClick={handleSkloniImage}>Uklonite profilnu sliku</p>
                        <p className={slikaPromena? "vidisePromena" : "nevidisePromena"}>{slikaPromena}</p>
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
                                <div className="profil-interesovanja-title">Tvoja interesovanja</div>
                                <div className="profil-interesovanja-list">
                                    {interesovanja.map((grp, i) =>
                                        grp.tagovi && grp.tagovi.length > 0 && (
                                            <div key={i} className="profil-interesovanja-grupa">
                                                {grp.kategorija && <span className="profil-interesovanja-kat">{grp.kategorija}:</span>}
                                                {grp.tagovi.map((tag, idx) =>
                                                    <span key={idx} className="profil-interesovanje-tag">{tag}</span>
                                                )}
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
                        {/* OVO SE PRIKAZUJE SAMO KADA JE showCredentialsForm === true */}
                        <div className="profil-card-row">
                            <div className="profil-form-col">
                            <div className="profil-form-group">
                                <label className="profil-label">Username</label>
                                <input 
                                    className="profil-input" 
                                    placeholder="Novi username" 
                                    name="username"
                                    value={credentials.username}
                                    onChange={handleChangeCredentials}
                                />
                            </div>
                            <div className="profil-form-group">
                                <label className="profil-label">Stara lozinka</label>
                                 <input 
                                    type="password" 
                                    className="profil-input" 
                                    placeholder="Unesite staru lozinku" 
                                    name="staraLozinka"
                                    value={credentials.staraLozinka}
                                    onChange={handleChangeCredentials}
                                />
                            </div>
                            <div className="profil-form-group">
                                <label className="profil-label">Nova lozinka</label>
                                <input 
                                    type="password" 
                                    className="profil-input" 
                                    placeholder="Unesite novu lozinku" 
                                    name="novaLozinka"
                                    value={credentials.novaLozinka}
                                    onChange={handleChangeCredentials}
                                />
                            </div>
                            <div className="profil-form-group">
                                <label className="profil-label">Potvrdi novu lozinku</label>
                                <input 
                                    type="password" 
                                    className="profil-input" 
                                    placeholder="Potvrdite novu lozinku" 
                                    name="ponovljenaLozinka"
                                    value={credentials.ponovljenaLozinka}
                                    onChange={handleChangeCredentials}
                                />
                            </div>
                            </div>
                        </div>
                        </>
                    )}

                <div className="profil-stats-row">
                    <div onClick={() => navigate('/vasi-dogadjaji')}>
                    <StatCard label="Broj kreiranih događaja" value={profil.brojKreiranihDogadjaja} />
                    </div>
                    <div onClick={() => setOpenPraceni(true)}>
                    <StatCard label="Broj zapraćenih korisnika" value={profil.BrojPracenih} />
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
                    <div onClick={() => navigate('/vasi-dogadjaji')}>
                   <StatCard label="Broj kreiranih resursa" value={profil.brojKreiranihResursa} />
                   </div>
                </div>
                

               

                <button className="profil-save-btn" onClick={() => {
                    if (showCredentialsForm) {
                        handleSaveCredentials();
                        setShowCredentialsForm(false); 
                    } else {
                        handleSave(); 
                    }
                 }}>
                    Sačuvaj izmene
                </button>
                {poruka && (
                    <div className={`profil-poruka ${poruka.startsWith("Podaci") ? "profil-poruka-success" : "profil-poruka-error"}`}>
                        {poruka}
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
}