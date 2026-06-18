"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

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
      strokeWidth="2"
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
      strokeWidth="2"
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
      strokeWidth="3"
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
      <label className="block mb-1.5 text-sm md:text-base font-medium text-[#E69A78]">
        {label} {required && <span className="text-[#FF6B45]">*</span>}
      </label>
      {hint && <p className="text-gray-500 text-xs mb-3">{hint}</p>}
      {children}
      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
    </div>
  );
}

const FIELD_BASE =
  "block w-full bg-[#FBFAFA08] text-white placeholder-[#68615E] border-none outline-none px-7 py-4 text-base transition-colors focus:bg-white/[0.06]";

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
        className={`${FIELD_BASE} rounded-[46px] w-full flex items-center justify-between pr-6 text-left`}
      >
        <span className={selected ? "text-white" : "text-[#68615E]"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronIcon className={`text-gray-400 transition-transform shrink-0 ml-3 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          className="absolute z-50 mt-2 w-full max-h-64 overflow-y-auto rounded-2xl border border-white/10 bg-[#1c1310]/80 backdrop-blur-xl shadow-xl py-2"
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
              className={`px-5 py-2.5 cursor-pointer text-sm md:text-base transition-colors hover:bg-white/10 ${
                opt.value === value ? "text-[#FF8A4D]" : "text-white/85"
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
      className={`px-6 py-2.5 rounded-full font-medium text-sm md:text-base transition-all ${
        active
          ? "bg-white text-[#0d0807]"
          : "bg-[#1c1310]/70 border border-white/10 text-white hover:bg-[#1c1310]"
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
      <Image src="/Logo.svg" height={32} width={142} alt="Logo" priority />
    </a>
  );
}

function BackgroundDecor() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="absolute top-10 right-8 w-30 h-30 md:w-40 md:h-50 bg-[#FF4D1F] rounded-l rotate-[75deg] " />
       <div className="absolute top-40 -right-20 w-20 h-72 md:w-40 md:h-60 bg-[#FF4D1F] rounded-l rotate-[3deg]" /> 
      <div className="absolute bottom-15 -left-40 w-40 h-40 md:w-60 md:h-60 bg-[#FF4D1F] rounded-l rotate-[75deg]" />
      <div className="absolute bottom-4 -left-40 h-54.5 w-54.5 bg-[#F06032] rounded-full  blur-3xl max-lg:-mr-40 opacity-40 -mr-30 "></div>

    </div>
  );
}

function ProgressBar({ percent }) {
  return (
    <div className="w-full h-3 rounded-full bg-[#1c1310] overflow-hidden">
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
          onClick={onBack}
          className="flex items-center gap-2 text-white hover:text-[#FF8A4D] transition-colors text-lg"
        >
          <ArrowIcon dir="left" /> Back
        </button>
      ) : (
        <span />
      )}
      <button
        onClick={onNext}
        disabled={nextDisabled}
        className={`flex items-center gap-2 text-lg transition-colors ${
          nextDisabled ? "text-gray-600 cursor-not-allowed" : "text-white hover:text-[#FF8A4D]"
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
        <TextField
          name="fullName"
          value={data.fullName}
          onChange={onChange}
          placeholder="Your full name"
          className="w-3/4"
        />
      </Field>
      <Field label="Email" required>
        <TextField type="email" name="email" value={data.email} onChange={onChange} placeholder="example@gmail.com" className="w-3/4" />
      </Field>
      <Field
        label="Phone number"
        required
        hint="Please enter your phone number"
        error={phoneError}
      >
        <TextField type="tel" name="phoneNumber" value={data.phoneNumber} onChange={onChange} placeholder="0561234567 or +213561234567" className="w-3/4" />
      </Field>
    </div>
  );
}

function SkillsStep({ data, onChange }) {
  return (
    <div className="space-y-5">
      <Field label="Skills" required hint="List up to 8 skills you consider yourself proficient at.">
        <TextField name="skills" value={data.skills} onChange={onChange} placeholder="Enter your skills" className="w-3/4" />
      </Field>
      <Field
        label="Number of hackathons attended"
        required
      >
        <TextField type="number" name="hackathonsAttended" value={data.hackathonsAttended} onChange={onChange} placeholder="Enter a number" className="w-3/4" />
      </Field>
      <Field label="Tell us about your experience!" hint="How was your hackathon experience? Did you find it meaningful?">
        <TextAreaField name="experience" value={data.experience} onChange={onChange} placeholder="Let us know about your journey" rows={3} className="w-3/4" />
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
              className="text-sm underline text-[#E69A78]"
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
        <Dropdown
          value={data.degree}
          onChange={(value) => onUpdate({ degree: value })}
          options={DEGREES}
        />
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
            className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-[#1c1310]/70 border border-white/5 px-6 py-3 text-[#FF8A4D] hover:text-[#FF4D1F] transition-colors"
          >
            <UploadIcon /> {data.cvName || "Add a file"}
          </label>
          {data.cv && <p className="text-green-400 text-xs mt-2">✓ File uploaded successfully</p>}
          {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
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
    <div className="text-center space-y-8 py-10">
      <div className="flex justify-center">
        <div className="w-20 h-20 rounded-full bg-[#F6C7A8] flex items-center justify-center">
          <CheckIcon className="text-[#3a2418]" />
        </div>
      </div>
      <h1 className="font-virgo uppercase tracking-wide text-3xl md:text-4xl text-[#F6C7A8]">Registration complete</h1>
      <div className="space-y-3 text-gray-300 max-w-md mx-auto">
        <p className="text-lg">Congratulations, you have successfully completed your registration!</p>
        <p>You will receive an email confirming whether your application has been accepted or declined.</p>
      </div>
      <ProgressBar percent={100} />
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-full bg-[#1c1310] border border-white/10 px-8 py-3 text-white hover:bg-[#241712] transition-colors"
      >
        Back home <ArrowIcon dir="right" className="-rotate-45" />
      </Link>
      {hasTeam && (
        <p className="text-gray-500 text-sm max-w-md mx-auto">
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

    // Last step -> submit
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
        <div className="max-w-2xl mx-auto px-6 md:px-8 py-8 md:py-12">
          <header className="flex items-center justify-center mb-10 md:mb-14">
            <Logo />
          </header>

          {submitted ? (
            <CompleteStep hasTeam={formData.hasTeam} teamChoice={formData.teamChoice} />
          ) : (
            <div className="space-y-7">
              <h1 className="font-virgo text-4xl md:text-5xl text-white tracking-tight">{current.title}</h1>

              {step === 1 && <BasicDetailsStep data={formData} onChange={handleChange} phoneError={phoneError} />}
              {step === 2 && <SkillsStep data={formData} onChange={handleChange} />}
              {step === 3 && <EducationStep data={formData} onChange={handleChange} onUpdate={update} />}
              {step === 4 && <LinksStep data={formData} onChange={handleChange} onFile={handleFile} error={fileError} />}
              {step === 5 && <MotivationStep data={formData} onChange={handleChange} />}
              {step === 6 && <TshirtStep data={formData} onUpdate={update} />}
              {step === 7 && <TeamStep data={formData} onChange={handleChange} onUpdate={update} />}

              {error && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>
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