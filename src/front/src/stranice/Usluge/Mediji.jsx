import Heder from "../../komponente/Heder";
import Footer from "../../komponente/Footer";
import Traka from "../../komponente/TrakaUsluge";
import Strelica from "./strelica.png";
import "./Mediji.css"
import NextButton from "../../komponente/Dugme";
import React, { useRef } from "react";


export default function Mediji()
{
    const fileInputRef = useRef();

    const handleClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const files = e.target.files;
        console.log("Dodati fajlovi:", files);
    };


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
                <NextButton/>
            </div>

            <Footer></Footer>

        
        </>
    )
}