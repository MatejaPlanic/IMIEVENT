import './Kategorije.css';
import { useNavigate } from 'react-router-dom';

const categoryMap = {
  'Muzika': ['Koncerti', 'Festivali', 'Klubovi', 'Klasika'],
  'Sport i rekreacija': ['Utakmice', 'Turniri', 'Trke', 'Planinarenje'],
  'Edukacija i karijera': ['Konferencije', 'Radionice', 'Seminari', 'Umrežavanje'],
  'Umetnost i kultura': ['Pozorište', 'Izložbe', 'Film', 'Balet'],
  'Zabava i noćni život': ['Žurke', 'Kvizovi', 'Karaoke', 'Standup'],
};

const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 1000'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop stop-color='#0d151b' offset='0'/><stop stop-color='#0b1217' offset='1'/>
      </linearGradient></defs>
      <rect width='1600' height='1000' fill='url(#g)'/>
    </svg>`
  );

function Categories() {
  const navigate = useNavigate();

  // Šire/tamnije, neutralne fotke
  const categories = [
    {
      key: 'music',
      label: 'Muzika',
      accent: 'rgba(1,165,215,0.50)',
      img: 'https://images.unsplash.com/photo-1507878866276-a947ef722fee?auto=format&fit=crop&w=2000&q=80',
    },
    {
      key: 'edu',
      label: 'Edukacija i karijera',
      accent: 'rgba(255,184,77,0.50)',
      img: 'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=2000&q=80',
    },
    {
      key: 'sport',
      label: 'Sport i rekreacija',
      accent: 'rgba(59,209,138,0.50)',
      img: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=2000&q=80',
    },
    {
      key: 'art',
      label: 'Umetnost i kultura',
      accent: 'rgba(155,89,182,0.50)',
      img: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2000&q=80',
    },
    {
      key: 'fun',
      label: 'Zabava i noćni život',
      accent: 'rgba(255,107,107,0.50)',
      img: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=2000&q=80',
    },
  ];

  const handleCategoryClick = (label) => {
    navigate('/dogadjaji', { state: { selectedCategories: categoryMap[label] } });
  };

  return (
    <section className="categories-section">
      <div className="categories-head">
        <h2>Istražite kategorije</h2>
        <p className="subtitle">Pronađite događaje po interesovanju</p>
      </div>

      <div className="categories-grid">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            className="category-card"
            onClick={() => handleCategoryClick(cat.label)}
            style={{ '--accent': cat.accent }}
            aria-label={cat.label}
          >
            <img
              src={cat.img}
              alt={cat.label}
              loading="lazy"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }}
            />
            <div className="card-content">
              <span className="category-name">{cat.label}</span>
              <div className="chips">
                {(categoryMap[cat.label] || []).slice(0, 3).map((sub) => (
                  <span className="chip" key={sub}>{sub}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default Categories;
