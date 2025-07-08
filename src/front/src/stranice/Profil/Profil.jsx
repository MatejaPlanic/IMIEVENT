import Strelica from "./strelica.png";
import HederLogovan from "../../komponente/HederLogovan";
import "./Profil.css";
import Logo from "../../komponente/logo.png"
import Footer from "../../komponente/Footer";
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Profil() {
    const fileInputRef = useRef(null);
    const [profilnaSlika, setProfilnaSlika] = useState(Logo);
    const navigate = useNavigate();
    const handleImageClick = () => {
    fileInputRef.current.click(); 
    };

    const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const imageUrl = URL.createObjectURL(file);
        setProfilnaSlika(imageUrl); 
    }
    };

    return (
        <div className="app-root">
            <HederLogovan />
        <div className="sadrzaj">
            <div id="profil-gore">
                <img src={Strelica} id="strelica-profil" onClick={()=>navigate(-1)}/>
                <div id="tekst-profil">
                    <p id="tekst-naslov-profil">Profil</p>
                    <p id="tekst-opis-profil">Opišite sebe, vaša interesovanja i povežite se sa drugim korisnicima sa istim zanimanjima!</p>
                </div>
            </div>

            <div id="sadrzaj-profil">
                <div id="leva-strana-profil">
                    <div id="kartice-profil">
                        <div className="kolona-profil">
                            <input className="kartica-profil" placeholder="Kako se zovem" />
                            <input className="kartica-profil" placeholder="Kako se prezivam" />
                            <input className="kartica-profil" placeholder="Kada sam rođen" />
                            <input className="kartica-profil" placeholder="Čime se bavim" />
                        </div>
                        <div className="kolona-profil">
                            <input className="kartica-profil" placeholder="Broj kreiranih događaja" />
                            <input className="kartica-profil" placeholder="Broj zapraćenih korisnika" />
                            <input className="kartica-profil" placeholder="Broj kreiranih resursa" />
                            <input className="kartica-profil" placeholder="Broj posećenih događaja" />
                        </div>
                    </div>

                    <div id="o-meni-profil">
                        <p>O meni</p>
                        <textarea placeholder="Dodajte zanimljivosti o sebi" />
                    </div>

                </div>

                <div id="desna-strana-profil">
                    <div id="profilna-wrapper">
                        <img 
                            src={profilnaSlika} 
                            id="slika-profil" 
                            onClick={handleImageClick}
                            style={{cursor:"pointer"}}
                        />
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={handleImageChange}
                            style={{ display: "none" }}
                        />
                        <p id="tekst-slika-profil">Promenite profilnu sliku</p>
                    </div>
                </div>

                <div id="donji-red-profil">
                    <div id="dole-levo-profil">
                        <div className="sekcija-profil">
                            <img src={Logo} className="ikona-profil" />
                            <p>Događaji koje ste posetili</p>
                        </div>
                        <div className="sekcija-profil">
                            <img src={Logo} className="ikona-profil" />
                            <p>Prijatelji</p>
                        </div>
                    </div>

                    <div id="interesovanja-profil">
                        <p>Vaša interesovanja</p>
                        <div className="tagovi-profil">
                            <span>Putovanja</span>
                            <span>Koncert</span>
                            <span>Rejv</span>
                            <span>Festival</span>
                        </div>
                    </div>
                </div>

                
            </div>
        </div>
            <Footer />
        </div>
    );
}
