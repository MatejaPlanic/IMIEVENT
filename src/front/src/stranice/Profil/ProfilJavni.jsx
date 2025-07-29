import React from "react";
import JavniProfil from "../../komponente/JavniProfil";
import HederLogovan from "../../komponente/HederLogovan";
import profil from './profil.png'
import { useParams } from "react-router-dom";
 

function ProfilJavni(){
    const { id } = useParams();
    return(
        <>
        <HederLogovan></HederLogovan>
        <JavniProfil idkorisnika={id}/>
        </>
        
    );
}

export default ProfilJavni;
