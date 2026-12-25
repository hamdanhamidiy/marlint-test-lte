import React from 'react';
import {
  C,
  Containers,
  DeckCrane,
  DraftMarks,
  Funnel,
  HullName,
  Lifeboat,
  LoadLine,
  Mast,
  Portholes,
  Rail,
  ShipProps,
  Windows,
} from './parts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 1. Kapal pesiar */
function CruiseShip({ night }: ShipProps) {
  const decks = [
    { x0: 44, x1: 842, y: 214 },
    { x0: 50, x1: 826, y: 197 },
    { x0: 60, x1: 812, y: 180 },
    { x0: 74, x1: 796, y: 163 },
    { x0: 92, x1: 778, y: 146 },
    { x0: 112, x1: 756, y: 129 },
    { x0: 150, x1: 700, y: 112 },
  ];
  return (
    <>
      {/* Lambung */}
      <path d="M22 232H852Q884 228 922 208L874 300L868 326H66Q46 326 40 304Z" fill={C.white} />
      <path d="M40 304Q46 326 66 326H868L874 300H39Z" fill={C.red} />
      <path d="M24 244H902L897 254H28Z" fill={C.blue} />
      <path d="M22 232H852Q884 228 922 208L918 216Q884 236 852 238H23Z" fill={C.shade} />
      <Portholes x={70} y={272} n={49} gap={13} r={2.5} night={night} />
      <HullName x={858} y={284} size={12} fill={C.hull} anchor="end">
        LTE CRUISE
      </HullName>

      {/* Dek bertingkat: pelat putih dan balkon yang teduh */}
      {decks.map((d, i) => (
        <g key={d.y}>
          <rect x={d.x0} y={d.y} width={d.x1 - d.x0} height="18" fill={night ? '#5B5F72' : '#7C9AB8'} />
          {range(Math.floor((d.x1 - d.x0 - 16) / 13)).map((c) => (
            <rect
              key={c}
              x={d.x0 + 10 + c * 13}
              y={d.y + 5}
              width="9.5"
              height="8.6"
              fill={night ? ((c * 5 + i * 3) % 4 === 0 ? C.hull : C.glow) : (c + i) % 5 === 0 ? '#27466F' : '#3E5F88'}
            />
          ))}
          <path d={`M${d.x0 - 5} ${d.y}H${d.x1 + 6}l-6 5H${d.x0 - 2}Z`} fill={C.white} />
          <path d={`M${d.x0 + 3} ${d.y + 14.4}H${d.x1 - 4}`} stroke={C.white} strokeWidth="2.6" />
        </g>
      ))}

      {/* Sekoci di dek promenade */}
      <rect x="150" y="214" width="520" height="18" fill={C.hull} />
      {range(12).map((i) => (
        <Lifeboat key={i} x={160 + i * 42} y={220} w={34} />
      ))}

      {/* Anjungan dengan sayap */}
      <path d="M700 112H764L780 129H700Z" fill={C.white} />
      <path d="M708 117H764L772 126H708Z" fill={night ? C.glow : C.hull} />
      <rect x="690" y="106" width="78" height="6" fill={C.white} />
      <Mast x={668} y={106} h={42} night={night} />

      {/* Dek atas: kubah kaca, seluncuran, lapangan */}
      <path d="M470 112a52 40 0 0 1 104 0Z" fill={C.sky} opacity="0.9" />
      <path d="M496 112a26 40 0 0 1 52 0M522 72v40M474 98h96M484 84h76" stroke={C.white} strokeWidth="1.6" fill="none" />
      <path d="M382 112V62M402 112V62M382 66l20 14M402 66l-20 14M382 88l20 14M402 88l-20 14" stroke={C.steel} strokeWidth="2.4" />
      <path
        d="M392 60h34q14 0 14 9t-14 9h-18q-12 0-12 8t12 8h40q12 0 12 9v9"
        fill="none"
        stroke={C.red}
        strokeWidth="6.5"
        strokeLinejoin="round"
      />
      <Rail x1={154} x2={350} y={112} />
      <Rail x1={580} x2={654} y={112} />

      <Funnel x={222} y={112} w={76} h={62} lean={22} />
    </>
  );
}

/** 2. Kapal kargo umum, lambungnya dibuka di kamar mesin */
function GeneralCargo({ night }: ShipProps) {
  return (
    <>
      <path d="M20 226H196V244H690Q716 242 748 220L716 300L706 326H58Q40 326 36 306Z" fill={C.hull} />
      <path d="M36 306Q40 326 58 326H706L716 300H34Z" fill={C.red} />
      <path d="M21 234H196V251H708L713 244H200V227H20Z" fill={C.yellow} />
      <DraftMarks x={704} y={296} />
      <LoadLine x={420} y={284} />
      <HullName x={690} y={270} size={12} anchor="end">
        MV SARI LAUT
      </HullName>

      {/* Kamar mesin terlihat dari samping */}
      <rect x="64" y="252" width="216" height="62" fill={C.mist} />
      <rect x="64" y="252" width="216" height="62" fill="none" stroke={C.white} strokeWidth="3" />
      <rect x="120" y="292" width="140" height="16" fill={C.steel} />
      {range(6).map((i) => (
        <g key={i}>
          <rect x={126 + i * 22} y="266" width="16" height="27" fill={C.yellow} />
          <rect x={129 + i * 22} y="259" width="10" height="8" fill={C.hull} />
          <path d={`M${134 + i * 22} 293v8`} stroke={C.hull} strokeWidth="3" />
        </g>
      ))}
      <path d="M126 262H262" stroke={C.red} strokeWidth="4" />
      <path d="M22 301H120" stroke={C.steel} strokeWidth="6" />
      <circle cx="104" cy="301" r="9" fill={C.hull} />
      <path d="M18 284q-9 8 0 17q-9 9 0 17q8-9 1-17q7-9-1-17Z" fill={C.yellow} />

      {/* Rumah geladak */}
      <rect x="58" y="140" width="112" height="86" fill={C.white} />
      <rect x="50" y="128" width="128" height="14" fill={C.white} />
      <rect x="56" y="131" width="116" height="8" fill={night ? C.glow : C.hull} />
      <Windows x={68} y={152} cols={9} rows={4} w={6} h={7} gx={5} gy={10} night={night} />
      <path d="M58 160H170M58 177H170M58 194H170" stroke={C.shade} strokeWidth="1.6" />
      <Mast x={134} y={128} h={36} night={night} />
      <Funnel x={66} y={128} w={42} h={42} fill={C.yellow} band={C.hull} mark={C.white} lean={6} />
      <Rail x1={24} x2={58} y={226} />

      {/* Palka dan derek */}
      {range(4).map((i) => (
        <g key={i}>
          <rect x={214 + i * 116} y="232" width="96" height="12" fill={C.steel} />
          <path d={`M${238 + i * 116} 232v12M${262 + i * 116} 232v12M${286 + i * 116} 232v12`} stroke={C.hull} strokeWidth="1.2" />
        </g>
      ))}
      <DeckCrane x={322} y={244} h={84} reach={92} color={C.yellow} />
      <DeckCrane x={438} y={244} h={84} reach={92} color={C.yellow} />
      <DeckCrane x={554} y={244} h={84} reach={92} color={C.yellow} />
    </>
  );
}

/** 3. Kapal latih anjungan, lengkap dengan sektor lampu navigasi */
function BridgeVessel({ night }: ShipProps) {
  return (
    <>
      {/* Sektor lampu COLREG: hijau di sisi kanan kapal, putih di tiang dan buritan */}
      <g className="nav-lights">
        <path d="M452 150L700 66V226Z" fill="#1E9E63" opacity="0.32" />
        <path d="M330 74L640 6V88Z" fill={C.white} opacity="0.5" />
        <path d="M70 214L-70 176V246Z" fill={C.white} opacity="0.5" />
      </g>

      <path d="M34 226H470Q556 224 642 186L590 300L580 326H76Q54 326 48 306Z" fill={C.blue} />
      <path d="M48 306Q54 326 76 326H580L590 300H45Z" fill={C.red} />
      <path d="M36 236H520Q580 230 632 208L642 186Q556 224 470 226H34Z" fill={C.white} />
      <Portholes x={96} y={268} n={26} gap={17} r={3} fill={C.white} night={night} />
      <DraftMarks x={580} y={294} />

      <rect x="92" y="196" width="386" height="30" fill={C.white} />
      <Windows x={104} y={205} cols={32} w={7} h={8} gx={4.6} night={night} />
      <rect x="170" y="164" width="290" height="32" fill={C.white} />
      <Windows x={182} y={174} cols={22} w={7} h={9} gx={5.6} night={night} />
      <path d="M92 196H478M170 164H460" stroke={C.shade} strokeWidth="3" />

      {/* Anjungan besar dengan jendela miring */}
      <path d="M286 122H470L484 164H286Z" fill={C.white} />
      <path d="M296 130H466L474 152H296Z" fill={night ? C.glow : C.hull} />
      <path d="M322 130v22M350 130v22M378 130v22M406 130v22M434 130v22" stroke={C.white} strokeWidth="3" />
      <rect x="274" y="114" width="204" height="9" fill={C.white} />
      <circle cx="452" cy="150" r="4.6" fill="#1E9E63" />

      <Mast x={330} y={114} h={52} night={night} />
      <circle cx="402" cy="102" r="13" fill={C.white} stroke={C.shade} strokeWidth="2" />
      <circle cx="434" cy="106" r="9" fill={C.white} stroke={C.shade} strokeWidth="2" />
      <Funnel x={196} y={164} w={50} h={44} lean={8} fill={C.red} band={C.white} mark={C.blue} />
      <circle cx="330" cy="74" r="4.6" fill={C.white} stroke={C.hull} strokeWidth="1.4" />
      <circle cx="70" cy="214" r="4.2" fill={C.white} stroke={C.hull} strokeWidth="1.4" />
      <Rail x1={40} x2={92} y={226} />
      <Rail x1={484} x2={560} y={222} />
      <Lifeboat x={112} y={184} w={42} />
    </>
  );
}

/** 4. Kapal tanker */
function Tanker({ night }: ShipProps) {
  return (
    <>
      <path d="M20 236H196V252H780Q826 250 860 224L840 300H884Q876 318 850 326H62Q42 326 36 308Z" fill={C.red} />
      <path d="M34 302H884Q876 318 850 326H62Q42 326 36 308Z" fill={C.redDark} />
      <path d="M20 236H196V252H780Q826 250 860 224L857 236Q824 260 780 262H190V246H22Z" fill={C.white} />
      <LoadLine x={470} y={286} />
      <DraftMarks x={824} y={296} />
      <HullName x={796} y={286} size={12} anchor="end">
        BINTANG SAMUDRA
      </HullName>

      <rect x="56" y="136" width="116" height="100" fill={C.white} />
      <path d="M44 122H190V136H44Z" fill={C.white} />
      <rect x="50" y="125" width="134" height="8" fill={night ? C.glow : C.hull} />
      <Windows x={68} y={148} cols={8} rows={4} w={7} h={7} gx={5.6} gy={13} night={night} />
      <path d="M56 162H172M56 182H172M56 202H172" stroke={C.shade} strokeWidth="1.8" />
      <Mast x={138} y={122} h={40} night={night} />
      <Funnel x={64} y={122} w={44} h={44} fill={C.hull} band={C.yellow} mark={C.red} lean={6} />
      <Rail x1={24} x2={56} y={236} />

      {/* Jalur pipa, manifold dan katup di geladak */}
      <path d="M206 244H760M206 238H760M206 232H744" stroke={C.yellow} strokeWidth="3.2" />
      <path d="M206 249H770" stroke={C.steel} strokeWidth="3" />
      {range(12).map((i) => (
        <path key={i} d={`M${222 + i * 46} 252v-22`} stroke={C.hull} strokeWidth="2" />
      ))}
      <g>
        <rect x="446" y="214" width="78" height="38" fill={C.steel} />
        {range(5).map((i) => (
          <g key={i}>
            <path d={`M${454 + i * 15} 252v-44`} stroke={C.hull} strokeWidth="4" />
            <circle cx={454 + i * 15} cy="206" r="5" fill={C.yellow} stroke={C.hull} strokeWidth="1.6" />
          </g>
        ))}
      </g>
      <DeckCrane x={550} y={252} h={64} reach={-74} color={C.white} />
      <Mast x={770} y={252} h={48} color={C.white} night={night} />
      <Rail x1={786} x2={842} y={242} color={C.white} />
    </>
  );
}

/** 5. Kapal anchor handling di dekat rig */
function Offshore({ night }: ShipProps) {
  const leg = (x: number) => (
    <g key={x} stroke={C.hull} fill="none">
      <path d={`M${x} 24V326M${x + 18} 24V326`} strokeWidth="3" />
      <path
        d={range(15)
          .map((i) => `M${x} ${28 + i * 20}l18 20M${x + 18} ${28 + i * 20}l-18 20`)
          .join('')}
        strokeWidth="1.5"
      />
    </g>
  );
  return (
    <>
      {/* Rig jack-up */}
      {leg(40)}
      {leg(256)}
      <rect x="18" y="156" width="276" height="30" fill={C.yellow} />
      <path d="M18 176H294" stroke={C.hull} strokeWidth="3" />
      <rect x="70" y="112" width="74" height="44" fill={C.white} />
      <Windows x={78} y={120} cols={6} rows={2} w={6} h={7} gx={5} gy={9} night={night} />
      <rect x="196" y="126" width="46" height="30" fill={C.steel} />
      <path d="M150 156L168 40L186 156M155 126h26M159 98h18M163 70h10" stroke={C.red} strokeWidth="4" fill="none" />
      <path d="M222 126L300 74" stroke={C.red} strokeWidth="5" />
      <path d="M300 74v44" stroke={C.hull} strokeWidth="1.4" />
      <rect x="10" y="146" width="34" height="8" fill={C.hull} />

      {/* Tali jangkar ke geladak kerja */}
      <path d="M290 186Q330 250 398 268" stroke={C.hull} strokeWidth="1.6" strokeDasharray="5 4" fill="none" />

      <path d="M388 268H590V232H760Q806 228 836 198L806 300L796 326H424Q402 326 396 306Z" fill={C.red} />
      <path d="M396 306Q402 326 424 326H796L806 300H392Z" fill={C.hull} />
      <path d="M390 278H592V242H770Q808 234 830 214L836 198Q806 228 760 232H590V268H388Z" fill={C.white} />
      <HullName x={778} y={276} size={13} anchor="end">
        AHTS 505
      </HullName>
      <circle cx="396" cy="272" r="7" fill={C.steel} stroke={C.hull} strokeWidth="2" />

      {/* Winch dan jangkar di geladak */}
      <rect x="528" y="240" width="52" height="28" fill={C.yellow} />
      <circle cx="554" cy="252" r="12" fill={C.steel} stroke={C.hull} strokeWidth="3" />
      <path d="M448 268l10-20h24l10 20M470 248v-12" stroke={C.hull} strokeWidth="5" fill="none" />

      <rect x="590" y="190" width="158" height="42" fill={C.white} />
      <Windows x={602} y={200} cols={12} rows={2} w={7} h={7} gx={5} gy={8} night={night} />
      <rect x="610" y="156" width="126" height="34" fill={C.white} />
      <Windows x={620} y={166} cols={9} w={8} h={9} gx={5} night={night} />
      <path d="M604 126H742L754 156H604Z" fill={C.white} />
      <path d="M612 133H738L746 149H612Z" fill={night ? C.glow : C.hull} />
      <path d="M640 133v16M668 133v16M696 133v16" stroke={C.white} strokeWidth="3" />
      <rect x="596" y="119" width="152" height="8" fill={C.white} />
      <Mast x={684} y={119} h={48} night={night} />
      <circle cx="636" cy="108" r="11" fill={C.white} stroke={C.shade} strokeWidth="2" />
      <Funnel x={578} y={190} w={26} h={42} fill={C.hull} band={C.yellow} mark={C.red} lean={3} />
      <Rail x1={752} x2={806} y={222} />
    </>
  );
}

/** 6. Kapal peti kemas */
function ContainerShip({ night }: ShipProps) {
  return (
    <>
      <path d="M20 236H880Q914 232 950 204L916 300H944Q934 318 906 326H62Q42 326 36 308Z" fill={C.blue} />
      <path d="M34 302H944Q934 318 906 326H62Q42 326 36 308Z" fill={C.red} />
      <path d="M20 236H880Q914 232 950 204L946 216Q914 244 880 246H22Z" fill={C.white} />
      <LoadLine x={520} y={280} />
      <DraftMarks x={904} y={296} />
      <HullName x={330} y={282} size={22} anchor="middle">
        NUSANTARA LINE
      </HullName>

      <Containers x={36} y={236} bays={[4, 6, 7]} w={30} h={13} gap={4} />
      <Containers x={228} y={236} bays={[8, 9, 9, 9, 8]} w={30} h={13} gap={4} />
      <Containers x={496} y={236} bays={[9, 9, 9, 8, 8, 7, 7, 6, 5, 3]} w={30} h={13} gap={4} />

      {/* Cerobong dan anjungan terpisah */}
      <rect x="146" y="150" width="62" height="86" fill={C.white} />
      <Windows x={154} y={164} cols={4} rows={3} w={7} h={7} gx={6} gy={14} night={night} />
      <Funnel x={152} y={150} w={48} h={52} fill={C.hull} band={C.yellow} mark={C.red} lean={5} />

      <rect x="420" y="96" width="62" height="140" fill={C.white} />
      <Windows x={428} y={122} cols={4} rows={5} w={7} h={7} gx={6} gy={14} night={night} />
      <rect x="406" y="78" width="90" height="19" fill={C.white} />
      <rect x="411" y="82" width="80" height="10" fill={night ? C.glow : C.hull} />
      <Mast x={452} y={78} h={42} night={night} />
      <Mast x={884} y={234} h={54} color={C.white} night={night} />
      <Rail x1={884} x2={934} y={222} color={C.white} />
    </>
  );
}

/** 7. Feri ro-ro dengan rotor sail dan pintu rampa */
function RoRoFerry({ night }: ShipProps) {
  const car = (x: number, y: number, fill: string) => (
    <g key={x}>
      <path d={`M${x} ${y}v-8l5-1l6-7h14l7 7l6 2v7Z`} fill={fill} />
      <path d={`M${x + 12} ${y - 9}l3.4-5h8.6l4.4 5Z`} fill={C.hull} />
      <circle cx={x + 8} cy={y} r="3.6" fill={C.black} />
      <circle cx={x + 29} cy={y} r="3.6" fill={C.black} />
    </g>
  );
  return (
    <>
      {/* Rampa buritan terbuka, mobil masuk */}
      <path d="M96 262L6 292l3 6L104 276Z" fill={C.steel} />

      <path d="M92 176H716Q742 175 768 166L752 300L742 326H132Q110 326 104 306Z" fill={C.white} />
      <path d="M104 306Q110 326 132 326H742L752 300H103Z" fill={C.hull} />
      <path d="M100 252H757L754 278H102Z" fill={C.blue} />
      <HullName x={440} y={271} size={18} anchor="middle">
        SELAT RAYA
      </HullName>

      <path d="M92 196H226V262H98Z" fill={C.hull} />
      <path d="M92 196H226" stroke={C.yellow} strokeWidth="5" />
      {car(24, 283, C.red)}
      {car(122, 262, C.yellow)}
      {car(172, 262, C.sky)}

      <Portholes x={250} y={238} n={38} gap={12.8} r={2.8} night={night} />
      <Windows x={246} y={204} cols={44} w={7} h={11} gx={4} night={night} />
      <rect x="120" y="146" width="600" height="30" fill={C.white} />
      <Windows x={132} y={155} cols={50} w={7.4} h={10} gx={4} night={night} />
      <path d="M116 146H726M92 176H740" stroke={C.shade} strokeWidth="3" />
      <rect x="150" y="122" width="470" height="24" fill={C.white} />
      <Windows x={162} y={129} cols={40} w={7} h={9} gx={4.3} night={night} />
      <path d="M620 108H706L724 146H620Z" fill={C.white} />
      <path d="M630 114H702L711 132H630Z" fill={night ? C.glow : C.hull} />
      <rect x="612" y="102" width="100" height="7" fill={C.white} />

      {range(5).map((i) => (
        <Lifeboat key={i} x={266 + i * 62} y={184} w={44} />
      ))}

      {/* Rotor sail Flettner */}
      {[236, 424].map((x) => (
        <g key={x}>
          <rect x={x - 7} y="112" width="38" height="10" fill={C.steel} />
          <rect x={x} y="26" width="24" height="88" fill={C.white} stroke={C.shade} strokeWidth="1.5" />
          <rect className="rotor-band" x={x} y="54" width="24" height="16" fill={C.red} />
          <rect x={x - 6} y="20" width="36" height="7" fill={C.hull} />
        </g>
      ))}
      <Funnel x={520} y={122} w={56} h={44} fill={C.blue} band={C.yellow} mark={C.white} lean={8} />
      <Mast x={664} y={102} h={44} night={night} />
      <Rail x1={156} x2={228} y={122} />
      <Rail x1={270} x2={416} y={122} />
    </>
  );
}

/** 8. Kapal muat berat yang menggendong kapal lain */
function HeavyLift({ night }: ShipProps) {
  return (
    <>
      <path d="M20 256H706V222H848Q884 218 912 190L880 300H904Q894 318 868 326H60Q40 326 34 308Z" fill={C.hull} />
      <path d="M32 302H904Q894 318 868 326H60Q40 326 34 308Z" fill={C.red} />
      <path d="M20 256H706V222H848Q884 218 912 190L908 200Q884 226 848 230H714V264H21Z" fill={C.yellow} />
      <HullName x={360} y={290} size={20} anchor="middle">
        HEAVY LIFT
      </HullName>
      <DraftMarks x={868} y={296} />

      {/* Menara buritan */}
      <rect x="34" y="188" width="34" height="68" fill={C.yellow} />
      <Windows x={41} y={198} cols={2} rows={3} w={7} h={7} gx={6} gy={11} night={night} />

      {/* Rumah geladak di haluan */}
      <rect x="722" y="128" width="112" height="94" fill={C.white} />
      <Windows x={732} y={142} cols={8} rows={4} w={7} h={7} gx={5.6} gy={12} night={night} />
      <path d="M712 106H842L850 128H712Z" fill={C.white} />
      <path d="M720 111H838L843 123H720Z" fill={night ? C.glow : C.hull} />
      <Mast x={792} y={106} h={44} night={night} />
      <Funnel x={736} y={106} w={34} h={34} fill={C.red} band={C.white} mark={C.hull} lean={4} />

      {/* Muatannya: kapal utuh di atas dudukan */}
      <path d="M150 256l10-18h26l10 18M300 256l10-18h26l10 18M450 256l10-18h26l10 18M590 256l10-18h26l10 18" fill={C.steel} />
      <path d="M126 150H610Q640 148 672 124L640 214L628 240H172Q150 240 142 220Z" fill={C.white} />
      <path d="M137 206H643L628 240H172Q150 240 142 220Z" fill={C.red} />
      <path d="M128 160H630L635 152H127Z" fill={C.blue} />
      <path d="M128 202q-14 10 0 20q-14 10 0 19q10-10 1-19q9-10-1-20Z" fill={C.yellow} />
      <path d="M126 222H160" stroke={C.steel} strokeWidth="6" />
      <Portholes x={176} y={184} n={27} gap={16} r={3} night={night} />
      <rect x="190" y="116" width="300" height="34" fill={C.white} />
      <Windows x={202} y={126} cols={24} w={7} h={9} gx={5} night={night} />
      <rect x="380" y="88" width="104" height="28" fill={C.white} />
      <rect x="386" y="93" width="92" height="10" fill={C.hull} />
      <path d="M190 116H490" stroke={C.shade} strokeWidth="3" />
      <Mast x={432} y={88} h={32} />
      <Funnel x={230} y={116} w={42} h={36} fill={C.yellow} band={C.hull} mark={C.white} lean={6} />
      <path d="M126 150L90 256M610 150L660 256" stroke={C.hull} strokeWidth="1.8" />
    </>
  );
}

/** 9. Kapal otonom tanpa anjungan, dikendalikan dari darat lewat satelit */
function AutonomousShip({ night }: ShipProps) {
  return (
    <>
      {/* Satelit dan sinyalnya */}
      <g transform="translate(596 44) rotate(-18)">
        <rect x="-10" y="-9" width="20" height="18" fill={C.white} />
        <rect x="-48" y="-7" width="32" height="14" fill={C.blue} />
        <rect x="16" y="-7" width="32" height="14" fill={C.blue} />
        <path d="M-40 -7v14M-32 -7v14M-24 -7v14M24 -7v14M32 -7v14M40 -7v14M-16 0h6M10 0h6" stroke={C.white} strokeWidth="1.4" />
        <path d="M0 9v7" stroke={C.white} strokeWidth="2.4" />
      </g>
      <g className="sat-link" stroke={C.yellow} strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d="M479 73.6A26 26 0 0 1 495.6 93.5" />
        <path d="M485 56.7A44 44 0 0 1 513.3 90.4" />
        <path d="M491.2 39.7A62 62 0 0 1 531 87.2" />
      </g>

      <path d="M40 220H520Q606 220 664 252L640 300L628 326H92Q66 326 58 304Z" fill={C.white} />
      <path d="M58 304Q66 326 92 326H628L640 300H57Z" fill={C.hull} />
      <path d="M43 230H540Q606 232 658 262L664 252Q606 220 520 220H40Z" fill={C.shade} />
      <path d="M52 262H652L648 274H54Z" fill={C.yellow} />
      <HullName x={330} y={295} size={16} fill={C.hull} anchor="middle">
        MASS 09
      </HullName>

      {/* Modul baterai di geladak */}
      {range(6).map((i) => (
        <g key={i}>
          <rect x={86 + i * 54} y="190" width="46" height="30" fill={C.blue} />
          <path d={`M${96 + i * 54} 196v18M${106 + i * 54} 196v18M${116 + i * 54} 196v18`} stroke={C.sky} strokeWidth="2" />
          <rect x={118 + i * 54} y="196" width="8" height="5" fill={night ? '#7DF0B2' : C.yellow} />
        </g>
      ))}

      {/* Tiang sensor pengganti anjungan */}
      <path d="M424 220L436 118H470L486 220Z" fill={C.white} />
      <path d="M430 168H478M427 194H482" stroke={C.shade} strokeWidth="3" />
      <rect x="426" y="110" width="54" height="9" fill={C.hull} />
      <circle cx="442" cy="100" r="10" fill={C.white} stroke={C.shade} strokeWidth="2" />
      <circle cx="466" cy="103" r="7" fill={C.white} stroke={C.shade} strokeWidth="2" />
      <circle cx="453" cy="142" r="7" fill={night ? C.glow : C.red} />
      <circle cx="453" cy="142" r="3" fill={C.white} />
      <rect className="radar-spin" x="438" y="126" width="30" height="4" fill={C.hull} />

      {/* Sapuan lidar */}
      <g className="lidar" stroke={night ? '#7DF0B2' : C.white} strokeWidth="2" fill="none" opacity="0.9">
        <path d="M676 250a40 40 0 0 1 0 44" />
        <path d="M694 236a66 66 0 0 1 0 72" />
        <path d="M712 222a92 92 0 0 1 0 100" />
      </g>
    </>
  );
}

/** 10. Kapal LNG, muatan paling menuntut untuk nakhoda dan KKM */
function LngCarrier({ night }: ShipProps) {
  return (
    <>
      <path d="M20 238H864Q900 234 936 206L902 300H930Q920 318 892 326H62Q42 326 36 308Z" fill={C.hull} />
      <path d="M34 302H930Q920 318 892 326H62Q42 326 36 308Z" fill={C.red} />
      <path d="M20 238H864Q900 234 936 206L932 218Q900 246 864 248H22Z" fill={C.yellow} />
      <LoadLine x={560} y={282} />
      <DraftMarks x={890} y={296} />
      <HullName x={330} y={284} size={24} anchor="middle">
        LNG
      </HullName>

      {/* Empat tangki bola */}
      {[262, 410, 558, 706].map((x) => (
        <g key={x}>
          <path d={`M${x - 66} 238a66 66 0 0 1 132 0Z`} fill={C.white} />
          <path d={`M${x + 8} 172.6a66 66 0 0 1 58 65.4h-34a70 70 0 0 0 -24-65.4Z`} fill={C.shade} />
          <path d={`M${x - 66} 230h132v8h-132Z`} fill={C.steel} />
          <rect x={x - 9} y="160" width="18" height="13" fill={C.yellow} />
        </g>
      ))}
      <path d="M196 158H774M196 163H774" stroke={C.hull} strokeWidth="2.4" />
      {[262, 336, 410, 484, 558, 632, 706].map((x) => (
        <path key={x} d={`M${x} 158v14`} stroke={C.hull} strokeWidth="2" />
      ))}

      <rect x="52" y="118" width="112" height="120" fill={C.white} />
      <Windows x={62} y={134} cols={8} rows={5} w={7} h={7} gx={5.4} gy={13} night={night} />
      <path d="M52 148H164M52 168H164M52 188H164M52 208H164" stroke={C.shade} strokeWidth="1.8" />
      <rect x="38" y="98" width="142" height="21" fill={C.white} />
      <rect x="44" y="103" width="130" height="10" fill={night ? C.glow : C.hull} />
      <Mast x={134} y={98} h={42} night={night} />
      <Funnel x={58} y={98} w={44} h={46} fill={C.blue} band={C.yellow} mark={C.red} lean={6} />
      <Mast x={838} y={238} h={56} color={C.white} night={night} />
      <Rail x1={858} x2={916} y={226} color={C.white} />
    </>
  );
}

export interface FleetShip {
  Art: (props: ShipProps) => React.JSX.Element;
  /** Lebar kotak gambar. Tingginya selalu 340 dengan garis air di y = 300. */
  width: number;
  /** Titik di tiang tempat panji nomor paket dikibarkan. */
  hoist: { x: number; y: number };
}

export const FLEET: Record<number, FleetShip> = {
  1: { Art: CruiseShip, width: 944, hoist: { x: 668, y: 50 } },
  2: { Art: GeneralCargo, width: 768, hoist: { x: 134, y: 78 } },
  3: { Art: BridgeVessel, width: 700, hoist: { x: 330, y: 48 } },
  4: { Art: Tanker, width: 900, hoist: { x: 138, y: 68 } },
  5: { Art: Offshore, width: 860, hoist: { x: 684, y: 57 } },
  6: { Art: ContainerShip, width: 968, hoist: { x: 452, y: 22 } },
  7: { Art: RoRoFerry, width: 780, hoist: { x: 664, y: 44 } },
  8: { Art: HeavyLift, width: 924, hoist: { x: 792, y: 48 } },
  9: { Art: AutonomousShip, width: 740, hoist: { x: 453, y: 96 } },
  10: { Art: LngCarrier, width: 952, hoist: { x: 134, y: 42 } },
};
