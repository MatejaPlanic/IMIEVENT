import React, { createContext, useState, useContext } from 'react';

const StepContext = createContext();

export function StepProvider({ children }) {
  const [currentStep, setCurrentStep] = useState(1);

  const [uslugaPodaci, setUslugaPodaci] = useState({
    naziv: "",
    datum: "",
    vremePocetno: "",
    vremeKrajnje: "",
    lokacija: "",
    opis: "",
    nizCena:[],
    nizSesija:[]
  });

  const nextStep = () => {
    setCurrentStep(prev => (prev < 4 ? prev + 1 : prev));
  };

  const resetStep = () => {
    setCurrentStep(1);
    setUslugaPodaci({
      naziv: "",
      datum: "",
      vremePocetno: "",
      vremeKrajnje: "",
      lokacija: "",
      opis: "",
      nizCena:[],
      nizSesija:[]
    });
  };

  return (
    <StepContext.Provider value={{
      currentStep,
      setCurrentStep,
      nextStep,
      resetStep,
      uslugaPodaci,
      setUslugaPodaci
    }}>
      {children}
    </StepContext.Provider>
  );
}


export function useStep() {
  return useContext(StepContext);
}
