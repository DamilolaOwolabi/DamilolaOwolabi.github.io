/**
 * Single source of truth for everything the site says about Dammy.
 * Edit this file to change copy, projects, or links; every section and the
 * analytics dashboard read from here, so the charts stay in sync with the
 * project list automatically.
 */

export const profile = {
  name: "Damilola Owolabi",
  fullName: "Oluwadamilola (Dammy) Owolabi",
  role: "Electrical engineer and data scientist",
  location: "Katy, Texas",
  intro:
    "I design medium- and low-voltage distribution systems for utilities, and I build models from the data those systems produce.",
  status:
    "Open to grid analytics, energy data science, and data science roles in energy, utilities, and infrastructure.",
  email: "owolabidamilola2014@gmail.com",
  links: {
    github: "https://github.com/DamilolaOwolabi",
    linkedin:
      "https://www.linkedin.com/in/oluwadamilola-owolabi-ebenezer-345800137",
    kaggle: "https://www.kaggle.com/damilolaowolabi",
    resume: "/assets/pdf/Oluwadamilola_Owolabi_Resume.pdf",
  },
} as const;

/** Career milestones. Rendered as taps on the hero's one-line feeder diagram. */
export interface Milestone {
  year: string;
  org: string;
  title: string;
}

export const milestones: Milestone[] = [
  { year: "2019", org: "Rice University", title: "Research intern" },
  { year: "2021", org: "Arm", title: "System IP intern" },
  { year: "2022", org: "Texas A&M", title: "BS Electrical Engineering" },
  { year: "2023", org: "Ferreira Co.", title: "Electrical estimator" },
  { year: "2025", org: "SMU", title: "MS Data Science" },
  { year: "2025", org: "Leidos", title: "Distribution engineer" },
];

export interface Experience {
  title: string;
  org: string;
  dates: string;
  summary: string;
}

export const experience: Experience[] = [
  {
    title: "Associate Distribution Engineer",
    org: "Leidos",
    dates: "Sep 2025 to present",
    summary:
      "MV/LV distribution design for major investor-owned utility clients: load calculations, short circuit analysis, underground duct bank engineering, and QA/QC on design packages.",
  },
  {
    title: "Electrical Estimator",
    org: "Ferreira Co.",
    dates: "May 2023 to Apr 2024",
    summary:
      "Distribution cost estimates and solar and battery service designs, with budget-versus-actual checks on material and labor across 100+ jobs.",
  },
  {
    title: "System IP Intern",
    org: "Arm",
    dates: "Jun 2021 to Aug 2021",
    summary:
      "Automated simulation analysis in Python, cutting weekly processing from about 20 hours to about 12.",
  },
  {
    title: "Research Intern",
    org: "Rice University",
    dates: "Summer 2019",
    summary:
      "Organic photovoltaics research, co-authored in Advanced Optical Materials (2020).",
  },
];

export const education = [
  {
    degree: "MS, Data Science",
    school: "Southern Methodist University",
    date: "Aug 2025",
    note: "Capstone on multi-agent reinforcement learning for ERCOT wind curtailment.",
  },
  {
    degree: "BS, Electrical Engineering",
    school: "Texas A&M University",
    date: "May 2022",
    note: "Led the Cotton Drone Analysis senior design team.",
  },
];

/* ------------------------------------------------------------------------ */
/* Projects                                                                  */
/* ------------------------------------------------------------------------ */

export type Domain =
  | "Machine learning"
  | "Power systems"
  | "Data engineering"
  | "Visualization"
  | "Web apps"
  | "Statistics"
  | "Hardware";

export type TechKind = "language" | "platform" | "method";

export interface Tech {
  name: string;
  kind: TechKind;
}

export interface Metric {
  /** Numeric value; animated with a count-up when the card scrolls in. */
  value: number;
  /** Decimal places to show. */
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface Project {
  id: string;
  title: string;
  blurb: string;
  domains: Domain[];
  tech: Tech[];
  metrics?: Metric[];
  href: string;
  featured?: boolean;
}

// Small helpers keep the project list readable.
const lang = (name: string): Tech => ({ name, kind: "language" });
const plat = (name: string): Tech => ({ name, kind: "platform" });
const method = (name: string): Tech => ({ name, kind: "method" });

// The preview is served from the same domain as the main site, so project
// links are root-relative and open the existing Jekyll write-ups.
const SITE = "";

export const projects: Project[] = [
  {
    id: "ercot-marl",
    title: "Wind curtailment in ERCOT with multi-agent RL",
    blurb:
      "SMU capstone, first author. I pulled and cleaned ERCOT, EIA, and NOAA data, built the simulation environment, and trained DQN dispatch agents to reduce supply and demand mismatch.",
    domains: ["Machine learning", "Power systems", "Data engineering"],
    tech: [lang("Python"), method("Reinforcement learning"), method("DQN")],
    metrics: [
      { value: 1.2, decimals: 1, suffix: "M", label: "rows, 2010 to 2016" },
      { value: 17181, label: "scenarios simulated" },
      { value: 34.3, decimals: 1, suffix: "%", label: "less mismatch" },
    ],
    href: `${SITE}/projects/Wind_Energy_MARL/`,
    featured: true,
  },
  {
    id: "grid-dashboard",
    title: "Texas grid dashboard",
    blurb:
      "A Python job on GitHub Actions pulls ERCOT's fuel mix reports every day and publishes fuel mix, monthly mix, and daily peak generation.",
    domains: ["Power systems", "Data engineering", "Visualization"],
    tech: [lang("Python"), plat("GitHub Actions")],
    metrics: [{ value: 15, suffix: " min", label: "settlement interval" }],
    href: `${SITE}/grid/`,
  },
  {
    id: "eshop",
    title: "Nintendo eShop pricing and sequel analytics",
    blurb:
      "Scraped 22,123 listings, engineered 83 features, and trained a class-balanced random forest to spot sequels. Shipped as a Streamlit app.",
    domains: ["Machine learning", "Data engineering", "Web apps"],
    tech: [
      lang("Python"),
      method("Random forest"),
      method("Web scraping"),
      plat("Streamlit"),
      plat("Hugging Face Spaces"),
    ],
    metrics: [
      { value: 0.8, decimals: 2, label: "AUC on 4,425 held-out games" },
      { value: 410, label: "of 728 sequels caught" },
    ],
    href: `${SITE}/projects/Nintendo_eShop_Analytics/`,
  },
  {
    id: "fault-calc",
    title: "Transformer sizing and fault current calculator",
    blurb:
      "Enter single or three phase, kW, power factor, spare capacity, and %Z. It picks the standard ANSI/IEEE kVA, full-load current, and bolted fault current bound.",
    domains: ["Power systems", "Web apps"],
    tech: [method("Fault analysis"), method("Transformer sizing")],
    href: `${SITE}/tools/`,
  },
  {
    id: "cotton-drone",
    title: "Cotton drone analysis",
    blurb:
      "Texas A&M senior design, project lead. A Raspberry Pi camera rig on a Tarot 650 surveyed fields up to 10 acres and fed a Django app predicting canopy height, cover, and yield.",
    domains: ["Hardware", "Machine learning", "Web apps"],
    tech: [
      lang("Python"),
      plat("Django"),
      plat("Raspberry Pi"),
      plat("Google Cloud Storage"),
    ],
    metrics: [{ value: 400, prefix: "$", label: "sensor budget, excluding drone" }],
    href: `${SITE}/projects/Cotton_Drone_Analysis/`,
  },
  {
    id: "gamerpedia",
    title: "Gamerpedia",
    blurb:
      "A Django app over a 1.17 million row MySQL database, with ChatGPT-based ranking of results.",
    domains: ["Web apps", "Data engineering"],
    tech: [lang("Python"), lang("SQL"), plat("Django"), plat("MySQL"), plat("OpenAI API")],
    metrics: [{ value: 1.17, decimals: 2, suffix: "M", label: "rows in MySQL" }],
    href: `${SITE}/projects/DS_7330_Term_Project/`,
  },
  {
    id: "ml-explainers",
    title: "Interactive ML explainers",
    blurb:
      "In-browser explainers for regularization, decision thresholds, imputation, k-means, kernel SVMs, gradient descent, optimizers, and convolution filters.",
    domains: ["Machine learning", "Visualization", "Web apps"],
    tech: [lang("JavaScript"), lang("Python")],
    href: `${SITE}/projects/`,
  },
  {
    id: "frito-lay",
    title: "Frito Lay attrition",
    blurb:
      "Attrition modelling on 870 employees with Naive Bayes and KNN on imbalanced data, plus a monthly income regression.",
    domains: ["Machine learning", "Statistics"],
    tech: [lang("R"), method("Naive Bayes"), method("KNN")],
    metrics: [{ value: 870, label: "employees modelled" }],
    href: `${SITE}/projects/DS6306_Project_2/`,
  },
  {
    id: "ames",
    title: "Ames house prices",
    blurb: "Regression in R and SAS with an interactive Shiny front end.",
    domains: ["Statistics", "Visualization"],
    tech: [lang("R"), lang("SAS"), plat("Shiny"), method("Regression")],
    metrics: [{ value: 0.748, decimals: 3, label: "adjusted R²" }],
    href: `${SITE}/projects/DS6371_Final_Project/`,
  },
  {
    id: "craft-beer",
    title: "Craft beer EDA",
    blurb:
      "Exploratory analysis of US craft beers and breweries, with a KNN classifier separating IPAs from other ales.",
    domains: ["Statistics", "Machine learning"],
    tech: [lang("R"), method("KNN")],
    metrics: [{ value: 86, suffix: "%", label: "classification accuracy" }],
    href: `${SITE}/projects/DS6306_Project_1/`,
  },
];

export const publication = {
  title:
    "Improved Mechanical Durability of High-Performance OPVs Using Semi-Interpenetrating Networks",
  journal: "Advanced Optical Materials",
  year: 2020,
  href: "https://doi.org/10.1002/adom.202000516",
};

/** Skills grouped the way the current site groups them. */
export const skillGroups: { name: string; items: string[] }[] = [
  {
    name: "Data and programming",
    items: ["Python", "SQL", "R", "C++", "Excel and Power Query"],
  },
  {
    name: "Analytics and visualization",
    items: ["Power BI", "Tableau", "D3.js", "Statistical modelling", "Machine learning"],
  },
  {
    name: "Power systems",
    items: [
      "Load calculations",
      "Short circuit analysis",
      "Duct bank design",
      "PowerWorld",
      "PSS/E",
      "MATLAB/Simulink",
    ],
  },
  {
    name: "Tools and platforms",
    items: ["AutoCAD", "GIS/ESRI", "SAP", "Jira", "AWS", "Git and GitHub"],
  },
];
