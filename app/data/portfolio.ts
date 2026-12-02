export type Skill = {
  id: string;
  name: string;
  mark: string;
  color: string;
  hotkey: string;
  line: string;
};

export const profile = {
  name: "Aditia Xaverius Arapenta Tarigan",
  role: "Full-Stack Developer",
  intro: "Setiap tantangan adalah kesempatan untuk belajar, setiap proyek adalah peluang untuk berkembang, dan setiap baris kode adalah langkah menuju terciptanya solusi digital yang bermakna.",
  email: "aditiatarigan333@gmail.com",
};

const colors = ["#f5a14a", "#73a9ff", "#36c8b3", "#ee5e53", "#ae83f5", "#71cf68", "#f1d35b", "#e7ecef", "#22272b"];
const hotkeys = "1234567890qwertyuiopasdfg".split("");

const technologies = [
  ["JavaScript", "JS", "JavaScript: making the browser do the thing since '95."],
  ["TypeScript", "TS", "TypeScript: JavaScript, now with receipts."],
  ["React", "⚛", "React: a little component of my imagination."],
  ["Next.js", "N", "Next.js: because one more route never hurt."],
  ["Node.js", "JS", "Node.js: JavaScript escaped the browser."],
  ["Express", "ex", "Express: routing requests without the drama."],
  ["MongoDB", "M", "MongoDB: documents all the way down."],
  ["PostgreSQL", "PG", "PostgreSQL: structured and not afraid to show it."],
  ["Tailwind", "T", "Tailwind: yes, all those classes are on purpose."],
  ["HTML5", "5", "HTML: putting the pieces where they belong."],
  ["CSS3", "3", "CSS: making pixels look like they had a plan."],
  ["Git", "⑂", "Git: save points for code that got ambitious."],
  ["GitHub", "GH", "GitHub: where 'just one more commit' lives."],
  ["Docker", "D", "Docker: works on my machine, now everywhere."],
  ["AWS", "aws", "AWS: the cloud is someone else's computer."],
  ["WordPress", "W", "WordPress: a classic with a plugin for that."],
  ["Python", "Py", "Python: readable enough before coffee."],
  ["C", "C", "C: close to the metal, closer to the bugs."],
  ["Linux", "Lx", "Linux: the terminal is home now."],
  ["Vue", "V", "Vue: reactive UI, less reactive panic."],
  ["Redis", "R", "Redis: fast enough to forget it was a database."],
  ["Vite", "V", "Vite: blink and your dev server is ready."],
  ["Figma", "F", "Figma: the pixels had a meeting first."],
  ["Firebase", "Fb", "Firebase: backend errands, handled."],
  ["GraphQL", "GQL", "GraphQL: ask for exactly what you want."],
] as const;

export const skills: Skill[] = technologies.map(([name, mark, line], index) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  mark,
  color: colors[index % colors.length],
  hotkey: hotkeys[index],
  line,
}));

export const projects = [
  { id: "sipa", name: "SIPA", meta: "2025 · Full-stack · Team of 5", description: "A web system that manages final projects at Institut Teknologi Del. Students submit titles, request guidance and log their activities; supervisors respond and review documents; admins manage the data.", stack: ["Laravel", "Blade", "MySQL", "Figma"], tone: "blue", demoUrl: "", githubUrl: "https://github.com/AditiaTarigan/Sistem_Informasi_Project_Akhir" },
  { id: "lppm-itdel", name: "LPPM IT Del", meta: "2026 · Full-stack · Team of 5", status: "DEMO OFFLINE", description: "The information system of IT Del’s research and community service office. Lecturers submit proposals online, reviewers score them, and the office tracks progress and posts announcements across seven user roles.", stack: ["Laravel", "Livewire", "MySQL", "CI5 API"], tone: "orange", demoUrl: "", githubUrl: "https://github.com/auxtern/itdel-pa-mhs-lppm-2026" },
  { id: "ulos-ai", name: "ULOS AI", meta: "Final project · RAG + LLM", description: "A chatbot that teaches the philosophical meaning of Batak Toba ulos. It retrieves from a knowledge base, answers with an LLM, and is evaluated with RAGAS.", stack: ["RAG", "Gemini", "Supabase", "RAGAS"], tone: "violet", demoUrl: "", githubUrl: "https://github.com/AditiaTarigan/ULOS_AI" },
  { id: "tobareads", name: "TobaReads", meta: "2025 · Full-stack · Team of 3", description: "A mobile reading app where readers log in, read books, rate them and save their favorites.", stack: ["Flutter", "Dart", "PHP"], tone: "lime", demoUrl: "", githubUrl: "https://github.com/AditiaTarigan/Toba_Reads_Front-End" },
  { id: "coffee-leaf-dinov3", name: "Coffee Leaf DINOv3", meta: "2026 · Project manager · Team of 6", status: "IN PROGRESS", description: "Research on how well the DINOv3 vision foundation model generalizes across countries when detecting coffee leaf disease severity, comparing leaves from four countries.", stack: ["Python", "DINOv3", "Shell"], tone: "blue", demoUrl: "", githubUrl: "https://github.com/AditiaTarigan/Generalisasi-Lintas-Negara-Vision-Foundation-Model-DINOv3-untuk-Deteksi-Penyakit-Keparahan-Daun-Kopi" },
];

export const socials = [
  { name: "Email", mark: "@", label: "aditiatarigan333@gmail.com", url: "mailto:aditiatarigan333@gmail.com" },
  { name: "Instagram", mark: "◎", label: "@aditiatarigann_", url: "https://www.instagram.com/aditiatarigann_/" },
  { name: "LinkedIn", mark: "in", label: "in/aditia-tarigan-9ab287372", url: "https://www.linkedin.com/in/aditia-tarigan-9ab287372" },
];


