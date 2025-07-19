import React from "react";
import "./ProfilUsluge.css";
import slika1 from "./concert.jpg";
import Heder from "../../komponente/Heder";
export default function ProfilUsluge() {

    return (
        <>
        <Heder></Heder>
        <div className="ProfilUsluge">
            <div className="Uslugaa">
            <div className="Usluga">
            <div className="Slikaklasa">
              <img src={slika1} className="Slika" alt="aa" >
              </img>
              </div>
              <div className="Ovojejako">
                <h2>Ovo je dogadjaj koji morate posetiti</h2>
                
              </div>
              <div className="Ovojejakoh5">
                <h5>Ovaj dogadjaj morate videti zato sto je on mnogo lud i bas je onako potreban svuda i ovde ce stojati opis neke usluge</h5>
              </div>
            </div>
            </div>
            <div className="Podaci">
               Lorem ipsum dolor, sit amet consectetur adipisicing elit. Perferendis, fugit voluptate saepe animi laboriosam ratione quis. Illo atque ad, illum sequi molestiae ab quae maxime. Ipsa itaque odit maiores commodi?
            </div>

        </div>
        </>
    );

};