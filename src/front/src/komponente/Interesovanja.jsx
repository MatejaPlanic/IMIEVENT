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
}
