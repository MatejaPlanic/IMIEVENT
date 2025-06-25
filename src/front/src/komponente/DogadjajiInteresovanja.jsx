import React from "react";
import "./DogadjajiInteresovanja.css"
import Strelica from "../stranice/PocetnaStrana/slike/strelica.jpg"


export default function InteresovanjaZuto()
{
    return(
    <div id="zuto">
            <div id="tekst2">
                <p>Događaji prilagođeni vašim interesovanjima!</p>
                <p>Izaberi događaje koji te najviše interesuju da bi ti bili prikazani prvi</p>
            </div>
            <button id="dugme">Započni -›</button>
    </div>
    );
}