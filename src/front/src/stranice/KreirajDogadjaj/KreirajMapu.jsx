import MapaDogadjaja from "./MapaDogadjaja";
import { useDogadjaj } from "./DogadjajContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function KreirajMapuStranica() {
  const { updateMapa } = useDogadjaj();
  const navigate = useNavigate();
  const location = useLocation();
  const initialCenter = location.state || { lat: 44.0128, lng: 20.9110 };

  return (
    <MapaDogadjaja
      initialCenter={initialCenter}
      onSave={(mapa) => {
        updateMapa(mapa);
        navigate(-1); // vrati korisnika na prethodnu stranicu
      }}
    />
  );
}
