import type { GameKind } from "@/utils/types";

/**
 * Hand-built game-world artwork. Each kind gets its own scene, palette and
 * ambient motion so every adventure has a distinct visual atmosphere.
 * All fills use the fixed illustration palette in globals.css so artwork
 * stays vivid in both light and dark themes.
 */
export function WorldArt({
  kind,
  className,
}: {
  kind: GameKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMid slice"
      className={className ?? "h-full w-full"}
      aria-hidden="true"
      focusable="false"
    >
      {kind === "treasure" && <TreasureWorld />}
      {kind === "robot" && <RobotWorld />}
      {kind === "wizard" && <WizardWorld />}
      {kind === "warrior" && <WarriorWorld />}
      {kind === "platformer" && <PlatformerWorld />}
    </svg>
  );
}

function TreasureWorld() {
  return (
    <>
      <rect width="640" height="360" fill="var(--art-forest-dark)" />
      <ellipse cx="320" cy="330" rx="380" ry="150" fill="var(--art-forest)" />
      <ellipse cx="540" cy="80" rx="160" ry="90" fill="var(--art-forest)" opacity="0.55" />
      <g className="world-pulse">
        <circle cx="96" cy="70" r="3" fill="var(--art-gold)" />
        <circle cx="176" cy="112" r="2.5" fill="var(--art-gold)" />
        <circle cx="514" cy="140" r="3" fill="var(--art-gold)" />
        <circle cx="584" cy="98" r="2" fill="var(--art-lime)" />
      </g>

      {/* Jungle trees */}
      <g>
        <rect x="36" y="120" width="24" height="190" fill="var(--art-forest)" />
        <rect x="44" y="130" width="8" height="160" fill="var(--art-moss)" opacity="0.5" />
        <path d="M48 120 C 8 114 0 74 26 58 C 36 30 86 28 98 58 C 122 72 112 112 78 118 Z" fill="var(--art-moss)" />
        <rect x="570" y="96" width="26" height="214" fill="var(--art-forest)" />
        <path d="M584 100 C 540 92 532 50 562 36 C 578 10 626 14 634 48 C 652 68 638 98 612 100 Z" fill="var(--art-moss)" />
        <rect x="470" y="176" width="16" height="134" fill="var(--art-forest)" />
        <path d="M478 178 C 450 166 452 132 476 122 C 496 100 528 112 528 140 C 540 160 524 176 500 178 Z" fill="var(--art-moss)" opacity="0.9" />
      </g>

      {/* Stone ruin */}
      <g fill="var(--art-steel-light)">
        <rect x="222" y="92" width="36" height="148" rx="4" />
        <rect x="382" y="92" width="36" height="148" rx="4" />
        <rect x="206" y="74" width="228" height="26" rx="6" />
        <rect x="248" y="106" width="20" height="12" rx="2" fill="var(--art-night)" />
        <rect x="372" y="106" width="20" height="12" rx="2" fill="var(--art-night)" />
      </g>

      {/* Trail + treasure chest */}
      <g fill="var(--art-gold)" opacity="0.22">
        <circle cx="150" cy="316" r="5" />
        <circle cx="190" cy="300" r="5" />
        <circle cx="232" cy="304" r="5" />
        <circle cx="272" cy="322" r="5" />
      </g>
      <g transform="translate(292 246)">
        <rect x="0" y="30" width="92" height="48" rx="6" fill="var(--art-amber)" />
        <rect x="0" y="22" width="92" height="22" rx="10" fill="var(--art-gold)" />
        <rect x="38" y="38" width="16" height="20" rx="3" fill="var(--art-forest-dark)" />
        <circle cx="46" cy="48" r="3" fill="var(--art-gold)" />
        <rect x="92" y="0" width="8" height="82" fill="var(--art-forest)" opacity="0" />
      </g>

      {/* Coins + key */}
      <g className="world-float">
        <circle cx="240" cy="214" r="13" fill="var(--art-gold)" stroke="var(--art-amber)" strokeWidth="3" />
        <rect x="237" y="208" width="6" height="12" rx="2" fill="var(--art-amber)" />
      </g>
      <g className="world-float-slow">
        <circle cx="436" cy="200" r="11" fill="var(--art-gold)" stroke="var(--art-amber)" strokeWidth="3" />
        <circle cx="482" cy="228" r="9" fill="var(--art-gold)" stroke="var(--art-amber)" strokeWidth="3" />
      </g>
      <g transform="translate(168 250)" className="world-float-slow">
        <circle cx="10" cy="10" r="9" fill="none" stroke="var(--art-gold)" strokeWidth="4" />
        <rect x="19" y="11" width="26" height="5" fill="var(--art-gold)" />
        <rect x="35" y="16" width="5" height="8" fill="var(--art-gold)" />
        <rect x="27" y="16" width="5" height="6" fill="var(--art-gold)" />
      </g>
    </>
  );
}

function RobotWorld() {
  return (
    <>
      <rect width="640" height="360" fill="var(--art-night)" />
      <g opacity="0.35" stroke="var(--art-cyan)" strokeWidth="1">
        <path d="M0 300 H640 M0 268 H640 M0 240 H640" />
        <path d="M80 240 L28 360 M240 240 L206 360 M400 240 L436 360 M560 240 L628 360" />
      </g>
      {/* Factory silhouettes */}
      <g fill="var(--art-steel)">
        <rect x="0" y="86" width="146" height="160" />
        <rect x="452" y="52" width="188" height="194" />
        <rect x="500" y="16" width="30" height="52" />
        <rect x="548" y="28" width="44" height="40" />
      </g>
      <g fill="var(--art-steel-light)" opacity="0.7">
        <rect x="28" y="118" width="86" height="10" rx="4" />
        <rect x="480" y="90" width="112" height="10" rx="4" />
        <rect x="488" y="140" width="70" height="8" rx="4" />
      </g>
      <g fill="var(--art-cyan)" opacity="0.9" className="world-pulse">
        <rect x="44" y="156" width="16" height="8" rx="2" />
        <rect x="74" y="156" width="16" height="8" rx="2" />
        <rect x="538" y="116" width="26" height="8" rx="2" />
      </g>

      {/* Laser beams */}
      <g className="world-pulse">
        <rect x="170" y="96" width="6" height="144" fill="var(--art-red)" />
        <rect x="366" y="146" width="6" height="94" fill="var(--art-rose)" />
        <rect x="170" y="96" width="202" height="6" fill="var(--art-red)" opacity="0.7" />
      </g>

      {/* RX-7 robot */}
      <g transform="translate(228 206)">
        <ellipse cx="82" cy="104" rx="78" ry="12" fill="var(--art-night)" opacity="0.6" />
        <rect x="30" y="0" width="18" height="26" fill="var(--art-cyan)" />
        <circle cx="39" cy="-4" r="9" fill="var(--art-rose)" className="world-pulse" />
        <rect x="24" y="24" width="120" height="62" rx="14" fill="var(--art-steel-light)" />
        <rect x="40" y="38" width="88" height="34" rx="8" fill="var(--art-cyan)" />
        <circle cx="60" cy="55" r="9" fill="var(--art-night)" />
        <circle cx="106" cy="55" r="9" fill="var(--art-night)" />
        <circle cx="62" cy="52" r="2.5" fill="var(--art-sky)" />
        <circle cx="108" cy="52" r="2.5" fill="var(--art-sky)" />
        <rect x="60" y="86" width="48" height="12" rx="3" fill="var(--art-amber)" />
        <rect x="36" y="96" width="26" height="22" rx="6" fill="var(--art-steel)" />
        <rect x="106" y="96" width="26" height="22" rx="6" fill="var(--art-steel)" />
        <rect x="92" y="74" width="24" height="8" rx="2" fill="var(--art-night)" />
      </g>

      {/* Energy cores */}
      <g className="world-float">
        <path d="M144 200 l14 16 -14 16 -14 -16 Z" fill="var(--art-cyan)" />
        <path d="M148 204 l6 12 -6 12 -6 -12 Z" fill="var(--art-sky)" opacity="0.7" />
      </g>
      <g className="world-float-slow">
        <path d="M474 226 l11 13 -11 13 -11 -13 Z" fill="var(--art-gold)" />
        <path d="M432 180 l8 10 -8 10 -8 -10 Z" fill="var(--art-cyan)" opacity="0.8" />
      </g>
    </>
  );
}

function WizardWorld() {
  return (
    <>
      <rect width="640" height="360" fill="var(--art-dusk)" />
      <g fill="var(--art-sky)">
        <circle cx="76" cy="56" r="2.5" className="world-pulse" />
        <circle cx="140" cy="104" r="1.8" />
        <circle cx="232" cy="48" r="2.2" className="world-pulse" />
        <circle cx="440" cy="64" r="2" />
        <circle cx="560" cy="44" r="2.6" className="world-pulse" />
        <circle cx="596" cy="122" r="1.8" />
      </g>
      <circle cx="512" cy="82" r="36" fill="var(--art-gold)" />
      <circle cx="528" cy="70" r="32" fill="var(--art-dusk)" />

      {/* Enchanted castle */}
      <g>
        <rect x="196" y="150" width="260" height="196" fill="var(--art-castle)" />
        <rect x="152" y="190" width="70" height="156" fill="var(--art-castle)" />
        <rect x="430" y="170" width="70" height="176" fill="var(--art-castle)" />
        <path d="M152 190 L187 130 L222 190 Z" fill="var(--art-violet)" />
        <path d="M430 170 L465 108 L500 170 Z" fill="var(--art-violet)" />
        <path d="M246 150 L286 72 L326 150 Z" fill="var(--art-violet)" />
        <path d="M346 150 L386 92 L426 150 Z" fill="var(--art-violet)" />
        <g fill="var(--art-gold)">
          <rect x="266" y="176" width="16" height="24" rx="8" />
          <rect x="362" y="182" width="16" height="24" rx="8" />
          <rect x="174" y="218" width="14" height="22" rx="7" />
          <rect x="460" y="208" width="14" height="22" rx="7" />
          <rect x="312" y="232" width="26" height="40" rx="12" fill="var(--art-gold)" className="world-pulse" />
        </g>
        <path d="M296 346 V282 C296 258 354 258 354 282 V346 Z" fill="var(--art-night)" />
        <path d="M312 346 V286 C312 272 338 272 338 286 V346 Z" fill="var(--art-gold)" opacity="0.55" className="world-pulse" />
      </g>

      {/* Magic path + runes */}
      <path
        d="M20 356 C 120 330 90 280 176 306 C 250 328 268 360 320 356 C 380 352 396 316 470 330 C 540 344 566 356 640 340"
        fill="none"
        stroke="var(--art-violet)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="1 16"
        opacity="0.65"
      />
      <g className="world-float">
        <circle cx="100" cy="190" r="20" fill="none" stroke="var(--art-violet)" strokeWidth="4" strokeDasharray="6 8" />
        <path d="M100 172 l6 12 -6 12 -6 -12 Z" fill="var(--art-cyan)" />
      </g>
      <g className="world-float-slow">
        <path d="M546 236 l9 16 18 3 -13 13 3 18 -17 -9 -17 9 3 -18 -13 -13 18 -3 z" fill="var(--art-gold)" />
      </g>
      <g className="world-pulse" fill="var(--art-cyan)">
        <circle cx="86" cy="292" r="4" />
        <circle cx="574" cy="278" r="4" />
        <circle cx="404" cy="304" r="3" />
      </g>
    </>
  );
}

function WarriorWorld() {
  return (
    <>
      <rect width="640" height="360" fill="var(--art-night)" />
      {/* Battlefield skyline */}
      <g fill="var(--art-steel)">
        <rect x="0" y="140" width="112" height="150" />
        <rect x="532" y="116" width="108" height="174" />
        <rect x="72" y="96" width="24" height="46" />
        <rect x="582" y="72" width="20" height="46" />
        <rect x="150" y="200" width="70" height="90" />
        <rect x="430" y="188" width="80" height="102" />
      </g>
      <g fill="var(--art-cyan)" opacity="0.75" className="world-pulse">
        <rect x="24" y="168" width="18" height="6" />
        <rect x="56" y="168" width="18" height="6" />
        <rect x="560" y="148" width="22" height="6" />
        <rect x="604" y="184" width="16" height="6" />
      </g>
      <g stroke="var(--art-steel-light)" strokeWidth="2" opacity="0.4">
        <path d="M0 300 H640 M0 270 H640" />
      </g>

      {/* Laser fire */}
      <g className="world-pulse">
        <rect x="130" y="198" width="112" height="5" fill="var(--art-red)" />
        <rect x="424" y="164" width="120" height="5" fill="var(--art-rose)" />
      </g>

      {/* Nova battle mech */}
      <g transform="translate(246 150)">
        <rect x="8" y="24" width="28" height="72" rx="6" fill="var(--art-steel-light)" />
        <rect x="124" y="24" width="28" height="72" rx="6" fill="var(--art-steel-light)" />
        <rect x="4" y="70" width="26" height="20" rx="4" fill="var(--art-red)" className="world-pulse" />
        <rect x="130" y="70" width="26" height="20" rx="4" fill="var(--art-red)" className="world-pulse" />
        <rect x="26" y="0" width="108" height="92" rx="18" fill="var(--art-steel-light)" />
        <rect x="46" y="18" width="68" height="30" rx="8" fill="var(--art-cyan)" />
        <rect x="86" y="26" width="18" height="14" rx="3" fill="var(--art-night)" />
        <rect x="62" y="26" width="18" height="14" rx="3" fill="var(--art-night)" />
        <rect x="56" y="62" width="48" height="14" rx="4" fill="var(--art-amber)" />
        <rect x="34" y="92" width="24" height="26" rx="6" fill="var(--art-night)" />
        <rect x="102" y="92" width="24" height="26" rx="6" fill="var(--art-night)" />
      </g>

      {/* Enemy drones */}
      <g className="world-float" fill="var(--art-rose)">
        <path d="M452 112 l18 10 -18 10 -6 -10 Z" />
        <rect x="446" y="116" width="28" height="5" fill="var(--art-steel-light)" />
      </g>
      <g className="world-float-slow" fill="var(--art-rose)">
        <path d="M126 122 l14 8 -14 8 -5 -8 Z" />
        <circle cx="128" cy="120" r="3" fill="var(--art-gold)" />
      </g>
    </>
  );
}

function PlatformerWorld() {
  return (
    <>
      <rect width="640" height="360" fill="var(--art-night)" />
      <g fill="var(--art-sky)" opacity="0.8">
        <circle cx="70" cy="46" r="2.5" className="world-pulse" />
        <circle cx="180" cy="80" r="2" />
        <circle cx="320" cy="38" r="3" className="world-pulse" />
        <circle cx="470" cy="64" r="2" />
        <circle cx="590" cy="42" r="2.4" className="world-pulse" />
      </g>

      {/* Pixel clouds */}
      <g fill="var(--art-steel-light)" opacity="0.55" className="world-drift">
        <rect x="64" y="92" width="76" height="14" />
        <rect x="78" y="78" width="46" height="16" />
        <rect x="430" y="118" width="66" height="12" />
        <rect x="446" y="106" width="34" height="14" />
      </g>

      {/* Floating islands */}
      <g>
        <rect x="56" y="230" width="180" height="14" fill="var(--art-lime)" />
        <rect x="56" y="244" width="180" height="16" fill="var(--art-moss)" />
        <rect x="84" y="260" width="124" height="12" fill="var(--art-forest)" />
        <rect x="114" y="272" width="64" height="10" fill="var(--art-forest)" opacity="0.7" />

        <rect x="300" y="182" width="150" height="12" fill="var(--art-lime)" />
        <rect x="300" y="194" width="150" height="14" fill="var(--art-moss)" />
        <rect x="324" y="208" width="102" height="10" fill="var(--art-forest)" />

        <rect x="486" y="254" width="130" height="12" fill="var(--art-lime)" />
        <rect x="486" y="266" width="130" height="14" fill="var(--art-moss)" />
        <rect x="510" y="280" width="82" height="10" fill="var(--art-forest)" />
      </g>

      {/* Castle gate on the far island */}
      <g fill="var(--art-castle)">
        <rect x="536" y="212" width="22" height="42" />
        <rect x="606" y="212" width="22" height="42" />
        <rect x="530" y="206" width="104" height="10" />
        <path d="M558 254 V232 C558 220 592 220 592 232 V254 Z" fill="var(--art-night)" />
        <rect x="586" y="168" width="4" height="38" fill="var(--art-steel-light)" />
        <rect x="590" y="170" width="26" height="14" fill="var(--art-ember)" className="world-pulse" />
      </g>

      {/* Hero */}
      <g transform="translate(120 206)" className="world-float">
        <rect x="0" y="12" width="14" height="20" fill="var(--art-violet)" />
        <rect x="2" y="0" width="10" height="12" fill="var(--art-gold)" />
        <rect x="-4" y="18" width="6" height="12" fill="var(--art-steel-light)" />
        <rect x="12" y="16" width="6" height="12" fill="var(--art-steel-light)" />
      </g>
      {/* Slimes + coins */}
      <g className="world-float-slow" fill="var(--art-lime)">
        <rect x="352" y="164" width="26" height="18" rx="9" />
        <rect x="358" y="160" width="14" height="8" rx="4" />
        <rect x="358" y="168" width="4" height="4" fill="var(--art-night)" />
        <rect x="370" y="168" width="4" height="4" fill="var(--art-night)" />
      </g>
      <g className="world-float">
        <circle cx="252" cy="150" r="11" fill="var(--art-gold)" stroke="var(--art-amber)" strokeWidth="3" />
        <circle cx="286" cy="132" r="11" fill="var(--art-gold)" stroke="var(--art-amber)" strokeWidth="3" />
        <circle cx="514" cy="196" r="10" fill="var(--art-gold)" stroke="var(--art-amber)" strokeWidth="3" />
      </g>
      <g className="world-drift-slow" fill="var(--art-sky)" opacity="0.6">
        <rect x="228" y="236" width="34" height="6" />
        <rect x="266" y="250" width="22" height="6" />
      </g>
    </>
  );
}
