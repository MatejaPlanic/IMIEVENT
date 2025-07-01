import React from 'react';
import { useStep } from '../stranice/Usluge/StepContext';
import { useNavigate } from 'react-router-dom';

export default function NextButton({ onValidate, nextPage }) {
  const { nextStep } = useStep();
  const navigate = useNavigate();

  const handleClick = () => {
    if (onValidate) {
      const valid = onValidate();
      if (!valid) return;
    }
    nextStep();
    if (nextPage) {
      navigate(nextPage);
    }
  };

  return (
    <button onClick={handleClick}>Sačuvaj i nastavi</button>
  );
}
