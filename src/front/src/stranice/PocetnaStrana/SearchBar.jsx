import React from "react";
import "./SearchBar.css";
import lupa from './slike/lupa.png';
import lokacija from './slike/lokacija.png';
import strelica from './slike/strelica.png';

function SearchBar({onChangeSearch}) {

  const handleChange=(e)=>
  {
      onChangeSearch(e.target.value);
  };

  return (
    <div className="search-bar-container">
      <p className="subtitle">Najbolji događaji na jednom mestu</p>
      
      <div className="search-bar">
        <div className="search-icon"><img src={lupa} style={{ width: '30px', height: '30px'  }} /></div>
        <input
          type="text"
          placeholder="Pretraži događaje..."
          className="search-input"
          onChange={handleChange}
        />
        
        <div className="location">
        <img src={lokacija} style={{ width: '20px', height: '25px', marginRight: '20px'  }} />
           <span id="Kragujevac">Kragujevac</span> 
        <img id="strelica-searchbar" src={strelica} style={{ width: '20px', height: '15px', marginLeft: '10px'  }} />
        </div>
      </div>
    </div>
  );
}

export default SearchBar;
