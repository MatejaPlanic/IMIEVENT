import React from "react";
import KarticaSaDogadjajem from "./KarticaSaDogadjajem"
import "./Aktivizam.css"

export default function Aktivizam()
{
// const dogadjaji = [
//   {
//     naziv: "Koncert",
//     datum: "28. Jun",
//     lokacija: "Knežev Arsenal",
//     cena: "3000 rsd",
//     slika: "/slike/koncert1.jpg"
//   },
//   {
//     naziv: "Protest za pravdu",
//     datum: "29. Jun",
//     lokacija: "Trg Republike",
//     cena: "Besplatno",
//     slika: "/slike/protest.jpg"
//   },
//   {
//     naziv: "Ekološki skup",
//     datum: "30. Jun",
//     lokacija: "Zeleni Venac",
//     cena: "100 rsd",
//     slika: "/slike/ekoloski.jpg"
//   },
//   {
//     naziv: "Radionica aktivizma",
//     datum: "1. Jul",
//     lokacija: "Impact Hub",
//     cena: "500 rsd",
//     slika: "/slike/radionica.jpg"
//   },
//   {
//     naziv: "Marš solidarnosti",
//     datum: "2. Jul",
//     lokacija: "Knez Mihailova",
//     cena: "Besplatno",
//     slika: "/slike/mars.jpg"
//   },
//   {
//     naziv: "Filmsko veče aktivizma",
//     datum: "3. Jul",
//     lokacija: "Dom omladine",
//     cena: "300 rsd",
//     slika: "/slike/film.jpg"
//   }
// ];


    return(
        <div id="aktivizam">

            <h3> Istražite <b>Aktivizam</b> </h3>        
        

            <div id="kartice">
                <p>‹</p>
                <div id="grid">
                    <KarticaSaDogadjajem/>
                    <KarticaSaDogadjajem/>
                    <KarticaSaDogadjajem/>
                    <KarticaSaDogadjajem/>
                    <KarticaSaDogadjajem/>
                    <KarticaSaDogadjajem/>
                </div>
                <p>›</p>
            </div>
        </div>

    );
}