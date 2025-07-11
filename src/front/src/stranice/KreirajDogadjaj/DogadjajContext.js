import React, { createContext, useContext, useState } from "react";

const DogadjajContext = createContext();

export function useDogadjaj() {
  return useContext(DogadjajContext);
}

export function DogadjajProvider({ children }) {
  const [dogadjaj, setDogadjaj] = useState({
    Naziv: "",
    Kategorija: "",
    Sesije: [], // svaki je { Datum, VremePocetka, VremeKraja }
    Lokacija: "",
    Opis: "",
    Usluge: [],
    Karte: [],
    Slike: [],
  });

  // field je "Naziv", "Lokacija", "Kategorija", "Opis"
  function updateField(field, value) {
    setDogadjaj(prev => ({ ...prev, [field]: value }));
  }
  function updateSesije(sesije) {
    setDogadjaj(prev => ({ ...prev, Sesije: sesije }));
  }
  // ostale funkcije za Usluge, Karte, Slike na sledećim stranicama

  return (
    <DogadjajContext.Provider value={{
      dogadjaj, updateField, updateSesije, setDogadjaj
    }}>
      {children}
    </DogadjajContext.Provider>
  );
}
