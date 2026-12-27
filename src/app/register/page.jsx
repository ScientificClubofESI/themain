"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AnimatedLogo from "@/components/AnimatedLogo";
import BurnRegisterLink from "@/components/BurnRegisterLink";

const EVENT_NAME = "THE MAIN";

const STEPS = [
  { key: "basic", title: "Basic details", progress: 12.5 },
  { key: "skills", title: "Skills and interests", progress: 25 },
  { key: "education", title: "Education", progress: 37.5 },
  { key: "links", title: "Links", progress: 50 },
  { key: "motivation", title: "Motivation", progress: 62.5 },
  { key: "tshirt", title: "T-Shirt size", progress: 75 },
  { key: "team", title: "Team", progress: 87.5 },
];

const UNIVERSITIES = [
  { value: "ESI", label: "ESI - École nationale Supérieure d'Informatique" },
  { value: "USTHB", label: "USTHB - Université des Sciences et de la Technologie Houari Boumediene" },
  { value: "ENP", label: "ENP - École Nationale Polytechnique" },
  { value: "ENSIA", label: "ENSIA - École Nationale Supérieure d'Intelligence Artificielle" },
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

/* ---------------------------- Icons ---------------------------- */

function ArrowIcon({ dir = "right", className = "" }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${dir === "left" ? "rotate-180" : ""} ${className}`}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ChevronIcon({ className = "" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function UploadIcon({ className = "" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 18a4.6 4.4 0 0 1 0-9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1" />
      <path d="M9 15l3-3l3 3" />
      <path d="M12 12l0 9" />
    </svg>
  );
}

function CheckIcon({ className = "" }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

/* ---------------------------- Form pieces ---------------------------- */

function Field({ label, required, hint, error, children }) {
  return (
    <div>
      <label className="block mb-1.5 text-sm md:text-base font-semibold text-[#F5ECE2]">
        {label} {required && <span className="text-[#FF6B3D]">*</span>}
      </label>
      {hint && <p className="text-white/45 text-xs mb-2.5">{hint}</p>}
      {children}
      {error && <p className="text-[#FF6B6B] text-xs mt-2">{error}</p>}
    </div>
  );
}

const FIELD_BASE =
  "block w-full bg-[#FBFAFA08] text-[#F5ECE2] placeholder-[#68615E] border border-white/[0.08] outline-none px-6 py-3.5 text-base transition-all focus:bg-[#FBFAFA12] focus:border-[#ED4009]/55";

function TextField({ className = "", ...props }) {
  return <input {...props} className={`${FIELD_BASE} rounded-full ${className}`} />;
}

function TextAreaField({ rows = 4, className = "", ...props }) {
  return <textarea rows={rows} {...props} className={`${FIELD_BASE} rounded-[26px] resize-none ${className}`} />;
}

function Dropdown({ value, onChange, options, placeholder = "Select an option", className = "" }) {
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
        className={`${FIELD_BASE} rounded-full w-full flex items-center justify-between pr-5 text-left cursor-pointer`}
      >
        <span className={selected ? "text-[#F5ECE2]" : "text-[#68615E]"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronIcon
          className={`text-white/60 transition-transform shrink-0 ml-3 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul
          className="absolute z-50 mt-2 w-full max-h-64 overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#18100C]/95 backdrop-blur-md py-1.5 shadow-2xl"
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
              className={`px-5 py-2.5 cursor-pointer text-sm md:text-base transition-colors ${
                opt.value === value
                  ? "bg-[#ED4009] text-white font-medium"
                  : "text-[#F5ECE2]/85 hover:bg-white/[0.08]"
              }`}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ToggleButton({ active, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`px-6 py-2.5 rounded-full border text-sm md:text-base font-medium transition-all cursor-pointer ${
        active
          ? "border-[#ED4009] bg-[#ED4009] text-white shadow-[0_0_20px_-4px_rgba(237,64,9,0.7)]"
          : "border-white/[0.1] bg-[#FBFAFA08] text-[#F5ECE2]/80 hover:border-white/25 hover:bg-white/[0.08]"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------------------------- Layout pieces ---------------------------- */

function Logo() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push("/"), 500);
  };

  return (
    <a
      href="/"
      aria-label="Back to home"
      onClick={handleClick}
      className={`inline-flex items-center transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        leaving ? "translate-x-[150vw]" : "translate-x-0"
      }`}
    >
      <AnimatedLogo height={32} width={142} alt="The Main logo" />
    </a>
  );
}

function BackgroundDecor() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <div
        className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full opacity-25 blur-3xl"
        style={{
          background: "radial-gradient(circle, #ED4009 0%, rgba(237,64,9,0.18) 45%, transparent 72%)",
        }}
      />
      <div
        className="absolute -bottom-36 -left-28 w-[460px] h-[460px] rounded-full opacity-20 blur-3xl"
        style={{
          background: "radial-gradient(circle, #FF8A4D 0%, rgba(237,64,9,0.14) 45%, transparent 72%)",
        }}
      />
      <div className="hidden sm:block absolute top-24 -right-12 w-36 h-36 rounded-3xl border border-[#ED4009]/25 bg-[#ED4009]/[0.05] rotate-12" />
      <div className="hidden sm:block absolute bottom-20 -left-14 w-40 h-40 rounded-3xl border border-[#FFAE38]/20 bg-[#FFAE38]/[0.04] -rotate-12" />
    </div>
  );
}

function ProgressBar({ percent }) {
  return (
    <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#FF8A4D] to-[#FF4D1F] transition-all duration-500 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function NavRow({ showBack, onBack, onNext, nextLabel = "Next", nextDisabled }) {
  return (
    <div className="flex items-center justify-between pt-2">
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.09] px-6 py-2.5 text-[#F5ECE2] font-medium text-base transition-colors cursor-pointer"
        >
          <ArrowIcon dir="left" /> Back
        </button>
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className={`inline-flex items-center gap-2 rounded-full px-7 py-2.5 font-semibold text-base transition-all ${
          nextDisabled
            ? "bg-white/[0.08] text-white/30 cursor-not-allowed"
            : "bg-[#ED4009] hover:bg-[#F06032] text-white shadow-[0_0_24px_-6px_rgba(237,64,9,0.65)] cursor-pointer"
        }`}
      >
        {nextLabel} <ArrowIcon dir="right" />
      </button>
    </div>
  );
}

/* ---------------------------- Step content ---------------------------- */

function BasicDetailsStep({ data, onChange, phoneError }) {
  return (
    <div className="space-y-5">
      <Field label="Full name" required>
        <TextField name="fullName" value={data.fullName} onChange={onChange} placeholder="Your full name" />
      </Field>
      <Field label="Email" required>
        <TextField type="email" name="email" value={data.email} onChange={onChange} placeholder="example@gmail.com" />
      </Field>
      <Field label="Phone number" required hint="Please enter your phone number" error={phoneError}>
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
      <Field label="Skills" required hint="List up to 8 skills you consider yourself proficient at.">
        <TextField name="skills" value={data.skills} onChange={onChange} placeholder="Enter your skills" />
      </Field>
      <Field label="Number of hackathons attended" required>
        <TextField
          type="number"
          name="hackathonsAttended"
          value={data.hackathonsAttended}
          onChange={onChange}
          placeholder="Enter a number"
        />
      </Field>
      <Field label="Tell us about your experience!" hint="How was your hackathon experience? Did you find it meaningful?">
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
    data.university && !UNIVERSITIES.some((u) => u.value === data.university)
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
            <TextField name="university" value={data.university} onChange={onChange} placeholder="Enter your university name" />
          <button
            type="button"
            onClick={handleOtherUniversity}
            className="text-sm font-medium underline text-[#FF8C4A] hover:text-[#FFAE38] cursor-pointer"
          >
            Select from list instead
          </button>
          </div>
        )}
      </Field>
      <Field label="University major" required>
        <TextField name="major" value={data.major} onChange={onChange} placeholder="Enter your major" />
      </Field>
      <Field label="Degree" required>
        <Dropdown value={data.degree} onChange={(value) => onUpdate({ degree: value })} options={DEGREES} />
      </Field>
      <Field label="Expected graduation year" required>
        <TextField name="graduationYear" value={data.graduationYear} onChange={onChange} placeholder="Enter your graduation year" />
      </Field>
    </div>
  );
}

function LinksStep({ data, onChange, onFile, error }) {
  return (
    <div className="space-y-5">
      <Field label="CV" required hint="Upload 1 PDF file. 10 MB max.">
        <div>
          <input type="file" id="cv-upload" accept=".pdf" onChange={onFile} className="hidden" />
          <label
            htmlFor="cv-upload"
            className="inline-flex items-center gap-2 cursor-pointer rounded-full border border-white/[0.12] bg-[#FBFAFA08] hover:border-[#ED4009]/55 hover:bg-white/[0.08] px-6 py-3 font-medium text-[#F5ECE2] transition-all"
          >
            <UploadIcon /> {data.cvName || "Add a file"}
          </label>
          {data.cv && <p className="text-emerald-400 font-medium text-xs mt-2">✓ File uploaded successfully</p>}
          {error && <p className="text-[#FF6B6B] text-xs mt-2">{error}</p>}
        </div>
      </Field>
      <Field label="Github" required>
        <TextField type="url" name="github" value={data.github} onChange={onChange} placeholder="Link to your Github" />
      </Field>
      <Field label="LinkedIn profile" required hint="Let us see your LinkedIn profile!">
        <TextField type="url" name="linkedin" value={data.linkedin} onChange={onChange} placeholder="Link to your LinkedIn profile" />
      </Field>
    </div>
  );
}

function MotivationStep({ data, onChange }) {
  return (
    <div className="space-y-6">
      <Field label={`How did you hear about ${EVENT_NAME}?`} required>
        <TextAreaField name="howHeard" value={data.howHeard} onChange={onChange} placeholder="Your answer here . . ." rows={4} />
      </Field>
      <Field label={`What motivates you the most to participate in ${EVENT_NAME}?`} required>
        <TextAreaField name="motivation" value={data.motivation} onChange={onChange} placeholder="Your answer here . . ." rows={6} />
      </Field>
    </div>
  );
}

function TshirtStep({ data, onUpdate }) {
  return (
    <div className="space-y-6">
      <Field label="T-Shirt size" required hint="Choose the size you'd like for your event T-shirt.">
        <div className="flex flex-wrap gap-3">
          {TSHIRT_SIZES.map((size) => (
            <ToggleButton key={size} active={data.tshirtSize === size} onClick={() => onUpdate({ tshirtSize: size })}>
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
            onClick={() => onUpdate({ hasTeam: true, teamChoice: null, teamName: "", teamCode: "" })}
          >
            Yes
          </ToggleButton>
          <ToggleButton
            active={data.hasTeam === false}
            onClick={() => onUpdate({ hasTeam: false, teamChoice: null, teamName: "", teamCode: "" })}
          >
            No
          </ToggleButton>
        </div>
      </Field>

      {data.hasTeam === true && (
        <>
          <Field label="Do you want to join your team or create a spot for your team?" required>
            <div className="flex flex-wrap gap-3">
              <ToggleButton
                active={data.teamChoice === "join"}
                onClick={() => onUpdate({ teamChoice: "join", teamName: "", teamCode: "" })}
              >
                Join your team
              </ToggleButton>
              <ToggleButton
                active={data.teamChoice === "create"}
                onClick={() => onUpdate({ teamChoice: "create", teamName: "", teamCode: "" })}
              >
                Create a team
              </ToggleButton>
            </div>
          </Field>

          {data.teamChoice === "create" && (
            <Field label="Team name" required hint="Your team's name must be unique and cannot contain any spaces.">
              <TextField name="teamName" value={data.teamName} onChange={onChange} placeholder="Enter your team's name" />
            </Field>
          )}

          {data.teamChoice === "join" && (
            <Field label="Team code" required hint="Please enter the team code that was sent to the person who created the team.">
              <TextField name="teamCode" value={data.teamCode} onChange={onChange} placeholder="Enter your team's code" />
            </Field>
          )}
        </>
      )}

      <Field label="Anything to add">
        <TextAreaField name="additionalInfo" value={data.additionalInfo} onChange={onChange} placeholder="Your answer here . . ." rows={5} />
      </Field>
    </div>
  );
}

function CompleteStep({ hasTeam, teamChoice }) {
  return (
    <div className="text-center space-y-7 py-10 px-6 sm:px-10 rounded-3xl border border-white/[0.08] bg-[#140C09]/80 backdrop-blur-md shadow-2xl">
      <div className="flex justify-center">
        <div className="w-20 h-20 rounded-full bg-[#F6C7A8]/18 border border-[#F6C7A8]/45 flex items-center justify-center shadow-[0_0_32px_-6px_rgba(246,199,168,0.45)]">
          <CheckIcon className="text-[#F6C7A8]" />
        </div>
      </div>
      <h1 className="uppercase tracking-tight text-3xl md:text-4xl font-bold text-[#F5ECE2]">
        Registration complete
      </h1>
      <div className="space-y-3 text-white/65 max-w-md mx-auto">
        <p className="text-lg">Congratulations, you have successfully completed your registration!</p>
        <p>You will receive an email confirming whether your application has been accepted or declined.</p>
      </div>
      <ProgressBar percent={100} />
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-full bg-[#ED4009] hover:bg-[#F06032] px-8 py-3 font-semibold text-white transition-colors"
      >
        Back home <ArrowIcon dir="right" className="-rotate-45" />
      </Link>
      {hasTeam && (
        <p className="text-white/50 text-sm max-w-md mx-auto">
          {teamChoice === "create"
            ? "A code has been sent to your email address that will allow your teammates to join your team."
            : "You have successfully joined the team!"}
        </p>
      )}
    </div>
  );
}

/* ---------------------------- Page ---------------------------- */

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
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
      setPhoneError(value && !isValidAlgerianPhone(value) ? "Enter a valid Algerian phone number." : "");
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
        return !!(formData.university && formData.major && formData.degree && formData.graduationYear);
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

  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  const handleNext = async () => {
    if (!isStepValid()) return;

    if (step < STEPS.length) {
      setStep((s) => s + 1);
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/registrations`, {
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
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const message = Array.isArray(err.detail)
          ? err.detail.map((d) => d.msg).join(" ")
          : err.detail || "Registration failed. Please try again.";
        throw new Error(message);
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const current = STEPS[step - 1];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0d0807] text-white flex flex-col">
      <BackgroundDecor />

      <div className="relative z-10 flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-5 md:px-8 py-8 md:py-12">
          <header className="relative flex items-center justify-center mb-10 md:mb-12">
            <BurnRegisterLink
              href="/"
              className="group absolute left-0 inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.04] backdrop-blur-md hover:border-[#ED4009]/55 hover:bg-[#ED4009]/12 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-[#F5ECE2] transition-all"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Back</span>
            </BurnRegisterLink>
            <Logo />
          </header>

          {submitted ? (
            <CompleteStep hasTeam={formData.hasTeam} teamChoice={formData.teamChoice} />
          ) : (
            <div className="space-y-7 rounded-3xl border border-white/[0.08] bg-[#140C09]/65 backdrop-blur-md p-6 sm:p-9 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-3xl md:text-4xl font-bold text-[#F5ECE2] tracking-tight">
                  {current.title}
                </h1>
                <span className="font-mono text-xs tracking-widest text-[#FFAE38] tabular-nums">
                  {String(step).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
                </span>
              </div>

              {step === 1 && <BasicDetailsStep data={formData} onChange={handleChange} phoneError={phoneError} />}
              {step === 2 && <SkillsStep data={formData} onChange={handleChange} />}
              {step === 3 && <EducationStep data={formData} onChange={handleChange} onUpdate={update} />}
              {step === 4 && <LinksStep data={formData} onChange={handleChange} onFile={handleFile} error={fileError} />}
              {step === 5 && <MotivationStep data={formData} onChange={handleChange} />}
              {step === 6 && <TshirtStep data={formData} onUpdate={update} />}
              {step === 7 && <TeamStep data={formData} onChange={handleChange} onUpdate={update} />}

              {error && (
                <div className="p-4 rounded-2xl bg-[#ED4009]/12 border border-[#ED4009]/40 text-[#FFB4A0] text-sm">
                  {error}
                </div>
              )}

              <ProgressBar percent={current.progress} />

              <NavRow
                showBack={step > 1}
                onBack={handleBack}
                onNext={handleNext}
                nextLabel={step === STEPS.length ? (isSubmitting ? "Registering..." : "Register") : "Next"}
                nextDisabled={!isStepValid() || isSubmitting}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
