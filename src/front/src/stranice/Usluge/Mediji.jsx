import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
import Traka from "../../komponente/TrakaUsluge";
import Strelica from "./strelica.png";
import "./Mediji.css"
import NextButton from "../../komponente/Dugme";
import React, { useRef, useState } from "react";
import { useStep } from './StepContext';

export default function Mediji()
{
    const fileInputRef = useRef();

    const[fajlovi,setFajlovi] = useState([]);

    const handleClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files);
        setFajlovi(prev => [...prev, ...newFiles]);
    };

    const{uslugaPodaci} = useStep();

    const handleSubmit = async () =>{
        const formData = new FormData();

        formData.append("usluga",JSON.stringify(uslugaPodaci))

        fajlovi.forEach((file,_) =>{
            formData.append("slike",file);
        });

        try {
            const res = await fetch("http://localhost:5167/api/DajUslugu", {
            method: "POST",
            body: formData,
            });

            if (res.ok) {
                alert("Uspesno poslato!");
            } else {
                alert("Greška pri slanju");
            }
        } 
        catch (err) {
            console.error("Greška:", err);
        }
    }

    return(
        <>
            <Heder/>
            <div id="gornji-deo">

                <div id="kreiraj-dogadjaj">
                    <img src={Strelica} id="strelica" />
                    <p id="tekst-dogadjaj">Kreiraj svoju uslugu</p>
                </div>

                <Traka/>

            </div>

            <div className="dropzone-container">
                <p className="file-picker-text">Potraži fajl koji želiš da dodaš</p>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    style={{ display: "none" }}
                />
                <div className="dropzone" onClick={handleClick}>
                    <div className="upload-icon">⬇</div>
                    <p className="dropzone-text">
                    Ubaci fajlove koje želiš da dodaš (slika)
                    </p>
                </div>
                
            </div>

            <div id="divMediji">
                <NextButton onClick={handleSubmit}/>
            </div>

            <Footer></Footer>

        
        </>
    )
}