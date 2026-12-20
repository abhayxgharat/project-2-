import React, { useMemo } from 'react';
import { MushroomVarietyId } from '../types/mushroom';

interface Props {
  variety: MushroomVarietyId;
  day: number;
  compact?: boolean;
  className?: string;
}

/**
 * Consistent, realistic botanical illustration for EVERY single lifecycle day
 * (Days 1–35 for Button Mushroom, Days 1–28 for Oyster Mushroom).
 * Includes a fixed-scale human hand beside the cultivation bed/bag so farmers
 * can accurately judge real-world size day by day without internet.
 */
export const MushroomGrowthIllustration: React.FC<Props> = ({
  variety,
  day,
  compact = false,
  className = '',
}) => {
  const maxDay = variety === 'button' ? 35 : 28;
  const clampedDay = Math.min(Math.max(1, Math.round(day)), maxDay);

  const uniqueId = useMemo(
    () => `mga-${variety}-${clampedDay}-${compact ? 'c' : 'f'}`,
    [variety, clampedDay, compact]
  );

  // Consistent human hand SVG group (x: 16..118, y: 58..258)
  // Scale reference: 10 cm = 96 SVG units (so ~1 cm = 9.6 SVG units)
  const renderConsistentHand = () => (
    <g id="scale-human-hand">
      {/* Subtle 10 cm vertical scale guide next to fingers */}
      {!compact && (
        <g opacity="0.65">
          <line x1="118" y1="154" x2="118" y2="250" stroke="#52796F" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="113" y1="154" x2="123" y2="154" stroke="#52796F" strokeWidth="1.4" />
          <line x1="114" y1="202" x2="122" y2="202" stroke="#52796F" strokeWidth="1.2" />
          <line x1="113" y1="250" x2="123" y2="250" stroke="#52796F" strokeWidth="1.4" />
          <text x="125" y="157" fontSize="8.5" fontWeight="600" fill="#2D6A4F" fontFamily="system-ui, sans-serif">
            10 cm
          </text>
          <text x="125" y="205" fontSize="8" fill="#52796F" fontFamily="system-ui, sans-serif">
            5 cm
          </text>
        </g>
      )}

      {/* Soft ground shadow under hand */}
      <ellipse cx="64" cy="256" rx="34" ry="5" fill="#1B4332" opacity="0.1" />

      {/* Wrist / forearm cuff */}
      <path
        d="M44 254 L46 218 L82 218 L84 254 Z"
        fill={`url(#${uniqueId}-skin)`}
        stroke="#8C5A3C"
        strokeWidth="1.2"
      />
      {/* Rolled cotton sleeve hint at bottom */}
      <path
        d="M42 246 Q64 251 86 246 L87 258 L41 258 Z"
        fill="#E9EFE6"
        stroke="#748C78"
        strokeWidth="1.1"
      />

      {/* Palm + 4 upright fingers + thumb on right side pointing up for side-by-side comparison */}
      <path
        d="
          M46 220
          L43 180
          C42 168 44 156 44 146
          L44 114 C44 108 52 108 52 114 L52 150
          L53 96 C53 89 62 89 62 96 L62 146
          L63 90 C63 83 72 83 72 90 L72 146
          L73 102 C73 96 81 96 81 102 L81 155
          C85 152 93 140 97 137
          C101 134 106 138 103 144
          C98 154 91 168 87 182
          C85 196 83 210 82 220
          Z
        "
        fill={`url(#${uniqueId}-skin)`}
        stroke="#8C5A3C"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Subtle fingernails & finger creases for natural realism */}
      <g fill="none" stroke="#9C6644" strokeWidth="0.9" opacity="0.55">
        <path d="M46 132 Q48 133 50 132" />
        <path d="M55 120 Q57.5 121 60 120" />
        <path d="M65 116 Q67.5 117 70 116" />
        <path d="M75 126 Q77 127 79 126" />
        <path d="M54 176 Q64 173 74 178" />
        <path d="M56 196 Q68 190 79 180" />
      </g>
      <g fill="#F6DFD0" stroke="#B07D5B" strokeWidth="0.6" opacity="0.8">
        <rect x="45.5" y="110.5" width="5" height="6" rx="2.5" />
        <rect x="55" y="92" width="5.2" height="6.5" rx="2.6" />
        <rect x="65" y="86" width="5.2" height="6.5" rx="2.6" />
        <rect x="74.5" y="98" width="4.8" height="6" rx="2.4" />
      </g>
    </g>
  );

  // =========================================================================
  // BUTTON MUSHROOM (Agaricus bisporus) — 35 UNIQUE DAILY ILLUSTRATIONS
  // =========================================================================
  const renderButtonMushroom = () => {
    const isSpawnRun = clampedDay <= 12;
    const isCasingRun = clampedDay >= 13 && clampedDay <= 19;
    const isPinning = clampedDay >= 20 && clampedDay <= 24;
    const isGrowthOrHarvest = clampedDay >= 25;

    // Mycelium progress 0..1 across days 1..12
    const spawnProgress = Math.min(1, Math.max(0.04, (clampedDay - 1) / 11));
    // Casing colonization progress 0..1 across days 13..19
    const casingProgress = clampedDay >= 13 ? Math.min(1, (clampedDay - 13) / 6) : 0;

    // Spawn grain positions inside compost bed
    const grainCoords = [
      { x: 170, y: 210 },
      { x: 205, y: 228 },
      { x: 238, y: 206 },
      { x: 274, y: 232 },
      { x: 312, y: 212 },
      { x: 350, y: 226 },
      { x: 374, y: 208 },
      { x: 188, y: 242 },
      { x: 256, y: 245 },
      { x: 332, y: 243 },
    ];

    // Pinhead positions for days 20..24
    const pinPositions = [
      { x: 176, y: 178, r: 2.2 },
      { x: 196, y: 175, r: 2.6 },
      { x: 218, y: 180, r: 2.1 },
      { x: 236, y: 173, r: 3.0 },
      { x: 256, y: 177, r: 2.7 },
      { x: 276, y: 174, r: 3.1 },
      { x: 294, y: 179, r: 2.4 },
      { x: 316, y: 174, r: 2.8 },
      { x: 338, y: 177, r: 2.5 },
      { x: 360, y: 175, r: 2.3 },
      { x: 266, y: 181, r: 2.2 },
      { x: 206, y: 179, r: 2.4 },
    ];

    // Button mushroom cluster specs for days 25..35
    // Hand 1 cm ≈ 9.6 px. Day 25 caps ~1.8cm (17px wide), Day 31 caps ~5.0cm (48px wide)
    const buttonClusters = [
      { cx: 196, stemH: 10, capW: 16, capH: 11, tilt: -5 },
      { cx: 238, stemH: 13, capW: 21, capH: 14, tilt: 2 },
      { cx: 282, stemH: 15, capW: 24, capH: 16, tilt: -2 },
      { cx: 326, stemH: 12, capW: 19, capH: 13, tilt: 4 },
      { cx: 362, stemH: 9, capW: 14, capH: 10, tilt: 6 },
    ];

    const growthFactor =
      clampedDay >= 25
        ? Math.min(2.15, 0.9 + (clampedDay - 25) * 0.145)
        : 0;

    return (
      <g id="button-bed-scene">
        {/* Bed Shadow */}
        <ellipse cx="272" cy="264" rx="126" ry="7" fill="#1B4332" opacity="0.12" />

        {/* Wooden Cultivation Tray / Bed */}
        <rect
          x="150"
          y="194"
          width="244"
          height="66"
          rx="4"
          fill="#6B4F35"
          stroke="#4A3522"
          strokeWidth="1.5"
        />
        {/* Tray wooden plank lines */}
        <line x1="150" y1="226" x2="394" y2="226" stroke="#4A3522" strokeWidth="1" opacity="0.6" />
        <rect x="156" y="198" width="232" height="54" rx="2" fill="#3D2B1F" />

        {/* Compost Layer inside Tray */}
        <path
          d="M156 202 Q210 197 272 200 T388 202 L388 252 L156 252 Z"
          fill={`url(#${uniqueId}-compost)`}
        />

        {/* Straw flecks in compost */}
        <g stroke="#8C6D46" strokeWidth="1.1" opacity="0.55">
          <line x1="168" y1="215" x2="178" y2="218" />
          <line x1="222" y1="232" x2="233" y2="228" />
          <line x1="290" y1="220" x2="301" y2="223" />
          <line x1="342" y1="238" x2="354" y2="235" />
          <line x1="194" y1="240" x2="204" y2="243" />
          <line x1="268" y1="212" x2="278" y2="210" />
        </g>

        {/* Spawn grains + progressive white mycelium in compost (Days 1–35) */}
        {grainCoords.map((g, idx) => {
          const haloRadius = isSpawnRun
            ? clampedDay === 1
              ? 0
              : 3 + spawnProgress * 28 + (idx % 3) * 2
            : 34;
          const opacity = isSpawnRun
            ? clampedDay === 1
              ? 0
              : 0.28 + spawnProgress * 0.62
            : 0.85;
          return (
            <g key={idx}>
              {haloRadius > 0 && (
                <circle
                  cx={g.x}
                  cy={g.y}
                  r={haloRadius}
                  fill="#F7F8F3"
                  opacity={opacity * 0.55}
                />
              )}
              {/* Feathery hyphae rays */}
              {clampedDay >= 2 && (
                <g stroke="#FFFFFF" strokeWidth="0.9" opacity={opacity}>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const len = Math.min(26, 2 + (clampedDay - 1) * 2.1);
                    return (
                      <line
                        key={deg}
                        x1={g.x}
                        y1={g.y}
                        x2={g.x + Math.cos(rad) * len}
                        y2={g.y + Math.sin(rad) * (len * 0.7)}
                      />
                    );
                  })}
                </g>
              )}
              {/* Amber grain spawn kernel */}
              {clampedDay <= 7 && (
                <ellipse
                  cx={g.x}
                  cy={g.y}
                  rx="2.6"
                  ry="1.7"
                  fill="#D4A373"
                  stroke="#9C6644"
                  strokeWidth="0.5"
                />
              )}
            </g>
          );
        })}

        {/* Full creamy-white mycelial mat overlay on compost from Day 8 onward */}
        {clampedDay >= 8 && (
          <path
            d="M156 202 Q210 197 272 200 T388 202 L388 252 L156 252 Z"
            fill="#F4F5EE"
            opacity={isSpawnRun ? (clampedDay - 7) * 0.14 : 0.78}
          />
        )}

        {/* CASING SOIL LAYER (Day 13 onwards) */}
        {clampedDay >= 13 && (
          <g id="casing-layer">
            {/* Dark peat/loam casing soil mound */}
            <path
              d="M155 186 Q215 174 272 176 T389 185 L389 202 L155 202 Z"
              fill="#2B2118"
              stroke="#1B140E"
              strokeWidth="1.2"
            />
            {/* Soil texture granules */}
            <g fill="#423326" opacity="0.75">
              <circle cx="174" cy="189" r="1.4" />
              <circle cx="204" cy="193" r="1.7" />
              <circle cx="242" cy="187" r="1.5" />
              <circle cx="288" cy="191" r="1.8" />
              <circle cx="326" cy="188" r="1.4" />
              <circle cx="362" cy="192" r="1.6" />
            </g>

            {/* White mycelial strands creeping into casing (Days 14–19+) */}
            {clampedDay >= 14 && (
              <g stroke="#FAFBF7" strokeLinecap="round" fill="none">
                {Array.from({ length: Math.min(18, (clampedDay - 13) * 3) }).map((_, i) => {
                  const x = 166 + i * 12;
                  const reach = isCasingRun
                    ? 4 + casingProgress * 14
                    : 17;
                  return (
                    <path
                      key={i}
                      d={`M${x} 200 Q${x + (i % 2 === 0 ? 3 : -3)} ${200 - reach * 0.5} ${x + (i % 2 === 0 ? -2 : 2)} ${200 - reach}`}
                      strokeWidth={clampedDay >= 17 ? '1.3' : '0.9'}
                      opacity={clampedDay >= 17 ? 0.75 : 0.45}
                    />
                  );
                })}
              </g>
            )}

            {/* Surface webbing knots (Days 17–20) */}
            {clampedDay >= 17 && (
              <g fill="#FFFFFF" opacity={clampedDay >= 19 ? 0.75 : 0.45}>
                {pinPositions.slice(0, clampedDay >= 19 ? 12 : 6).map((p, idx) => (
                  <ellipse key={idx} cx={p.x} cy={p.y + 5} rx={3.5} ry={1.3} />
                ))}
              </g>
            )}
          </g>
        )}

        {/* PINHEAD INITIATION (Days 20–24) */}
        {isPinning && (
          <g id="button-pinheads">
            {pinPositions.slice(0, clampedDay === 20 ? 6 : 12).map((p, idx) => {
              const dayScale =
                clampedDay === 20
                  ? 0.55
                  : clampedDay === 21
                  ? 0.9
                  : clampedDay === 22
                  ? 1.35
                  : clampedDay === 23
                  ? 1.9
                  : 2.5;
              const r = p.r * dayScale;
              const stemLift = clampedDay >= 23 ? (clampedDay - 22) * 3.2 : 0;
              return (
                <g key={idx}>
                  {stemLift > 0 && (
                    <rect
                      x={p.x - r * 0.52}
                      y={p.y - stemLift}
                      width={r * 1.04}
                      height={stemLift + 3}
                      rx="2"
                      fill="#EAEAE2"
                      stroke="#B7B7A8"
                      strokeWidth="0.6"
                    />
                  )}
                  <ellipse
                    cx={p.x}
                    cy={p.y - stemLift}
                    rx={r}
                    ry={r * 0.85}
                    fill={`url(#${uniqueId}-cap)`}
                    stroke="#A3A396"
                    strokeWidth="0.7"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* BUTTON GROWTH & HARVEST MATURITY (Days 25–35) */}
        {isGrowthOrHarvest && (
          <g id="button-fruiting">
            {clampedDay === 35 ? (
              /* Day 35: Flush 1 harvested cleanly, patched casing spots & tiny Flush 2 nubs */
              <g>
                {[196, 238, 282, 326, 362].map((cx, i) => (
                  <g key={i}>
                    <ellipse cx={cx} cy="180" rx="14" ry="4" fill="#3A2C20" stroke="#1E160F" strokeWidth="0.8" />
                    <circle cx={cx + (i % 2 === 0 ? 12 : -10)} cy="176" r="2.2" fill="#F5F5EE" />
                  </g>
                ))}
              </g>
            ) : (
              buttonClusters.map((m, idx) => {
                const capW = m.capW * growthFactor;
                const capH = m.capH * growthFactor;
                const stemH = m.stemH * growthFactor;
                const stemW = capW * 0.48;
                const baseY = 180;
                const isOverMature = clampedDay >= 33;
                const capFlatten = isOverMature ? (clampedDay === 33 ? 0.82 : 0.68) : 1;
                const actualCapH = capH * capFlatten;
                const actualCapW = isOverMature ? capW * 1.12 : capW;
                const capTopY = baseY - stemH - actualCapH;

                return (
                  <g key={idx} transform={`rotate(${m.tilt}, ${m.cx}, ${baseY})`}>
                    {/* Stem */}
                    <path
                      d={`M${m.cx - stemW * 0.46} ${baseY} L${m.cx - stemW * 0.38} ${baseY - stemH} L${m.cx + stemW * 0.38} ${baseY - stemH} L${m.cx + stemW * 0.46} ${baseY} Z`}
                      fill="#ECECE4"
                      stroke="#9F9F91"
                      strokeWidth="0.9"
                    />
                    {/* Exposed pink-brown gills if veil opened (Day 33–34) */}
                    {isOverMature && (
                      <ellipse
                        cx={m.cx}
                        cy={baseY - stemH + 1}
                        rx={actualCapW * 0.46}
                        ry={actualCapH * 0.25}
                        fill="#7F4F48"
                        stroke="#5C3630"
                        strokeWidth="0.7"
                      />
                    )}
                    {/* Plump dome cap */}
                    <path
                      d={`
                        M${m.cx - actualCapW * 0.5} ${baseY - stemH + 2}
                        C${m.cx - actualCapW * 0.55} ${capTopY + actualCapH * 0.12},
                         ${m.cx + actualCapW * 0.55} ${capTopY + actualCapH * 0.12},
                         ${m.cx + actualCapW * 0.5} ${baseY - stemH + 2}
                        Q${m.cx} ${baseY - stemH + (isOverMature ? 0 : 6)} ${m.cx - actualCapW * 0.5} ${baseY - stemH + 2}
                        Z
                      `}
                      fill={`url(#${uniqueId}-cap)`}
                      stroke="#8D8D7E"
                      strokeWidth="1"
                    />
                    {/* Subtle natural soil speck on cap */}
                    <circle cx={m.cx - actualCapW * 0.14} cy={capTopY + actualCapH * 0.45} r="1.1" fill="#5A4634" opacity="0.5" />
                  </g>
                );
              })
            )}
          </g>
        )}
      </g>
    );
  };

  // =========================================================================
  // OYSTER MUSHROOM (Pleurotus ostreatus) — 28 UNIQUE DAILY ILLUSTRATIONS
  // =========================================================================
  const renderOysterMushroom = () => {
    const isColonization = clampedDay <= 12;
    const isSlitOrPinning = clampedDay >= 13 && clampedDay <= 15;
    const isFruiting = clampedDay >= 16 && clampedDay <= 24;
    const isPostFlush = clampedDay >= 25;

    const colProgress = Math.min(1, Math.max(0.05, (clampedDay - 1) / 11));
    // Fan scale from day 16 (tiny 1.5cm) to day 24 (full 10cm span!)
    const fanScale = isFruiting
      ? 0.28 + ((clampedDay - 16) / 8) * 0.92
      : 0;

    // Helper to draw a realistic layered Oyster shelf cluster at a bag slit
    const renderOysterCluster = (
      anchorX: number,
      anchorY: number,
      direction: -1 | 1,
      scale: number
    ) => {
      const caps = [
        { dx: direction * 28 * scale, dy: -16 * scale, w: 32 * scale, h: 17 * scale, rot: direction * -10 },
        { dx: direction * 44 * scale, dy: -4 * scale, w: 38 * scale, h: 19 * scale, rot: direction * 4 },
        { dx: direction * 24 * scale, dy: 8 * scale, w: 28 * scale, h: 15 * scale, rot: direction * 12 },
        { dx: direction * 14 * scale, dy: -24 * scale, w: 24 * scale, h: 13 * scale, rot: direction * -18 },
      ];
      return (
        <g>
          {caps.map((c, idx) => (
            <g key={idx}>
              {/* Lateral curved stem */}
              <path
                d={`M${anchorX} ${anchorY} Q${anchorX + c.dx * 0.45} ${anchorY + c.dy * 0.3 + 6 * scale} ${anchorX + c.dx * 0.85} ${anchorY + c.dy}`}
                fill="none"
                stroke="#E5E4DC"
                strokeWidth={Math.max(2.5, 7 * scale)}
                strokeLinecap="round"
              />
              {/* Fan-shaped oyster cap */}
              <g transform={`translate(${anchorX + c.dx}, ${anchorY + c.dy}) rotate(${c.rot})`}>
                <ellipse
                  cx="0"
                  cy="0"
                  rx={Math.max(4, c.w * 0.55)}
                  ry={Math.max(2.5, c.h * 0.48)}
                  fill={`url(#${uniqueId}-oyster-cap)`}
                  stroke="#8C897E"
                  strokeWidth="0.9"
                />
                {/* Fine decurrent gill lines underneath edge */}
                {scale > 0.45 && (
                  <path
                    d={`M${-c.w * 0.42} ${c.h * 0.25} Q0 ${c.h * 0.45} ${c.w * 0.42} ${c.h * 0.25}`}
                    fill="none"
                    stroke="#ACA89B"
                    strokeWidth="0.8"
                  />
                )}
              </g>
            </g>
          ))}
        </g>
      );
    };

    return (
      <g id="oyster-bag-scene">
        {/* Wooden farm shelf */}
        <rect x="148" y="250" width="248" height="14" rx="2" fill="#8B6847" stroke="#5A412A" strokeWidth="1.2" />
        <ellipse cx="272" cy="250" rx="58" ry="6" fill="#1B4332" opacity="0.16" />

        {/* Polythene Substrate Bag Cylinder (x: 218..326, y: 74..250) */}
        {/* Tied bag neck at top */}
        <path
          d="M258 58 L286 58 L278 76 L266 76 Z"
          fill="#EAECE7"
          stroke="#9DA69E"
          strokeWidth="1.1"
        />
        <rect x="263" y="72" width="18" height="4" rx="2" fill="#40916C" />

        {/* Bag body */}
        <rect
          x="218"
          y="76"
          width="108"
          height="174"
          rx="18"
          fill={isColonization ? '#D8A94B' : '#F4F5F0'}
          stroke="#929C94"
          strokeWidth="1.4"
        />

        {/* Colonization visual progression inside bag (Days 1–12) */}
        {isColonization && (
          <g>
            {/* Golden straw lines */}
            <g stroke="#B68029" strokeWidth="1.2" opacity="0.65">
              {[92, 108, 126, 144, 162, 180, 198, 216, 234].map((y, idx) => (
                <line
                  key={y}
                  x1={226 + (idx % 2) * 8}
                  y1={y}
                  x2={316 - (idx % 2) * 8}
                  y2={y + 4}
                />
              ))}
            </g>

            {/* 4 Horizontal spawn bands expanding day by day */}
            {[104, 142, 180, 218].map((bandY, idx) => {
              const bandHeight = 6 + colProgress * 36;
              return (
                <g key={idx}>
                  <rect
                    x="220"
                    y={Math.max(78, bandY - bandHeight / 2)}
                    width="104"
                    height={Math.min(44, bandHeight)}
                    rx="8"
                    fill="#F8F9F5"
                    opacity={Math.min(0.96, 0.25 + colProgress * 0.72)}
                  />
                  {/* Day 1–3 visible grain dots */}
                  {clampedDay <= 4 && (
                    <g fill="#C99449">
                      <circle cx="242" cy={bandY} r="2" />
                      <circle cx="272" cy={bandY + 2} r="2" />
                      <circle cx="300" cy={bandY - 1} r="2" />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* Solid snowy-white bag texture from Day 12 onward */}
        {!isColonization && (
          <g>
            <rect x="220" y="78" width="104" height="170" rx="16" fill="#F6F7F2" />
            {/* Subtle bag highlights */}
            <rect x="228" y="88" width="10" height="150" rx="5" fill="#FFFFFF" opacity="0.65" />
          </g>
        )}

        {/* Vertical / X-shaped Bag Slits (Day 13 onwards) */}
        {clampedDay >= 13 && (
          <g stroke="#5B4B3A" strokeWidth="1.8" strokeLinecap="round">
            {/* Left slit */}
            <path d="M222 136 L222 156" />
            <path d="M222 186 L222 206" />
            {/* Right slit */}
            <path d="M322 126 L322 146" />
            <path d="M322 178 L322 198" />
          </g>
        )}

        {/* Pinhead Clusters (Days 14–15, plus Day 28 Flush 2 pins!) */}
        {(isSlitOrPinning || clampedDay === 28) && clampedDay !== 13 && (
          <g id="oyster-pins">
            {[
              { x: 218, y: 146, dir: -1 },
              { x: 218, y: 196, dir: -1 },
              { x: 326, y: 136, dir: 1 },
              { x: 326, y: 188, dir: 1 },
            ].map((s, idx) => {
              const size = clampedDay === 15 ? 4.5 : 2.6;
              return (
                <g key={idx}>
                  {[-5, -2, 1, 4].map((dy, j) => (
                    <circle
                      key={j}
                      cx={s.x + s.dir * (size * (j % 2 === 0 ? 1.2 : 2.1))}
                      cy={s.y + dy}
                      r={size}
                      fill="#DCDAD0"
                      stroke="#7D7A70"
                      strokeWidth="0.7"
                    />
                  ))}
                </g>
              );
            })}
          </g>
        )}

        {/* Fruiting Oyster Clusters (Days 16–24) */}
        {isFruiting && (
          <g id="oyster-fruiting">
            {renderOysterCluster(220, 146, -1, fanScale)}
            {renderOysterCluster(220, 198, -1, fanScale * 0.9)}
            {renderOysterCluster(324, 136, 1, fanScale * 0.95)}
            {renderOysterCluster(324, 188, 1, fanScale * 0.85)}
          </g>
        )}

        {/* Post-harvest rest & re-hydration (Days 25–27) */}
        {isPostFlush && clampedDay < 28 && (
          <g opacity="0.75">
            <circle cx="220" cy="146" r="4" fill="#CFCBC0" />
            <circle cx="324" cy="136" r="4" fill="#CFCBC0" />
            {clampedDay === 27 && (
              /* Fine hydration mist droplets */
              <g fill="#4895EF" opacity="0.55">
                <circle cx="195" cy="130" r="1.4" />
                <circle cx="204" cy="162" r="1.6" />
                <circle cx="344" cy="145" r="1.4" />
                <circle cx="352" cy="175" r="1.5" />
              </g>
            )}
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-[#F4F6F0] border border-[#DCE4D7] ${className}`}
    >
      <svg
        viewBox="0 0 420 280"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`${variety === 'button' ? 'Button' : 'Oyster'} mushroom growth on Day ${clampedDay}`}
      >
        <defs>
          <linearGradient id={`${uniqueId}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAFBF7" />
            <stop offset="100%" stopColor="#EEF2E8" />
          </linearGradient>
          <linearGradient id={`${uniqueId}-skin`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6B89C" />
            <stop offset="65%" stopColor="#D49B7A" />
            <stop offset="100%" stopColor="#BD7E5B" />
          </linearGradient>
          <linearGradient id={`${uniqueId}-compost`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A3623" />
            <stop offset="100%" stopColor="#2F2114" />
          </linearGradient>
          <radialGradient id={`${uniqueId}-cap`} cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F1F0E8" />
            <stop offset="100%" stopColor="#D5D4C8" />
          </radialGradient>
          <linearGradient id={`${uniqueId}-oyster-cap`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFECE4" />
            <stop offset="60%" stopColor="#D7D2C5" />
            <stop offset="100%" stopColor="#B8B2A2" />
          </linearGradient>
        </defs>

        {/* Clean background canvas */}
        <rect x="0" y="0" width="420" height="280" fill={`url(#${uniqueId}-bg)`} />

        {/* Subtle botanical baseline */}
        <line x1="16" y1="264" x2="404" y2="264" stroke="#D7E0D1" strokeWidth="1" />

        {/* Consistent Human Hand on Left */}
        {renderConsistentHand()}

        {/* Variety-specific daily growth scene on Right */}
        {variety === 'button' ? renderButtonMushroom() : renderOysterMushroom()}

        {/* Subtle Day Corner Stamp */}
        <g transform="translate(342, 16)">
          <rect x="0" y="0" width="62" height="24" rx="6" fill="#1B4332" opacity="0.92" />
          <text
            x="31"
            y="16"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#FFFFFF"
            fontFamily="system-ui, sans-serif"
          >
            Day {clampedDay}
          </text>
        </g>
      </svg>
    </div>
  );
};
