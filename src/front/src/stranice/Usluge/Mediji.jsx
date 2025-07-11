import HederLogovan from "../../komponente/HederLogovan"
import Footer from "../../komponente/Footer";
import Traka from "../../komponente/TrakaUsluge";
import Strelica from "./strelica.png";
import "./Mediji.css"
import NextButton from "../../komponente/Dugme";
import React, { useRef, useState } from "react";
import { useStep } from './StepContext';
import { useNavigate } from "react-router-dom";
import config from "../../config";

export default function Mediji()
{
    const{uslugaPodaci,setUslugaPodaci,resetStep,currentStep,setCurrentStep} = useStep();
    const fileInputRef = useRef();
    const navigate = useNavigate();

    const handleClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = async  (e) => {
        const newFiles = Array.from(e.target.files);

        const readFilesAsBase64 = await Promise.all(
            newFiles.map(file => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
                });
            })
        );

         setUslugaPodaci(prev => ({
            ...prev,
            SlikeBase64: [...prev.SlikeBase64, ...readFilesAsBase64]
        }));
    };

    

    const handleSubmit = async () =>{
        try {
            const res = await fetch(`${config.baseURL}/api/RegistrujUslugu`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json", 
            },
            body: JSON.stringify(uslugaPodaci),
            });

            if (res.ok) {
                resetStep();
                navigate("/pocetna")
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
            <HederLogovan/>
            <div id="gornji-deo">

                <div id="kreiraj-dogadjaj">
                    <img 
                    src={Strelica} 
                    id="strelica" 
                    onClick={() => {
                        if (currentStep > 1) {
                        setCurrentStep(prev => prev - 1);
                        }
                        navigate("/cene-usluge");
                    }}
                    />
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