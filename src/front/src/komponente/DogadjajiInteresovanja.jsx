import React from "react";
import "./DogadjajiInteresovanja.css"
import Strelica from "../stranice/PocetnaStrana/slike/strelica.jpg"
import { useNavigate } from "react-router-dom";


export default function InteresovanjaZuto()
{
    const navigate = useNavigate();
    return(
    <div id="zuto">
            <div id="tekst2">
                <p>Događaji prilagođeni vašim interesovanjima!</p>
                <p>Izaberi događaje koji te najviše interesuju da bi ti bili prikazani prvi</p>
            </div>
            <button id="dugme" onClick={()=>navigate("/interesovanja")}>Započni -›</button>
    </div>
    );
}