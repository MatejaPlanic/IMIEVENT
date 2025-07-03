import "./TrakaUsluge.css"
import { useStep } from '../stranice/Usluge/StepContext';
import React, { useState, useEffect } from "react";


export default function Traka ()
{
     const { currentStep } = useStep();

 useEffect(() => {
    const progress = document.getElementById("progress-line");
    if (progress) {
      progress.style.width = `${(currentStep / 4) * 100}%`;
    }

    
    for (let i = 1; i <= 4; i++) {
      const step = document.getElementById(`step-${i}`);
      if (step) {
        if (i <= currentStep) {
          step.classList.add("active");
        } else {
          step.classList.remove("active");
        }
      }
    }
  }, [currentStep]);

    return(
        <div id="stepper-wrapper">
                    <div id="stepper">
                        <div id="step-1" class="step active">
                        <div id="bullet-1" class="bullet"></div>
                        <p id="label-1">Opis</p>
                        </div>
                        <div id="step-2" class="step">
                        <div id="bullet-2" class="bullet"></div>
                        <p id="label-2">Cene</p>
                        </div>
                        <div id="step-3" class="step">
                        <div id="bullet-3" class="bullet"></div>
                        <p id="label-3">Mediji</p>
                        </div>
                        <div id="step-4" class="step">
                        <div id="bullet-4" class="bullet"></div>
                        <p id="label-4">Kategorije</p>
                        </div>
                        <div id="progress-line"></div>
                    </div>
                </div>

    );
}