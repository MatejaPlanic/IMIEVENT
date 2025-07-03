import React, { createContext, useState, useContext } from 'react';

const StepContext = createContext();

export function StepProvider({ children }) {
  const [currentStep, setCurrentStep] = useState(1);

  const nextStep = () => {
    setCurrentStep(prev => (prev < 4 ? prev + 1 : prev));
  };

  const resetStep = () => {
    setCurrentStep(1);
  };

  return (
    <StepContext.Provider value={{ currentStep, setCurrentStep, nextStep, resetStep }}>
      {children}
    </StepContext.Provider>
  );
}

export function useStep() {
  return useContext(StepContext);
}
