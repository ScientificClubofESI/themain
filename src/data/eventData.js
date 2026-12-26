export const EVENT = {
  name: "THE MAIN",
  tagline: "Where Challenges Find Solutions",
  dateLabel: "25–27 June 2026",
  shortDate: "25-27/06/2026",
  venue: "ESI Algiers, Oued Smar",
  startIso: "2026-06-25T16:00:00+01:00",
  year: 2026,
  monthIndex: 5, // June (0-indexed)
  startDay: 25,
  daysCount: 3,
};

export const NAV_ITEMS = [
  { name: "About", href: "#About", id: "About" },
  { name: "Mentors", href: "#Mentors", id: "Mentors" },
  { name: "Agenda", href: "#Agenda", id: "Agenda" },
  { name: "Sponsor", href: "#Sponsor", id: "Sponsor" },
  { name: "FAQs", href: "#FAQs", id: "FAQs" },
];

export const ABOUT_IMAGES = [
  "/Frame13.webp",
  "/Frame14.webp",
  "/Frame15.webp",
  "/Frame16.webp",
];

export const ABOUT_PARAGRAPH =
  "The CSE is one of Algeria's largest scientific clubs. Active since 2008, it aims to provide innovative content through hackathons, workshops, training, and social media, fostering a dynamic and engaging learning environment for all passionate about technology and innovation.";

export const ABOUT_STATS = [
  { value: 2008, suffix: "", label: "Active since", raw: true },
  { value: 3, suffix: " Days", label: "Non-stop build" },
  { value: 4, suffix: "", label: "Members / team" },
  { value: 18, suffix: "+", label: "Years of impact" },
];

// SMALL GUIDE: Update mentor profiles here when the real lineup is ready :)
const MENTOR_TRACKS = [
  "AI & Data Science",
  "Full-Stack Engineering",
  "Product & Design",
  "Cloud & DevOps",
  "Cybersecurity",
  "Mobile Systems",
];

export const MENTORS = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `Mentor ${String(i + 1).padStart(2, "0")}`,
  track: MENTOR_TRACKS[i % MENTOR_TRACKS.length],
  education: "5th year Intelligent Systems & Data student at ESI",
  image: "/person.webp",
}));

// SMALL GUIDE: Change this array to update the agenda with the official schedule :)
export const AGENDA_DAYS = [
  {
    day: "Day 01",
    date: "Thu, June 25",
    summary: "Kickoff, problem reveal & building begins",
    details: [
      { detail: "Check-in & badges", time: "04:00 PM - 05:00 PM", tag: "Logistics" },
      { detail: "Opening ceremony & ice breaking", time: "05:00 PM - 06:30 PM", tag: "Stage" },
      { detail: "Let the hack begin", time: "06:30 PM", tag: "Hack" },
      { detail: "Dinner break", time: "08:30 PM - 09:30 PM", tag: "Break" },
    ],
  },
  {
    day: "Day 02",
    date: "Fri, June 26",
    summary: "Deep engineering, mentorship & iteration",
    details: [
      { detail: "Midnight snack break", time: "02:00 AM", tag: "Break" },
      { detail: "Breakfast", time: "07:00 AM - 08:00 AM", tag: "Break" },
      { detail: "Mentor checkpoints & lunch", time: "12:00 PM - 03:00 PM", tag: "Mentors" },
      { detail: "Coffee break", time: "05:00 PM - 06:00 PM", tag: "Break" },
      { detail: "Dinner break", time: "09:00 PM - 10:00 PM", tag: "Break" },
    ],
  },
  {
    day: "Day 03",
    date: "Sat, June 27",
    summary: "Final push, jury pitches & awards",
    details: [
      { detail: "Midnight break", time: "04:00 AM", tag: "Break" },
      { detail: "Breakfast", time: "07:00 AM - 08:00 AM", tag: "Break" },
      { detail: "Project submissions", time: "10:00 AM", tag: "Deadline" },
      { detail: "Jury presentations", time: "11:00 AM - 12:30 PM", tag: "Stage" },
      { detail: "Lunch break & deliberation", time: "12:30 PM - 02:00 PM", tag: "Break" },
      { detail: "Closing ceremony & awards", time: "02:30 PM - 04:00 PM", tag: "Stage" },
    ],
  },
];

export const SPONSORS = [
  {
    name: "Mobilis",
    logo: "/mobilis.svg",
    tier: "Official Partner",
    width: 618,
    height: 146,
  },
];

export const FAQS = [
  {
    question: "What is THE MAIN event?",
    answer:
      "THE MAIN is a three-day hackathon where participants work in teams to solve real-world challenges through innovative technological solutions. Throughout the event, teams receive guidance from mentors and present their projects to a qualified jury.",
  },
  {
    question: "Who can participate in THE MAIN?",
    answer:
      "THE MAIN is open to students and technology enthusiasts who are passionate about innovation, problem-solving, and teamwork.",
  },
  {
    question: "Where and when will THE MAIN take place?",
    answer:
      "THE MAIN will take place on June 25th, 26th, and 27th, 2026 at the National Higher School of Computer Science (ESI), Algiers.",
  },
  {
    question: "How many members can a team have?",
    answer:
      "Each team must consist of 4 participants. Participants are required to register as a team.",
  },
];

export const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://www.facebook.com/club.scientifique.esi/" },
  { label: "Instagram", href: "https://www.instagram.com/cse.club/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/cse-club/" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCHgeF6ELJW0Pt1vYoAomCig" },
];

export const CONTACT_LINKS = [
  { label: "cse.club", href: "https://cse.club" },
  { label: "cse@esi.dz", href: "mailto:cse@esi.dz" },
];
