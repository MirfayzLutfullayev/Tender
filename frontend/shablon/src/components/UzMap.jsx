import { C } from "../theme/colors";
import { MAP_R } from "../data/mapPaths";

export const UzMap = ({ hov, onHov }) => (
  <svg viewBox="0 0 1000 661" preserveAspectRatio="xMidYMid meet"
    style={{ width: "100%", height: "auto", display: "block" }}>
    {MAP_R.map(r => (
      <path key={r.id} d={r.d}
        fill={hov === r.name ? C.primary : "#BFDBFE"}
        stroke="white" strokeWidth="1.5"
        style={{ cursor: "pointer", transition: "fill .2s" }}
        onMouseEnter={() => onHov(r.name)}
        onMouseLeave={() => onHov(null)} />
    ))}
  </svg>
);
