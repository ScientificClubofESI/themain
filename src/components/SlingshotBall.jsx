"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useBurnTransition } from "./BurnTransition";

const IGNITE_DURATION_MS = 5000;
const DRAG_START_PX = 10;
const THROW_THRESHOLD_PX = 34;

// Sculpted realistic wooden Y-fork slingshot + heavy iron/charcoal ball.
// Unique useId() gradient IDs prevent hidden mobile/desktop SVG collisions.
// - Default: cold unlit iron/charcoal sphere resting in stitched leather pouch.
// - Click / tap: ignites for 5 seconds, then extinguishes back to cold obsidian.
// - Swipe / pull back: ignites immediately, stretches live elastic bands & trajectory arc.
//   * Release past threshold -> THROWS fireball into the 3D logo -> hit cubes fall -> burn to /register.
//   * Release short / cancel -> turns the ball right back off.
export default function SlingshotBall({ href = "/register" }) {
  const uid = useId().replace(/:/g, "");
  const burn = useBurnTransition();
  const [burning, setBurning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [thrown, setThrown] = useState(false);
  const timerRef = useRef(0);
  const dragRef = useRef({
    active: false,
    started: false,
    startX: 0,
    startY: 0,
    anchorX: 0,
    anchorY: 0,
  });

  const clearIgniteTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
  };

  useEffect(() => clearIgniteTimer, []);

  const igniteWithAutoOff = () => {
    clearIgniteTimer();
    setBurning(true);
    timerRef.current = window.setTimeout(() => {
      setBurning(false);
      timerRef.current = 0;
    }, IGNITE_DURATION_MS);
  };

  const extinguishNow = () => {
    clearIgniteTimer();
    setBurning(false);
  };

  const handlePointerDown = (e) => {
    if (thrown || e.button !== 0) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const anchorX = rect.left + rect.width * 0.5;
    const anchorY = rect.top + rect.height * 0.36;

    dragRef.current = {
      active: true,
      started: false,
      startX: e.clientX,
      startY: e.clientY,
      anchorX,
      anchorY,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active) return;

    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    if (!d.started && dist >= DRAG_START_PX) {
      d.started = true;
      clearIgniteTimer();
      setBurning(true);
      setDragging(true);
      burn?.heroApiRef?.current?.startSlingshotDrag?.(d.anchorX, d.anchorY, e.clientX, e.clientY);
    } else if (d.started) {
      burn?.heroApiRef?.current?.updateSlingshotDrag?.(e.clientX, e.clientY);
    }
  };

  const handlePointerUp = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    const pullDist = Math.hypot(e.clientX - d.anchorX, e.clientY - d.anchorY);
    const dragDist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);

    if (d.started) {
      d.started = false;
      setDragging(false);

      if (pullDist >= THROW_THRESHOLD_PX || dragDist >= THROW_THRESHOLD_PX) {
        const launched = burn?.heroApiRef?.current?.releaseSlingshotDrag?.(href, THROW_THRESHOLD_PX);
        if (launched) {
          setThrown(true);
          return;
        }
      }

      burn?.heroApiRef?.current?.cancelSlingshotDrag?.();
      extinguishNow();
    } else {
      igniteWithAutoOff();
    }
  };

  const handlePointerCancel = () => {
    const d = dragRef.current;
    if (d.started) {
      burn?.heroApiRef?.current?.cancelSlingshotDrag?.();
      setDragging(false);
    }
    d.active = false;
    d.started = false;
    extinguishNow();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!burning) {
        igniteWithAutoOff();
      } else {
        burn?.triggerRegisterLaunch?.(href);
      }
    }
  };

  const idWood = `${uid}-wood`;
  const idWoodLit = `${uid}-wood-lit`;
  const idLeather = `${uid}-leather`;
  const idBallCold = `${uid}-ball-cold`;
  const idBallHot = `${uid}-ball-hot`;
  const idFlameOuter = `${uid}-flame-outer`;
  const idFlameCore = `${uid}-flame-core`;
  const idHalo = `${uid}-halo`;

  return (
    <button
      type="button"
      data-slingshot-ball=""
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      aria-label="Slingshot fireball. Click to ignite for 5 seconds, or pull back and release to throw it at the 3D logo."
      title={burning ? "Pull back to throw at the 3D logo!" : "Click to light (5s) or pull back to throw"}
      style={{ touchAction: "none" }}
      className="group relative inline-flex items-center justify-center w-20 h-20 shrink-0 cursor-grab active:cursor-grabbing select-none outline-none focus-visible:ring-2 focus-visible:ring-[#ED4009]/70 rounded-full"
    >
      {/* Subtle warm radial glow behind the wood when ignited */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-2 rounded-full transition-opacity duration-300 ${
          burning && !dragging ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle, rgba(255,148,36,0.48) 0%, rgba(237,64,9,0.2) 52%, rgba(0,0,0,0) 76%)",
        }}
      />

      <svg
        width="76"
        height="76"
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible transition-transform duration-200 group-hover:scale-[1.04]"
      >
        <defs>
          {/* Carved walnut wood */}
          <linearGradient id={idWood} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#9E653E" />
            <stop offset="35%" stopColor="#6E3E22" />
            <stop offset="72%" stopColor="#462413" />
            <stop offset="100%" stopColor="#261209" />
          </linearGradient>
          {/* Firelit warm rim highlight along inner fork */}
          <linearGradient id={idWoodLit} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFB458" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#ED4009" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#6E280E" stopOpacity="0" />
          </linearGradient>
          {/* Stitched brown leather grip & pouch */}
          <linearGradient id={idLeather} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#21110A" />
            <stop offset="35%" stopColor="#5C321C" />
            <stop offset="70%" stopColor="#3B1E10" />
            <stop offset="100%" stopColor="#1B0D07" />
          </linearGradient>
          {/* Cold heavy charcoal / forged iron ball */}
          <radialGradient id={idBallCold} cx="34%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#857873" />
            <stop offset="28%" stopColor="#4A413D" />
            <stop offset="68%" stopColor="#211C1A" />
            <stop offset="100%" stopColor="#090706" />
          </radialGradient>
          {/* Ignited molten glowing ball */}
          <radialGradient id={idBallHot} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#FFFBE0" />
            <stop offset="30%" stopColor="#FFC14A" />
            <stop offset="68%" stopColor="#ED4009" />
            <stop offset="100%" stopColor="#6B1002" />
          </radialGradient>
          {/* Layered flame gradients */}
          <linearGradient id={idFlameOuter} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#B81D04" />
            <stop offset="48%" stopColor="#ED4009" />
            <stop offset="86%" stopColor="#FF7A22" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#FFAC38" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id={idFlameCore} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFAE34" />
            <stop offset="55%" stopColor="#FFF2B8" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
          <radialGradient id={idHalo} cx="50%" cy="62%" r="50%">
            <stop offset="0%" stopColor="#FF9E2C" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#ED4009" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ED4009" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow under handle */}
        <ellipse cx="40" cy="72" rx="15" ry="3.8" fill="#000000" opacity="0.6" stroke="#ED4009" strokeWidth="1.4" />

        {/* Back elastic band when idle */}
        {!dragging && !thrown && (
          <g>
            <path d="M60 22L48 28.5" stroke="#0A0401" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M60 22L48 28.5" stroke={burning ? "#FFAE38" : "#ED4009"} strokeWidth="3.8" strokeLinecap="round" />
          </g>
        )}

        {/* Bold cel-shaded cartoon walnut slingshot */}
        <g>
          {/* Inked hard offset silhouette */}
          <path
            d="M32.5 70.5C32.5 64 33 54 33.5 46C28 40 20.5 33 15.8 23.2C14.8 20.6 16.5 18 19.2 17.8C21.7 17.6 23.6 19.2 24.7 21.8C28.2 29.8 33.8 35.8 40 37.8C46.2 35.8 51.8 29.8 55.3 21.8C56.4 19.2 58.3 17.6 60.8 17.8C63.5 18 65.2 20.6 64.2 23.2C59.5 33 52 40 46.5 46C47 54 47.5 64 47.5 70.5C47.5 72.2 44.2 73 40 73C35.8 73 32.5 72.2 32.5 70.5Z"
            fill="#ED4009"
            transform="translate(2.5, 2.5)"
            opacity="0.9"
          />
          {/* Carved walnut body with thick comic ink outline */}
          <path
            d="M32.5 70.5C32.5 64 33 54 33.5 46C28 40 20.5 33 15.8 23.2C14.8 20.6 16.5 18 19.2 17.8C21.7 17.6 23.6 19.2 24.7 21.8C28.2 29.8 33.8 35.8 40 37.8C46.2 35.8 51.8 29.8 55.3 21.8C56.4 19.2 58.3 17.6 60.8 17.8C63.5 18 65.2 20.6 64.2 23.2C59.5 33 52 40 46.5 46C47 54 47.5 64 47.5 70.5C47.5 72.2 44.2 73 40 73C35.8 73 32.5 72.2 32.5 70.5Z"
            fill="#8C4D2A"
            stroke="#0A0401"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Flat cel-shaded highlight facet */}
          <path
            d="M19.8 21.2C23.5 29.2 29.6 35.8 36.2 38.8M36 47V68"
            stroke="#BA7042"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Chunky comic leather handle wrap bands */}
          <rect x="31.5" y="49" width="17" height="4.8" rx="2.4" fill="#4D2614" stroke="#0A0401" strokeWidth="1.8" />
          <rect x="31.5" y="54.6" width="17" height="4.8" rx="2.4" fill="#61321B" stroke="#0A0401" strokeWidth="1.8" />
          <rect x="31.5" y="60.2" width="17" height="4.8" rx="2.4" fill="#4D2614" stroke="#0A0401" strokeWidth="1.8" />
          <g fill="#FFAE38">
            <circle cx="35.2" cy="51.4" r="1" />
            <circle cx="44.8" cy="51.4" r="1" />
            <circle cx="35.2" cy="57" r="1" />
            <circle cx="44.8" cy="57" r="1" />
            <circle cx="35.2" cy="62.6" r="1" />
            <circle cx="44.8" cy="62.6" r="1" />
          </g>
          {/* Chunky amber fork-tip collars */}
          <g transform="rotate(-18 20 23.4)">
            <rect x="14.8" y="21" width="10.4" height="4.6" rx="2" fill="#FFAE38" stroke="#0A0401" strokeWidth="1.8" />
          </g>
          <g transform="rotate(18 60 23.4)">
            <rect x="54.8" y="21" width="10.4" height="4.6" rx="2" fill="#FFAE38" stroke="#0A0401" strokeWidth="1.8" />
          </g>
        </g>

        {/* Resting ball + front elastic band + flames when NOT dragging/thrown */}
        {!dragging && !thrown && (
          <g>
            {/* Glowing ambient fire halo when lit */}
            {burning && <circle cx="40" cy="24" r="24" fill={`url(#${idHalo})`} />}

            {/* Flickering layered fire behind/over the ignited ball (5s burn!) */}
            {burning && (
              <g className="pointer-events-none">
                <circle cx="33" cy="9" r="1.25" fill="#FFE28A" className="mini-spark" />
                <circle
                  cx="47"
                  cy="10"
                  r="1"
                  fill="#FF7B24"
                  className="mini-spark"
                  style={{ animationDelay: "0.42s" }}
                />
                <circle
                  cx="40"
                  cy="6"
                  r="0.85"
                  fill="#FFF4C2"
                  className="mini-spark"
                  style={{ animationDelay: "0.85s" }}
                />
                <path
                  d="M40 2C44 7.6 51.8 12.6 51.8 20.6C51.8 27.2 46.5 32 40 32C33.5 32 28.2 27.2 28.2 20.6C28.2 13.4 34.4 8.8 36.9 5.8C37.7 8.4 38.8 8.8 40 2Z"
                  fill={`url(#${idFlameOuter})`}
                  className="mini-flame-outer"
                />
                <path
                  d="M40 8.5C42.9 12.6 47.4 16 47.4 21.8C47.4 26.2 44.1 29.6 40 29.6C35.9 29.6 32.6 26.2 32.6 21.8C32.6 16.2 37.1 12.6 40 8.5Z"
                  fill={`url(#${idFlameCore})`}
                  className="mini-flame-inner"
                />
              </g>
            )}

            {/* Bold cel-shaded cartoon ball */}
            <circle
              cx="40"
              cy="25.5"
              r="11.2"
              fill={burning ? "#FFAE38" : "#4A413D"}
              stroke="#0A0401"
              strokeWidth="3"
            />
            {/* Determined cartoon eyes when burning */}
            {burning ? (
              <g>
                <circle cx="36.8" cy="26" r="2.6" fill="#FFF5E8" stroke="#0A0401" strokeWidth="1.6" />
                <circle cx="43.2" cy="26" r="2.6" fill="#FFF5E8" stroke="#0A0401" strokeWidth="1.6" />
                <circle cx="37.5" cy="26.2" r="1.1" fill="#0A0401" />
                <circle cx="43.9" cy="26.2" r="1.1" fill="#0A0401" />
                <path d="M33.8 22.8L40 24.8L46.2 22.8" stroke="#0A0401" strokeWidth="2.1" strokeLinecap="round" />
              </g>
            ) : (
              <g fill="#FFF5E8" opacity="0.38">
                <circle cx="36" cy="21.6" r="2.3" />
              </g>
            )}

            {/* Thick inked front elastic band + chunky pouch */}
            <path d="M20 22L31.5 28.5" stroke="#0A0401" strokeWidth="7.5" strokeLinecap="round" />
            <path
              d="M20 22L31.5 28.5"
              stroke={burning ? "#FFAE38" : "#ED4009"}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <path d="M30.5 28.2Q40 35.5 49.5 28.2" stroke="#0A0401" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M30.5 28.2Q40 35.5 49.5 28.2" stroke="#5C321C" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </button>
  );
}
