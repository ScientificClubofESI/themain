"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  UploadCloud,
  Check,
} from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/MotionPrimitives";
import CampfirePit from "@/components/CampfirePit";

const BurnPaperOverlay = dynamic(
  () => import("@/components/BurnPaperOverlay"),
  { ssr: false },
);

const EVENT_NAME = "THE MAIN";

const STEPS = [
  { key: "basic", title: "Basic details", progress: 14.3 },
  { key: "skills", title: "Skills and interests", progress: 28.6 },
  { key: "education", title: "Education", progress: 42.9 },
  { key: "links", title: "Links", progress: 57.1 },
  { key: "motivation", title: "Motivation", progress: 71.4 },
  { key: "tshirt", title: "T-Shirt size", progress: 85.7 },
  { key: "team", title: "Team", progress: 100 },
];

const UNIVERSITIES = [
  { value: "ESI", label: "ESI - École nationale Supérieure d'Informatique" },
  {
    value: "USTHB",
    label: "USTHB - Université des Sciences et de la Technologie Houari Boumediene",
  },
  { value: "ENP", label: "ENP - École Nationale Polytechnique" },
  {
    value: "ENSIA",
    label: "ENSIA - École Nationale Supérieure d'Intelligence Artificielle",
  },
  { value: "Other", label: "Other" },
];

const DEGREES = [
  { value: "Bachelor", label: "Bachelor's Degree" },
  { value: "Master", label: "Master's Degree" },
  { value: "PhD", label: "PhD" },
  { value: "Engineering", label: "Engineering Degree" },
];

const TSHIRT_SIZES = ["S", "M", "L", "XL", "XXL"];

const ALGERIAN_PHONE_REGEX = /^(?:\+213[\s-]?|0)[5-7][0-9]{8}$/;

function isValidAlgerianPhone(value) {
  return ALGERIAN_PHONE_REGEX.test(value.trim());
}

/* ---------------------------- Form pieces ---------------------------- */

function Field({ label, required, hint, error, children }) {
  return (
    <div>
      <label className="block mb-1.5 text-sm md:text-base font-medium text-[#F0A482]">
        {label} {required && <span className="text-[#FF6B45]">*</span>}
      </label>
      {hint && <p className="text-white/40 text-xs mb-3">{hint}</p>}
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-red-400 text-xs mt-2"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const FIELD_BASE =
  "block w-full bg-[#FBFAFA08] text-white placeholder-[#68615E] border border-white/[0.07] outline-none px-6 py-4 text-base transition-all duration-200 focus:bg-white/[0.07] focus:border-[#ED4009]/65 focus:shadow-[0_0_0_4px_rgba(237,64,9,0.12)]";

function TextField({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`${FIELD_BASE} rounded-[46px] ${className}`}
    />
  );
}

function TextAreaField({ rows = 4, className = "", ...props }) {
  return (
    <textarea
      rows={rows}
      {...props}
      className={`${FIELD_BASE} rounded-[28px] resize-none ${className}`}
    />
  );
}

function Dropdown({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`${FIELD_BASE} rounded-[46px] w-full flex items-center justify-between pr-5 text-left cursor-pointer`}
      >
        <span className={selected ? "text-white" : "text-[#68615E]"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-white/45 transition-transform duration-300 shrink-0 ml-3 ${
            open ? "rotate-180 text-[#FF8A4D]" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="absolute z-50 mt-2 w-full max-h-64 overflow-y-auto rounded-2xl border border-white/10 bg-[#1a110e]/95 backdrop-blur-xl shadow-2xl py-2"
            role="listbox"
          >
            {options.map((opt) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={opt.value === value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`px-5 py-2.5 cursor-pointer text-sm md:text-base transition-colors hover:bg-white/10 flex items-center justify-between ${
                  opt.value === value ? "text-[#FF8A4D]" : "text-white/85"
                }`}
              >
                <span>{opt.label}</span>
                {opt.value === value && <Check className="w-4 h-4 shrink-0 ml-2" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToggleButton({ active, children, ...props }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      {...props}
      className={`px-6 py-2.5 rounded-full font-medium text-sm md:text-base transition-all cursor-pointer ${
        active
          ? "bg-[#ED4009] text-white border border-[#ED4009] shadow-[0_0_24px_rgba(237,64,9,0.45)]"
          : "bg-[#1c1310]/70 border border-white/10 text-white/80 hover:bg-[#261914] hover:text-white"
      }`}
    >
      {children}
    </motion.button>
  );
}

/* ---------------------------- Layout pieces ---------------------------- */

function BackgroundDecor() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
    >
      {/* Subtle dotted grid */}
      <Image
        src="/dots.svg"
        alt=""
        fill
        className="object-cover opacity-25 select-none"
      />

      {/* Animated floating brand shapes */}
      <motion.div
        animate={{ y: [0, -18, 0], rotate: [75, 79, 75] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-12 right-6 w-28 h-28 md:w-44 md:h-48 bg-gradient-to-br from-[#FF5B24] to-[#ED4009] rounded-xl opacity-90 shadow-[0_0_70px_rgba(237,64,9,0.4)]"
      />
      <motion.div
        animate={{ y: [0, 22, 0], rotate: [3, -2, 3] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-44 -right-20 w-24 h-64 md:w-40 md:h-60 bg-[#ED4009]/85 rounded-xl"
      />
      <motion.div
        animate={{ y: [0, -20, 0], rotate: [75, 70, 75] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-14 -left-32 w-40 h-40 md:w-60 md:h-60 bg-[#ED4009]/90 rounded-xl shadow-[0_0_90px_rgba(237,64,9,0.35)]"
      />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.3, 0.45, 0.3] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-32 -left-40 h-[480px] w-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(240,96,50,0.65) 0%, rgba(240,96,50,0) 68%)",
        }}
      />
      <motion.div
        animate={{ scale: [1.05, 0.94, 1.05], opacity: [0.16, 0.28, 0.16] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] -right-40 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,77,31,0.6) 0%, rgba(255,77,31,0) 68%)",
        }}
      />
    </div>
  );
}

function ProgressBar({ percent }) {
  return (
    <div className="w-full h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
      <motion.div
        className="relative h-full rounded-full bg-gradient-to-r from-[#ED4009] via-[#FF6B35] to-[#FF9B66] shimmer-sweep overflow-hidden"
        initial={false}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
      />
    </div>
  );
}

function NavRow({ showBack, onBack, onNext, nextLabel = "Next", nextDisabled }) {
  return (
    <div className="flex items-center justify-between pt-3">
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-2 rounded-full px-5 py-2.5 text-white/75 hover:text-white hover:bg-white/[0.06] transition-all text-base cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back
        </button>
      ) : (
        <span />
      )}
      <motion.button
        type="button"
        whileTap={!nextDisabled ? { scale: 0.96 } : undefined}
        onClick={onNext}
        disabled={nextDisabled}
        className={`group flex items-center gap-2.5 rounded-full px-7 py-3 text-base font-medium transition-all ${
          nextDisabled
            ? "bg-white/[0.05] text-white/30 cursor-not-allowed"
            : "bg-[#ED4009] hover:bg-[#FF5722] text-white shadow-[0_0_24px_rgba(237,64,9,0.4)] hover:shadow-[0_0_32px_rgba(237,64,9,0.6)] cursor-pointer"
        }`}
      >
        <span>{nextLabel}</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </motion.button>
    </div>
  );
}

/* ---------------------------- Step content ---------------------------- */

function BasicDetailsStep({ data, onChange, phoneError }) {
  return (
    <div className="space-y-5">
      <Field label="Full name" required>
        <TextField
          name="fullName"
          value={data.fullName}
          onChange={onChange}
          placeholder="Your full name"
        />
      </Field>
      <Field label="Email" required>
        <TextField
          type="email"
          name="email"
          value={data.email}
          onChange={onChange}
          placeholder="example@gmail.com"
        />
      </Field>
      <Field
        label="Phone number"
        required
        hint="Valid Algerian number (e.g. 0561234567 or +213561234567)"
        error={phoneError}
      >
        <TextField
          type="tel"
          name="phoneNumber"
          value={data.phoneNumber}
          onChange={onChange}
          placeholder="0561234567 or +213561234567"
        />
      </Field>
    </div>
  );
}

function SkillsStep({ data, onChange }) {
  return (
    <div className="space-y-5">
      <Field
        label="Skills"
        required
        hint="List up to 8 skills you consider yourself proficient at."
      >
        <TextField
          name="skills"
          value={data.skills}
          onChange={onChange}
          placeholder="e.g. React, Python, UI/UX, ML"
        />
      </Field>
      <Field label="Number of hackathons attended" required>
        <TextField
          type="number"
          min="0"
          name="hackathonsAttended"
          value={data.hackathonsAttended}
          onChange={onChange}
          placeholder="Enter a number"
        />
      </Field>
      <Field
        label="Tell us about your experience!"
        hint="How was your hackathon experience? Did you find it meaningful?"
      >
        <TextAreaField
          name="experience"
          value={data.experience}
          onChange={onChange}
          placeholder="Let us know about your journey"
          rows={3}
        />
      </Field>
    </div>
  );
}

function EducationStep({ data, onChange, onUpdate }) {
  const [otherUni, setOtherUni] = useState(
    Boolean(
      data.university && !UNIVERSITIES.some((u) => u.value === data.university),
    ),
  );

  const handleOtherUniversity = () => {
    setOtherUni(false);
    onUpdate({ university: "" });
  };

  return (
    <div className="space-y-5">
      <Field label="University" required>
        {!otherUni ? (
          <Dropdown
            value={data.university}
            onChange={(value) => {
              if (value === "Other") {
                setOtherUni(true);
                onUpdate({ university: "" });
              } else {
                onUpdate({ university: value });
              }
            }}
            options={UNIVERSITIES}
          />
        ) : (
          <div className="space-y-2">
            <TextField
              name="university"
              value={data.university}
              onChange={onChange}
              placeholder="Enter your university name"
            />
            <button
              type="button"
              onClick={handleOtherUniversity}
              className="text-sm underline text-[#F0A482] hover:text-white transition-colors cursor-pointer"
            >
              Select from list instead
            </button>
          </div>
        )}
      </Field>
      <Field label="University major" required>
        <TextField
          name="major"
          value={data.major}
          onChange={onChange}
          placeholder="Enter your major"
        />
      </Field>
      <Field label="Degree" required>
        <Dropdown
          value={data.degree}
          onChange={(value) => onUpdate({ degree: value })}
          options={DEGREES}
        />
      </Field>
      <Field label="Expected graduation year" required>
        <TextField
          type="number"
          name="graduationYear"
          value={data.graduationYear}
          onChange={onChange}
          placeholder="e.g. 2027"
        />
      </Field>
    </div>
  );
}

function LinksStep({ data, onChange, onFile, error }) {
  return (
    <div className="space-y-5">
      <Field label="CV" required hint="Upload 1 PDF file. 10 MB max.">
        <div>
          <input
            type="file"
            id="cv-upload"
            accept=".pdf"
            onChange={onFile}
            className="hidden"
          />
          <label
            htmlFor="cv-upload"
            className="group flex items-center justify-center gap-3 cursor-pointer rounded-2xl bg-[#1c1310]/70 border border-dashed border-white/20 hover:border-[#ED4009] px-6 py-5 text-[#FF8A4D] hover:text-white hover:bg-[#ED4009]/10 transition-all"
          >
            <UploadCloud className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
            <span className="truncate font-medium">
              {data.cvName || "Click to upload your PDF CV"}
            </span>
          </label>
          {data.cv && (
            <p className="text-emerald-400 text-xs mt-2 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" /> File uploaded successfully
            </p>
          )}
          {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
        </div>
      </Field>
      <Field label="GitHub" required>
        <TextField
          type="url"
          name="github"
          value={data.github}
          onChange={onChange}
          placeholder="https://github.com/username"
        />
      </Field>
      <Field
        label="LinkedIn profile"
        required
        hint="Let us see your LinkedIn profile!"
      >
        <TextField
          type="url"
          name="linkedin"
          value={data.linkedin}
          onChange={onChange}
          placeholder="https://linkedin.com/in/username"
        />
      </Field>
    </div>
  );
}

function MotivationStep({ data, onChange }) {
  return (
    <div className="space-y-6">
      <Field label={`How did you hear about ${EVENT_NAME}?`} required>
        <TextAreaField
          name="howHeard"
          value={data.howHeard}
          onChange={onChange}
          placeholder="Your answer here..."
          rows={3}
        />
      </Field>
      <Field
        label={`What motivates you the most to participate in ${EVENT_NAME}?`}
        required
      >
        <TextAreaField
          name="motivation"
          value={data.motivation}
          onChange={onChange}
          placeholder="Tell us what excites you about building at THE MAIN..."
          rows={5}
        />
      </Field>
    </div>
  );
}

function TshirtStep({ data, onUpdate }) {
  return (
    <div className="space-y-6">
      <Field
        label="T-Shirt size"
        required
        hint="Choose the size you'd like for your event T-shirt."
      >
        <div className="flex flex-wrap gap-3 pt-1">
          {TSHIRT_SIZES.map((size) => (
            <ToggleButton
              key={size}
              active={data.tshirtSize === size}
              onClick={() => onUpdate({ tshirtSize: size })}
              className="min-w-[68px]"
            >
              {size}
            </ToggleButton>
          ))}
        </div>
      </Field>
    </div>
  );
}

function TeamStep({ data, onChange, onUpdate }) {
  return (
    <div className="space-y-6">
      <Field label="Do you have a team?" required>
        <div className="flex gap-3">
          <ToggleButton
            active={data.hasTeam === true}
            onClick={() =>
              onUpdate({
                hasTeam: true,
                teamChoice: null,
                teamName: "",
                teamCode: "",
              })
            }
          >
            Yes
          </ToggleButton>
          <ToggleButton
            active={data.hasTeam === false}
            onClick={() =>
              onUpdate({
                hasTeam: false,
                teamChoice: null,
                teamName: "",
                teamCode: "",
              })
            }
          >
            No
          </ToggleButton>
        </div>
      </Field>

      <AnimatePresence>
        {data.hasTeam === true && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="space-y-5 overflow-hidden"
          >
            <Field
              label="Do you want to join your team or create a spot for your team?"
              required
            >
              <div className="flex flex-wrap gap-3">
                <ToggleButton
                  active={data.teamChoice === "join"}
                  onClick={() =>
                    onUpdate({ teamChoice: "join", teamName: "", teamCode: "" })
                  }
                >
                  Join your team
                </ToggleButton>
                <ToggleButton
                  active={data.teamChoice === "create"}
                  onClick={() =>
                    onUpdate({
                      teamChoice: "create",
                      teamName: "",
                      teamCode: "",
                    })
                  }
                >
                  Create a team
                </ToggleButton>
              </div>
            </Field>

            {data.teamChoice === "create" && (
              <Field
                label="Team name"
                required
                hint="Your team's name must be unique and cannot contain any spaces."
              >
                <TextField
                  name="teamName"
                  value={data.teamName}
                  onChange={onChange}
                  placeholder="Enter your team's name"
                />
              </Field>
            )}

            {data.teamChoice === "join" && (
              <Field
                label="Team code"
                required
                hint="Enter the team code sent to the person who created the team."
              >
                <TextField
                  name="teamCode"
                  value={data.teamCode}
                  onChange={onChange}
                  placeholder="Enter your team's code"
                />
              </Field>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <Field label="Anything to add">
        <TextAreaField
          name="additionalInfo"
          value={data.additionalInfo}
          onChange={onChange}
          placeholder="Your answer here..."
          rows={4}
        />
      </Field>
    </div>
  );
}

function CompleteStep({ hasTeam, teamChoice }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      className="text-center space-y-7 py-8"
    >
      <div className="relative flex justify-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute w-24 h-24 rounded-full bg-[#ED4009]"
        />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className="relative w-22 h-22 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#ED4009] flex items-center justify-center shadow-[0_0_50px_rgba(237,64,9,0.55)]"
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path
              d="M5 13l4 4L19 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
            />
          </svg>
        </motion.div>
      </div>

      <h1 className="font-display uppercase tracking-tight text-3xl sm:text-4xl font-semibold text-white">
        Registration <span className="text-[#ED4009]">Complete</span>
      </h1>

      <div className="space-y-3 text-white/70 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
        <p className="text-white/90 text-base sm:text-lg">
          Congratulations, you have successfully completed your registration!
        </p>
        <p>
          You will receive an email confirming whether your application has been
          accepted or declined.
        </p>
      </div>

      <ProgressBar percent={100} />

      <Link
        href="/"
        className="group inline-flex items-center gap-2.5 rounded-full bg-[#ED4009] hover:bg-[#FF5722] px-8 py-3.5 text-white font-medium shadow-[0_0_32px_rgba(237,64,9,0.4)] transition-all"
      >
        <span>Back home</span>
        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:rotate-45" />
      </Link>

      {hasTeam && (
        <p className="text-white/45 text-xs sm:text-sm max-w-md mx-auto">
          {teamChoice === "create"
            ? "A code has been sent to your email address that will allow your teammates to join your team."
            : "You have successfully joined the team!"}
        </p>
      )}
    </motion.div>
  );
}

/* ---------------------------- Page ---------------------------- */

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [stage, setStage] = useState("form"); // "form" | "crumple" | "submitted"
  const [paperState, setPaperState] = useState("flat"); // "flat" | "holding" | "crumpled" | "burning"
  const [burnVector, setBurnVector] = useState(null);
  const [overFire, setOverFire] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState("");
  const campfireRef = useRef(null);
  const lastPaperPosRef = useRef(null);
  const [fileError, setFileError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    skills: "",
    hackathonsAttended: "",
    experience: "",
    university: "",
    major: "",
    degree: "",
    graduationYear: "",
    cv: null,
    cvName: "",
    github: "",
    linkedin: "",
    howHeard: "",
    motivation: "",
    tshirtSize: null,
    hasTeam: null,
    teamChoice: null,
    teamName: "",
    teamCode: "",
    additionalInfo: "",
  });

  const update = (fields) => setFormData((prev) => ({ ...prev, ...fields }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    update({ [name]: value });
    if (name === "phoneNumber") {
      setPhoneError(
        value && !isValidAlgerianPhone(value)
          ? "Enter a valid Algerian phone number."
          : "",
      );
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setFileError("Please upload a PDF file.");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFileError("File size must be under 10MB.");
      e.target.value = "";
      return;
    }

    setFileError("");
    const reader = new FileReader();
    reader.onload = () => update({ cv: reader.result, cvName: file.name });
    reader.readAsDataURL(file);
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return !!(
          formData.fullName &&
          formData.email &&
          formData.phoneNumber &&
          isValidAlgerianPhone(formData.phoneNumber)
        );
      case 2:
        return !!(formData.skills && formData.hackathonsAttended);
      case 3:
        return !!(
          formData.university &&
          formData.major &&
          formData.degree &&
          formData.graduationYear
        );
      case 4:
        return !!(formData.cv && formData.github && formData.linkedin);
      case 5:
        return !!(formData.howHeard && formData.motivation);
      case 6:
        return !!formData.tshirtSize;
      case 7:
        if (formData.hasTeam === null) return false;
        if (formData.hasTeam === false) return true;
        if (!formData.teamChoice) return false;
        if (formData.teamChoice === "create" && !formData.teamName) return false;
        if (formData.teamChoice === "join" && !formData.teamCode) return false;
        return true;
      default:
        return true;
    }
  };

  const handleBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const submitRegistration = async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/registrations`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          hackathonsAttended: Number(formData.hackathonsAttended),
          graduationYear: Number(formData.graduationYear),
          experience: formData.experience || null,
          teamChoice: formData.hasTeam ? formData.teamChoice : null,
          teamName: formData.teamChoice === "create" ? formData.teamName : null,
          teamCode: formData.teamChoice === "join" ? formData.teamCode : null,
          additionalInfo: formData.additionalInfo || null,
        }),
      },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const message = Array.isArray(err.detail)
        ? err.detail.map((d) => d.msg).join(" ")
        : err.detail || "Registration failed. Please try again.";
      throw new Error(message);
    }
  };

  const handleNext = () => {
    if (!isStepValid()) return;
    setError("");

    if (step < STEPS.length) {
      setDirection(1);
      setStep((s) => s + 1);
      return;
    }

    // Reveal the full-size 3D paper sheet over the form while the campfire waits across the page!
    setPaperState("flat");
    setBurnVector(null);
    setOverFire(false);
    lastPaperPosRef.current = null;
    setStage("crumple");
  };

  const handleBurnSubmit = async (dropPoint = null) => {
    if (paperState === "burning") return;
    setError("");
    setOverFire(false);

    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const originX = dropPoint?.x ?? lastPaperPosRef.current?.x ?? vw / 2;
    const originY = dropPoint?.y ?? lastPaperPosRef.current?.y ?? vh / 2;
    const fireRect = campfireRef.current?.getBoundingClientRect();
    if (fireRect) {
      setBurnVector({
        originX,
        originY,
        dx: fireRect.left + fireRect.width / 2 - originX,
        dy: fireRect.top + fireRect.height * 0.62 - originY,
      });
    } else {
      setBurnVector({ originX, originY, dx: 0, dy: 0 });
    }

    setPaperState("burning");

    const minBurnDelay = new Promise((r) => setTimeout(r, 1500));
    try {
      const [apiResult] = await Promise.allSettled([
        submitRegistration(),
        minBurnDelay,
      ]);
      if (apiResult.status === "rejected") throw apiResult.reason;
      setStage("submitted");
      setPaperState("flat");
      setBurnVector(null);
      lastPaperPosRef.current = null;
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
      setPaperState("flat");
      setBurnVector(null);
      lastPaperPosRef.current = null;
      setResetKey((k) => k + 1);
    }
  };

  // Quietly preload Three.js PaperCrumple bundle once the user reaches Step 6
  useEffect(() => {
    if (step >= 6) {
      import("@/components/BurnPaperOverlay").catch(() => {});
    }
  }, [step]);

  const campfireMode =
    paperState === "burning"
      ? "inferno"
      : overFire
        ? "near"
        : stage === "crumple" && paperState === "crumpled"
          ? "ready"
          : "idle";

  const current = STEPS[step - 1];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0A0401] text-white flex flex-col">
      <BackgroundDecor />

      {/* Always-on mysterious Campfire sitting off to the side of the page!
          No explanation during steps 1–7 — then becomes the burn drop-zone at the end. */}
      <div
        className={`fixed bottom-1 left-1/2 -translate-x-1/2 origin-bottom scale-75 sm:scale-90 lg:scale-100 lg:left-auto lg:translate-x-0 lg:right-8 xl:right-14 lg:bottom-8 ${
          paperState === "burning" ? "z-50" : "z-40"
        }`}
      >
        <CampfirePit
          containerRef={campfireRef}
          mode={campfireMode}
          onClickFire={() => {
            if (stage === "crumple" && paperState === "crumpled") {
              handleBurnSubmit();
            }
          }}
        />
      </div>

      {/* Full-viewport 3D PaperCrumple overlay covering the entire form with just one Back button */}
      <AnimatePresence>
        {stage === "crumple" && (
          <BurnPaperOverlay
            formData={formData}
            campfireRef={campfireRef}
            paperState={paperState}
            burnVector={burnVector}
            error={error}
            resetKey={resetKey}
            onStateChange={(next) => {
              if (paperState !== "burning") setPaperState(next);
            }}
            onHoverFireChange={setOverFire}
            onPaperMove={(pos) => {
              lastPaperPosRef.current = pos;
            }}
            onDropInFire={handleBurnSubmit}
            onBack={() => {
              setError("");
              setOverFire(false);
              setPaperState("flat");
              setBurnVector(null);
              lastPaperPosRef.current = null;
              setStage("form");
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex-1 flex flex-col justify-center">
        <div className="w-full max-w-2xl mx-auto px-5 sm:px-8 pt-8 pb-56 lg:py-12">
          <header className="flex items-center justify-between mb-8 md:mb-10">
            <Link
              href="/"
              aria-label="Back to home"
              className="group inline-flex items-center gap-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] px-4 py-2 text-sm text-white/75 hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              Home
            </Link>

            <Link href="/" className="transition-transform hover:scale-[1.03]">
              <Image
                src="/Logo.svg"
                height={30}
                width={132}
                alt="THE MAIN"
                priority
                className="h-7 w-auto"
              />
            </Link>

            <span className="font-mono text-xs text-white/45 tabular-nums w-[76px] text-right">
              {stage === "submitted"
                ? "DONE"
                : stage === "crumple"
                  ? "IGNITE"
                  : `${String(step).padStart(2, "0")} / ${String(
                      STEPS.length,
                    ).padStart(2, "0")}`}
            </span>
          </header>

          {/* Glass form card */}
          <div className="rounded-[28px] md:rounded-[32px] bg-[#120A07]/82 border border-white/[0.09] backdrop-blur-2xl p-6 sm:p-9 shadow-[0_32px_100px_rgba(0,0,0,0.65)]">
            {stage === "submitted" ? (
              <CompleteStep
                hasTeam={formData.hasTeam}
                teamChoice={formData.teamChoice}
              />
            ) : (
              <div className="space-y-6">
                {/* Step dots + title */}
                <div>
                  <div className="flex items-center gap-1.5 mb-5">
                    {STEPS.map((s, idx) => {
                      const num = idx + 1;
                      const done = num < step;
                      const active = num === step;
                      return (
                        <button
                          key={s.key}
                          type="button"
                          disabled={num > step}
                          aria-label={`Step ${num}: ${s.title}`}
                          onClick={() => {
                            if (num < step) {
                              setDirection(-1);
                              setStep(num);
                            }
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            active
                              ? "w-8 bg-[#ED4009]"
                              : done
                                ? "w-4 bg-[#FF8A4D]/70 hover:bg-[#FF8A4D] cursor-pointer"
                                : "w-3 bg-white/15 cursor-default"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.h1
                      key={`title-${step}`}
                      initial={{ opacity: 0, x: direction * 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction * -18 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                      className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight"
                    >
                      {current.title}
                    </motion.h1>
                  </AnimatePresence>
                </div>

                {/* Animated step body */}
                <div className="min-h-[260px]">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={step}
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 28 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction * -28 }}
                      transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                    >
                      {step === 1 && (
                        <BasicDetailsStep
                          data={formData}
                          onChange={handleChange}
                          phoneError={phoneError}
                        />
                      )}
                      {step === 2 && (
                        <SkillsStep data={formData} onChange={handleChange} />
                      )}
                      {step === 3 && (
                        <EducationStep
                          data={formData}
                          onChange={handleChange}
                          onUpdate={update}
                        />
                      )}
                      {step === 4 && (
                        <LinksStep
                          data={formData}
                          onChange={handleChange}
                          onFile={handleFile}
                          error={fileError}
                        />
                      )}
                      {step === 5 && (
                        <MotivationStep
                          data={formData}
                          onChange={handleChange}
                        />
                      )}
                      {step === 6 && (
                        <TshirtStep data={formData} onUpdate={update} />
                      )}
                      {step === 7 && (
                        <TeamStep
                          data={formData}
                          onChange={handleChange}
                          onUpdate={update}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {error && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                    {error}
                  </div>
                )}

                <ProgressBar percent={current.progress} />

                <NavRow
                  showBack={step > 1}
                  onBack={handleBack}
                  onNext={handleNext}
                  nextLabel={
                    step === STEPS.length ? "Register" : "Next"
                  }
                  nextDisabled={!isStepValid()}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
