import React, { createContext, useContext, useState } from "react";

const DogadjajContext = createContext();

export function useDogadjaj() {
  return useContext(DogadjajContext);
}

export function DogadjajProvider({ children }) {
  const [dogadjaj, setDogadjaj] = useState({
    Naziv: "",
    Kategorija: "",
    Sesije: [],
    Lokacija: "",
    Opis: "",
    Usluge: [],
    Karte: [],
    Slike: [],
  });

  function updateField(field, value) {
    setDogadjaj(prev => ({ ...prev, [field]: value }));
  }
  function updateSesije(sesije) {
    setDogadjaj(prev => ({ ...prev, Sesije: sesije }));
  }
  function updateUsluge(usluge) {
    setDogadjaj(prev => ({ ...prev, Usluge: usluge }));
  }
  return (
    <DogadjajContext.Provider value={{
      dogadjaj,
      updateField,
      updateSesije,
      updateUsluge,
      setDogadjaj
    }}>
      {children}
    </DogadjajContext.Provider>
  );
}
