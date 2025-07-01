import React, { useState } from 'react';
import './Interesovanja.css';

const interesovanja = {
  Muzika: ['Festival', 'Koncert', 'Priredba', 'Rejv'],
  Nauka: ['Tehnologija', 'AI', 'Matematika/Fizika', 'Medicina'],
  Umetnost: ['Ples', 'Drama', 'Scenski nastup', 'Izložbe'],
  Sport: ['Fudbal', 'Košarka', 'Plivanje', 'Trke'],
  'Avantura/Putovanje': ['Planinarenje', 'Letovanje', 'Tour', 'Krstarenje'],
};

const Interesovanja = () => {
  const [selektovani, setSelektovani] = useState([]);

  const toggleTag = (tag) => {
    setSelektovani((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSacuvaj = () => {
    console.log('Selektovana interesovanja:', selektovani);
    // poziv backendu ovde
  };

  return (
    <div className="interesovanja-container">
      <h2 className="naslov">Podelite vaša interesovanja sa nama</h2>
      <p className="opis">
        Izaberite vaša interesovanja ispod kako bi mogli da vam preporučimo buduće događaje
      </p>

      {Object.entries(interesovanja).map(([kategorija, tagovi]) => (
        <div className="kategorija-blok" key={kategorija}>
          <h3 className="kategorija">{kategorija}</h3>
          <div className="tagovi">
            {tagovi.map((tag) => (
              <button
                key={tag}
                className={`tag-dugme ${selektovani.includes(tag) ? 'aktivno' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="dugme-blok">
        <button className="sacuvaj-dugme" onClick={handleSacuvaj}>
          Sačuvaj
        </button>
      </div>
    </div>
  );
};

export default Interesovanja;
