import React, { createContext, useContext, useState } from "react";

const DogadjajContext = createContext();

export function useDogadjaj() {
  return useContext(DogadjajContext);
}

export function DogadjajProvider({ children }) {
  const [dogadjaj, setDogadjaj] = useState({
    Naziv: "",
    Kategorija: [],
    Kategorije:[],
    Sesije: [],
    Lokacija: "",
    Opis: "",
    Usluge: [],
    Karte: [],
    Slike: [],
    Mapa: null,
    TvojeUsluge: [],
    PodDogadjaji: [],
    CenaUsluga: 0
  });

  function updateField(field, value) {
    setDogadjaj(prev => ({ ...prev, [field]: value }));
  }
  function updateSesije(sesije) {
    setDogadjaj(prev => ({ ...prev, Sesije: sesije }));
  }
  function updateCenaUsluga(cena) {
    setDogadjaj(prev => ({ ...prev, CenaUsluga: cena }));
  }
  function updateUsluge(usluge) {
    setDogadjaj(prev => ({ ...prev, Usluge: usluge }));
    console.log(dogadjaj.Usluge);
  }
  function updateMapa(mapa) {
    setDogadjaj(prev => ({ ...prev, Mapa: mapa }));
  }
  function updateTvojeUsluge(uslugalokalna){
    setDogadjaj(prev =>  ({ ...prev, TvojeUsluge: uslugalokalna }) )
    console.log(dogadjaj.TvojeUsluge);
  }
  function updatePodDogadjaji(podDogadjaji) {
    setDogadjaj(prev => ({ ...prev, PodDogadjaji: podDogadjaji }));
  }
  return (
    <DogadjajContext.Provider value={{
      dogadjaj,
      updateField,
      updateSesije,
      updateUsluge,
      updateTvojeUsluge,
      updateMapa,
      setDogadjaj,
      updatePodDogadjaji,
      updateCenaUsluga
    }}>
      {children}
    </DogadjajContext.Provider>
  );
}
