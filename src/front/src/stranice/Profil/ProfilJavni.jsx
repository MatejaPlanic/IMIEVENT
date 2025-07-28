import React from "react";
import JavniProfil from "../../komponente/JavniProfil";
import HederLogovan from "../../komponente/HederLogovan";
import profil from './profil.png'

 const testKorisnik = {
    ime: "Petar Petrović",
    slika: profil,
    opis: "Ljubitelj knjiga i koncerata.",
    aktivnosti: ["Prisustvovao festivalu Exit", "Organizovao humanitarnu akciju"],
    interesovanja: ["Muzika", "Putovanja", "Volontiranje"]
    };

function ProfilJavni(){
    return(
        <>
        <HederLogovan></HederLogovan>
        <JavniProfil korisnik={testKorisnik}/>
        </>
        
    );
}

export default ProfilJavni;
