import { BriefcaseBusiness, ClipboardCheck, Headset, UsersRound } from "lucide-react";
import "./NexusScene.css";

// Looking down on the network, each horizontal unit projects to half a vertical unit.
const services = [
  { Icon: BriefcaseBusiness, x: -300, y: -150, pulseDelay: "-1s", bounceDelay: "-0.5s" },
  { Icon: UsersRound, x: 300, y: -150, pulseDelay: "-6s", bounceDelay: "-6.5s" },
  { Icon: ClipboardCheck, x: -300, y: 150, pulseDelay: "-3.5s", bounceDelay: "-2.5s" },
  { Icon: Headset, x: 300, y: 150, pulseDelay: "-8.5s", bounceDelay: "-4.5s" },
];

function Materials() {
  return (
    <defs>
      <radialGradient id="nx-light">
        <stop stopColor="#5feaff" />
        <stop offset=".28" stopColor="#149fff" stopOpacity=".75" />
        <stop offset="1" stopColor="#1167ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="nx-spark">
        <stop stopColor="white" />
        <stop offset=".1" stopColor="#a9f4ff" />
        <stop offset=".32" stopColor="#16bfff" stopOpacity=".55" />
        <stop offset="1" stopColor="#007bff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="nx-glass" x1=".16" y1="0" x2=".84" y2="1">
        <stop stopColor="#c8ffff" />
        <stop offset=".1" stopColor="#5ce8ff" />
        <stop offset=".26" stopColor="#3493ff" />
        <stop offset=".58" stopColor="#1c5df6" />
        <stop offset=".84" stopColor="#102abd" />
        <stop offset="1" stopColor="#4caeff" />
      </linearGradient>
      <linearGradient id="nx-sheen" x2=".5" y2="1">
        <stop stopColor="white" stopOpacity=".4" />
        <stop offset=".46" stopColor="white" stopOpacity=".03" />
        <stop offset=".47" stopColor="white" stopOpacity="0" />
        <stop offset=".85" stopColor="white" stopOpacity="0" />
        <stop offset="1" stopColor="#82e4ff" stopOpacity=".4" />
      </linearGradient>
      <linearGradient id="nx-base" x2=".4" y2="1">
        <stop stopColor="#285eda" />
        <stop offset=".7" stopColor="#020e39" />
        <stop offset="1" stopColor="#0a46b3" />
      </linearGradient>
      <linearGradient id="nx-edge">
        <stop stopColor="#69dcff" />
        <stop offset=".018" stopColor="#2078ff" />
        <stop offset=".075" stopColor="#0631a2" />
        <stop offset=".34" stopColor="#0a5cfb" />
        <stop offset=".46" stopColor="#2d9fff" />
        <stop offset=".49" stopColor="#91faff" />
        <stop offset=".51" stopColor="#1b85ff" />
        <stop offset=".56" stopColor="#0d33bc" />
        <stop offset=".83" stopColor="#041565" />
        <stop offset=".96" stopColor="#073dd5" />
        <stop offset=".986" stopColor="#318dff" />
        <stop offset="1" stopColor="#65e5ff" />
      </linearGradient>
      <linearGradient id="nx-rim" x2="1" y2=".4">
        <stop stopColor="white" />
        <stop offset=".25" stopColor="#7ddfff" />
        <stop offset=".48" stopColor="#fff" />
        <stop offset=".8" stopColor="#498bff" />
        <stop offset="1" stopColor="#9aeaff" />
      </linearGradient>
      <linearGradient id="nx-window" x2=".6" y2="1">
        <stop stopColor="#64d6ff" stopOpacity=".42" />
        <stop offset=".5" stopColor="#3480f8" stopOpacity=".22" />
        <stop offset="1" stopColor="#1767ff" stopOpacity=".35" />
      </linearGradient>
      <pattern id="nx-grid" width="120" height="60" patternUnits="userSpaceOnUse">
        <path d="M0 0 120 60 M120 0 0 60" stroke="#81cfff" strokeOpacity=".11" fill="none" />
        <circle cx="60" cy="30" r="1.6" fill="#76ccff" opacity=".44" />
      </pattern>
      <radialGradient id="nx-fade">
        <stop offset=".28" stopColor="white" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="nx-horizon">
        <ellipse cy="-20" rx="880" ry="363" fill="url(#nx-fade)" />
      </mask>

      {/* An outline keeps the N aligned with the plate between whole pixels. */}
      <path id="nx-letter" d="M-43 53V-53H-22L22 18V-53H42V53H21L-23 -16V53Z" />
      <path id="nx-tile" d="M-30 -88 Q0 -103 30 -88 L165 -18 Q199 0 165 18 L30 88 Q0 103 -30 88 L-165 18 Q-199 0 -165 -18Z" />
      <path id="nx-lip" d="M-182 0 Q-182 9 -165 18 L-30 88 Q0 103 30 88 L165 18 Q182 9 182 0" />
      <g id="nx-layer">
        <use href="#nx-tile" y="27" fill="#09216e" stroke="#428fff" />
        <path d="M-182 0 V27 Q-182 36 -165 45 L-30 115 Q0 130 30 115 L165 45 Q182 36 182 27 V0Z" fill="url(#nx-edge)" />
        <use href="#nx-lip" y="23" fill="none" stroke="#89ecff" opacity=".55" />
        <use href="#nx-tile" stroke="url(#nx-rim)" strokeWidth="2" />
        <use href="#nx-tile" fill="url(#nx-sheen)" />
        <use href="#nx-lip" y="4" fill="none" stroke="#bdfaff" strokeWidth="2" opacity=".55" />
        <use href="#nx-tile" transform="scale(.94)" stroke="#bff9ff" opacity=".25" fill="none" />
      </g>
      <g id="nx-wiring" fill="none" stroke="#429dff">
        <path d="M-900 -450 0 0 -900 450 M-900 -390 -120 0 -900 390" />
        <path d="M-900 60 -570 -105 Q-540 -120 -510 -105 L-330 -15 Q-300 0 -330 15 L-510 105 Q-540 120 -570 105 L-900 -60" />
        <path d="M-1020 60 -540 -180 M-1020 -60 -540 180 M-840 -480 -390 -255 Q-360 -240 -330 -255 L0 -420 M-840 480 -390 255 Q-360 240 -330 255 L0 420" />
        <path d="M-300 -360 -90 -255 Q-60 -240 -90 -225 L-150 -195 Q-180 -180 -150 -165 L0 -90 M-300 360 -90 255 Q-60 240 -90 225 L-150 195 Q-180 180 -150 165 L0 90" />
      </g>
      <g id="nx-point">
        <circle r="14" fill="url(#nx-spark)" />
        <circle r="2" fill="#c2faff" />
      </g>
      <g id="nx-flare">
        <ellipse rx="62" ry="7" fill="url(#nx-spark)" />
        <circle r="30" fill="url(#nx-spark)" opacity=".85" />
        <circle r="2.3" fill="white" />
      </g>
    </defs>
  );
}

function Connection({ Icon, x, y, pulseDelay, bounceDelay }) {
  return (
    <g className="nexus-connection" style={{ "--x": x + "px", "--y": y + "px", "--pulse-delay": pulseDelay }}>
      <line x2={x} y2={y} stroke="#338bff" strokeWidth="9" opacity=".18" />
      <line x2={x} y2={y} stroke="#5acbff" strokeWidth="1.6" />
      <g className="nexus-pulse">
        <ellipse rx="90" ry="9" fill="url(#nx-spark)" transform={x * y > 0 ? "rotate(26.565)" : "rotate(-26.565)"} />
        <circle r="31" fill="url(#nx-spark)" />
        <circle r="3.5" fill="#fff" />
      </g>
      <g transform={`translate(${x} ${y})`} style={{ "--bounce-delay": bounceDelay }}>
        <ellipse rx="122" ry="61" fill="url(#nx-light)" opacity=".38" />
        <ellipse rx="76" ry="38" stroke="#559eff" fill="none" opacity=".42" />
        <ellipse rx="59" ry="29.5" stroke="#57cfff" fill="url(#nx-window)" />
        <ellipse className="nexus-service-light" cy="-25" rx="62" ry="66" fill="url(#nx-light)" opacity=".55" />
        <ellipse rx="34" ry="17" stroke="#88eaff" fill="url(#nx-light)" />
        <g className="nexus-service">
          <rect x="-43" y="-109" width="86" height="86" rx="24" fill="#07285f" fillOpacity=".85" />
          <rect x="-43" y="-109" width="86" height="86" rx="24" stroke="url(#nx-rim)" strokeWidth="1.5" fill="url(#nx-window)" />
          <rect x="-40" y="-106" width="80" height="80" rx="21" fill="url(#nx-sheen)" />
          <Icon x="-23" y="-89" size={46} strokeWidth={1.6} color="#effcff" />
        </g>
      </g>
    </g>
  );
}

export function NexusScene() {
  return (
    <svg viewBox="-500 -265 1000 530" focusable="false">
      <Materials />
      <g transform="translate(0 34)">
        <g mask="url(#nx-horizon)">
          <rect x="-880" y="-390" width="1760" height="740" fill="url(#nx-grid)" />
          <g opacity=".4" strokeWidth="1.3">
            <use href="#nx-wiring" />
            <use href="#nx-wiring" transform="scale(-1 1)" />
          </g>
          <use href="#nx-point" x="-390" y="-45" />
          <use href="#nx-point" x="450" y="75" />
          <use href="#nx-point" x="-150" y="-195" />
          <use href="#nx-point" x="210" y="195" />
          <use href="#nx-point" x="390" y="-165" />
          <use href="#nx-point" x="-450" y="165" />
        </g>
        <ellipse rx="380" ry="210" fill="url(#nx-light)" opacity=".68" />
        {services.map(service => <Connection key={`${service.x},${service.y}`} {...service} />)}
        <use href="#nx-tile" transform="translate(0 36) scale(1.22)" fill="none" stroke="#508eff" />
        <use href="#nx-tile" transform="translate(0 36) scale(1.12)" fill="url(#nx-light)" stroke="#74daff" />
        <g className="nexus-stack">
          <use href="#nx-layer" fill="url(#nx-base)" />
          <ellipse cy="6" rx="230" ry="118" fill="url(#nx-light)" opacity=".7" />
          <use href="#nx-layer" y="-51" fill="url(#nx-base)" />
          <ellipse cy="-51" rx="218" ry="106" fill="url(#nx-light)" opacity=".7" />
          <use href="#nx-flare" transform="translate(74 36) rotate(-27)" />
          <use href="#nx-layer" y="-105" fill="url(#nx-glass)" />
          <g transform="translate(0 -105) matrix(.91 .46 -.8 .56 0 0)">
            <use href="#nx-letter" y="6" fill="#1044cb" />
            <use href="#nx-letter" fill="white" />
          </g>
          <g transform="translate(-98 -52) rotate(27.4)">
            <use className="nexus-shimmer" href="#nx-flare" />
          </g>
          <use href="#nx-flare" transform="translate(125 -144) rotate(27)" />
        </g>
      </g>
    </svg>
  );
}
