import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import Traka from "../../komponente/TrakaUsluge";
import Strelica from "./strelica.png";
import "./Mediji.css";
import React, { useEffect, useRef, useState } from "react";
import { useStep } from './StepContext';
import { useNavigate } from "react-router-dom";
import { FiX } from "react-icons/fi"; // Uvezeno za ikonu za brisanje

export default function Mediji() {
    const { uslugaPodaci, setUslugaPodaci, resetStep, currentStep, setCurrentStep } = useStep();
    const fileInputRef = useRef();
    const navigate = useNavigate();
    useEffect(() => {
        if (currentStep !== 3) {
            setCurrentStep(3);
        }
        if(uslugaPodaci.naziv === "")
          navigate("/usluge");
    }, [currentStep, setCurrentStep]);

    // Novo stanje za uvećanu sliku
    const [selectedImage, setSelectedImage] = useState(null);

    const handleClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = async (e) => {
        const newFiles = Array.from(e.target.files);

        // Ograničite broj slika ako je potrebno
        // if (uslugaPodaci.SlikeBase64.length + newFiles.length > 5) {
        //   alert("Možete dodati najviše 5 slika.");
        //   return;
        // }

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
            SlikeBase64: [...(prev.SlikeBase64 || []), ...readFilesAsBase64]
        }));
    };

    const handleRemoveImage = (index) => {
        setUslugaPodaci(prev => {
            const newImages = [...(prev.SlikeBase64 || [])];
            newImages.splice(index, 1);
            return {
                ...prev,
                SlikeBase64: newImages
            };
        });
    };

    const handleImageClick = (image) => {
        setSelectedImage(image);
    };

    const handleCloseModal = () => {
        setSelectedImage(null);
    };

    return (
        <div className="page-shell">
            <HederLogovan />
            <main className="page-content">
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
                        alt="Nazad"
                    />
                    <p id="tekst-dogadjaj">Kreiraj svoju uslugu</p>
                </div>
                <Traka />
            </div>

            <div className="dropzone-container">
                <p className="file-picker-text">Potraži fajl koji želiš da dodaš</p>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    style={{ display: "none" }}
                    accept="image/*"
                />
                <div className="dropzone" onClick={handleClick}>
                    <div className="upload-icon">⬇</div>
                    <p className="dropzone-text">
                        Ubaci fajlove koje želiš da dodaš (slika)
                    </p>
                </div>
            </div>

            {/* Prikaz slika sa opcijama za brisanje i uvećanje */}
            {uslugaPodaci.SlikeBase64 && uslugaPodaci.SlikeBase64.length > 0 && (
                <div className="image-previews-container">
                    {uslugaPodaci.SlikeBase64.map((image, index) => (
                        <div key={index} className="image-preview-wrapper">
                            <img
                                src={image}
                                alt={`Usluga slika ${index + 1}`}
                                className="image-preview-thumbnail"
                                onClick={() => handleImageClick(image)}
                            />
                            <button
                                className="remove-image-btn"
                                onClick={() => handleRemoveImage(index)}
                                aria-label="Ukloni sliku"
                            >
                                <FiX />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal za uvećanu sliku */}
            {selectedImage && (
                <div className="image-modal-overlay" onClick={handleCloseModal}>
                    <div className="image-modal-content" onClick={e => e.stopPropagation()}>
                        <button className="image-modal-close-btn" onClick={handleCloseModal}>
                            <FiX />
                        </button>
                        <img src={selectedImage} alt="Uvećana slika" className="enlarged-image" />
                    </div>
                </div>
            )}

            <div id="divMediji">
                <button
                    onClick={() => {
                        // Možete dodati validaciju da li je barem jedna slika dodata
                        navigate("/pregled-usluge");
                    }}
                    className="NextButton"
                >
                    Sačuvaj i nastavi
                </button>
            </div>

            </main>
            <Footer />
        </div>
    );
}