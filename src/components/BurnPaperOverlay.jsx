"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import PaperCrumple from "@/components/PaperCrumple";
import { EASE_OUT_EXPO } from "@/components/MotionPrimitives";

function generateTicketCode(seedStr = "") {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `TM-${Math.abs((hash % 9000) + 1000)}`;
}

function truncateText(ctx, text, maxW) {
  const str = String(text || "—");
  if (ctx.measureText(str).width <= maxW) return str;
  let out = str;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxW) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

/**
 * Generates high-DPI personalized front & back registration paper textures
 * matching the look of a physical archival entry form for THE MAIN.
 */
function buildPaperTextures(formData) {
  if (typeof document === "undefined") return { frontUrl: "", backUrl: "" };

  const W = 760;
  const H = 960;

  const fc = document.createElement("canvas");
  fc.width = W;
  fc.height = H;
  const f = fc.getContext("2d");

  f.fillStyle = "#F6F0E6";
  f.fillRect(0, 0, W, H);

  f.strokeStyle = "rgba(120, 86, 62, 0.08)";
  f.lineWidth = 1;
  for (let y = 136; y < H - 80; y += 34) {
    f.beginPath();
    f.moveTo(48, y);
    f.lineTo(W - 48, y);
    f.stroke();
  }

  const barGrad = f.createLinearGradient(0, 0, W, 0);
  barGrad.addColorStop(0, "#C82F00");
  barGrad.addColorStop(0.55, "#ED4009");
  barGrad.addColorStop(1, "#FF7B24");
  f.fillStyle = barGrad;
  f.fillRect(0, 0, W, 18);

  f.strokeStyle = "rgba(42, 22, 12, 0.18)";
  f.lineWidth = 2;
  f.strokeRect(28, 36, W - 56, H - 72);

  const serial = generateTicketCode(
    `${formData.fullName}${formData.email}${formData.phoneNumber}`,
  );
  f.fillStyle = "#ED4009";
  f.font = "700 30px 'Space Grotesk', system-ui, sans-serif";
  f.fillText("THE MAIN", 56, 92);

  f.fillStyle = "#5B4A40";
  f.font = "500 13px 'JetBrains Mono', ui-monospace, monospace";
  f.fillText("OFFICIAL HACKATHON ENTRY FORM", 56, 114);

  f.textAlign = "right";
  f.fillStyle = "#2A1810";
  f.font = "700 16px 'JetBrains Mono', ui-monospace, monospace";
  f.fillText(`#${serial}`, W - 56, 90);
  f.fillStyle = "#8C7567";
  f.font = "500 12px 'JetBrains Mono', ui-monospace, monospace";
  f.fillText("25–27 JUNE 2026 · ESI", W - 56, 112);
  f.textAlign = "left";

  f.strokeStyle = "#ED4009";
  f.lineWidth = 2;
  f.beginPath();
  f.moveTo(56, 134);
  f.lineTo(W - 56, 134);
  f.stroke();

  const teamSummary =
    formData.hasTeam === true
      ? formData.teamChoice === "create"
        ? `Create · ${formData.teamName || "—"}`
        : `Join · ${formData.teamCode || "—"}`
      : "Solo (no team yet)";

  const rows = [
    ["FULL NAME", formData.fullName],
    ["EMAIL", formData.email],
    ["PHONE", formData.phoneNumber],
    ["UNIVERSITY", `${formData.university || "—"} · ${formData.degree || ""}`],
    [
      "MAJOR & CLASS",
      `${formData.major || "—"} (${formData.graduationYear || "—"})`,
    ],
    ["SKILLS", formData.skills],
    ["HACKATHONS", `${formData.hackathonsAttended || "0"} attended`],
    ["T-SHIRT SIZE", formData.tshirtSize || "—"],
    ["TEAM STATUS", teamSummary],
    [
      "LINKS",
      formData.github ? formData.github.replace(/^https?:\/\//, "") : "—",
    ],
    ["CV FILE", formData.cvName || "PDF attached"],
  ];

  let y = 178;
  for (const [label, value] of rows) {
    f.fillStyle = "#ED4009";
    f.font = "600 11px 'JetBrains Mono', ui-monospace, monospace";
    f.fillText(label, 58, y);

    f.fillStyle = "#1E120C";
    f.font = "600 20px 'Inter', system-ui, sans-serif";
    f.fillText(truncateText(f, value, W - 120), 58, y + 26);

    y += 58;
  }

  f.save();
  f.translate(W - 168, H - 150);
  f.rotate(-0.18);
  f.strokeStyle = "rgba(237, 64, 9, 0.72)";
  f.lineWidth = 3.5;
  f.strokeRect(-92, -30, 184, 60);
  f.fillStyle = "rgba(237, 64, 9, 0.78)";
  f.font = "700 16px 'JetBrains Mono', ui-monospace, monospace";
  f.textAlign = "center";
  f.fillText("TOSS IN", 0, -4);
  f.fillText("CAMPFIRE", 0, 18);
  f.restore();

  f.fillStyle = "#2A1810";
  let bx = 58;
  const seed = serial.split("").reduce((a, ch) => a + ch.charCodeAt(0), 17);
  for (let i = 0; i < 42; i++) {
    const bw = ((seed * (i + 7)) % 4) + 1.5;
    if (i % 2 === 0 || (seed + i) % 5 === 0) {
      f.fillRect(bx, H - 118, bw, 46);
    }
    bx += bw + 2.8;
  }
  f.fillStyle = "#7D685B";
  f.font = "500 10px 'JetBrains Mono', ui-monospace, monospace";
  f.fillText(`CLUB SCIENTIFIQUE DE L'ESI · ${serial}`, 58, H - 56);

  // Back side
  const bc = document.createElement("canvas");
  bc.width = W;
  bc.height = H;
  const b = bc.getContext("2d");

  b.fillStyle = "#EDE3D4";
  b.fillRect(0, 0, W, H);

  b.strokeStyle = "rgba(237, 64, 9, 0.14)";
  b.lineWidth = 18;
  for (let x = -H; x < W + H; x += 68) {
    b.beginPath();
    b.moveTo(x, 0);
    b.lineTo(x + H * 0.48, H);
    b.stroke();
  }

  b.fillStyle = "rgba(237, 64, 9, 0.55)";
  b.font = "700 44px 'Space Grotesk', system-ui, sans-serif";
  b.textAlign = "center";
  b.fillText("THE MAIN", W / 2, H / 2 - 8);
  b.fillStyle = "rgba(62, 34, 20, 0.55)";
  b.font = "500 13px 'JetBrains Mono', ui-monospace, monospace";
  b.fillText("DRAG TO THE CAMPFIRE", W / 2, H / 2 + 22);

  return {
    frontUrl: fc.toDataURL("image/png"),
    backUrl: bc.toDataURL("image/png"),
  };
}

/**
 * Full-viewport transparent 3D PaperCrumple overlay covering the form area.
 * Contains ONLY ONE button to return — drag the crumpled paper freely across
 * the whole screen right into the always-on campfire to burn & submit!
 */
export default function BurnPaperOverlay({
  formData,
  campfireRef,
  paperState,
  burnVector,
  error,
  onStateChange,
  onHoverFireChange,
  onDropInFire,
  onPaperMove,
  onBack,
  resetKey,
}) {
  const [dims, setDims] = useState({ vw: 1280, vh: 800 });
  const textures = useMemo(() => buildPaperTextures(formData), [formData]);

  useEffect(() => {
    const update = () =>
      setDims({ vw: window.innerWidth, vh: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Size the 3D sheet generously so it covers the whole form card!
  const paperW = Math.min(Math.max(dims.vw * 0.34, 300), 460);
  const paperH = Math.round(paperW * (960 / 760));
  const maxH = dims.vh * 0.76;
  const finalH = Math.min(paperH, maxH);
  const finalW = Math.round(finalH * (760 / 960));

  const isOverFireRect = (x, y) => {
    const fireEl = campfireRef?.current;
    if (!fireEl) return false;
    const r = fireEl.getBoundingClientRect();
    // Generous forgiving drop margin around the campfire flames
    const padX = 58;
    const padTop = 72;
    const padBottom = 38;
    return (
      x >= r.left - padX &&
      x <= r.right + padX &&
      y >= r.top - padTop &&
      y <= r.bottom + padBottom
    );
  };

  const isBurning = paperState === "burning";
  const transformOrigin = burnVector
    ? `${Math.round(burnVector.originX)}px ${Math.round(burnVector.originY)}px`
    : "50% 50%";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
      className="fixed inset-0 z-30 pointer-events-none"
    >
      {/* Dim subtle focus scrim behind the paper so the form disappears beneath it */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#070301]/72 backdrop-blur-sm"
      />

      {/* ONLY ONE button to return & edit the form */}
      {!isBurning && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: EASE_OUT_EXPO }}
          onClick={onBack}
          className="pointer-events-auto fixed top-6 left-6 md:top-8 md:left-10 z-50 group inline-flex items-center gap-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 px-5 py-2.5 text-sm font-medium text-white/85 hover:text-white backdrop-blur-xl transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          Back
        </motion.button>
      )}

      {/* Subtle error toast if submission API fails (paper stays safe) */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-md w-[90vw] px-5 py-3 rounded-2xl bg-red-500/15 border border-red-400/40 backdrop-blur-xl text-red-200 text-sm text-center"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-viewport 3D PaperCrumple so the crumpled sheet drags freely straight into the campfire */}
      <motion.div
        style={{ transformOrigin }}
        animate={
          isBurning
            ? {
                x: burnVector?.dx ?? 0,
                y: burnVector?.dy ?? 0,
                scale: 0.08,
                opacity: 0,
                filter:
                  "brightness(0.1) sepia(1) hue-rotate(-30deg) saturate(4)",
              }
            : { x: 0, y: 0, scale: 1, opacity: 1, filter: "none" }
        }
        transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
        className="fixed inset-0 z-30 pointer-events-none"
      >
        {textures.frontUrl && (
          <PaperCrumple
            src={textures.frontUrl}
            backSrc={textures.backUrl}
            alt="Your THE MAIN registration form. Hold to crumple and drag into the campfire to submit."
            width={finalW}
            height={finalH}
            sceneHeight={dims.vh}
            imageFit="contain"
            releaseBehavior="stay"
            crumpleAmount={0.92}
            crumpleDuration={0.5}
            foldCount={8}
            foldSharpness={0.72}
            wrinkleDepth={0.86}
            paperColor="#EDE3D4"
            roughness={0.92}
            paperTexture={0.14}
            lightIntensity={2.0}
            shadow
            shadowOpacity={0.34}
            draggable
            dragRotation={14}
            dragRadius={2000}
            disabled={isBurning}
            resetKey={resetKey}
            onStateChange={(next) => {
              if (!isBurning) onStateChange?.(next);
            }}
            onDragMove={({ x, y, amount }) => {
              if (isBurning) return;
              onHoverFireChange?.(amount > 0.2 && isOverFireRect(x, y));
            }}
            onDrop={({ x, y, amount, posX, posY, viewportWidth, viewportHeight }) => {
              if (isBurning) return;
              onHoverFireChange?.(false);
              const centerX = viewportWidth / 2 + posX;
              const centerY = viewportHeight / 2 - posY;
              onPaperMove?.({ x: centerX, y: centerY });
              if (amount > 0.2 && isOverFireRect(x, y)) {
                onDropInFire?.({ x, y });
              }
            }}
            className="pointer-events-auto"
          />
        )}
      </motion.div>
    </motion.div>
  );
}
