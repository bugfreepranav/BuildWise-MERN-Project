import service1 from "../assets/images/service1.webp";
import service2 from "../assets/images/service2.webp";
import service3 from "../assets/images/service3.webp";
import project1 from "../assets/images/project1.webp";
import project2 from "../assets/images/project2.webp";
import project3 from "../assets/images/project3.webp";
import heroImg from "../assets/images/hero.webp";
import type {
  ConstructionType,
  FloorCount,
  QualityType,
} from "../../shared/domain.js";

export * from "../../shared/domain.js";

export const COMPANY = {
  name: "BuildWise",
  tagline: "Building Dreams Into Reality",
  phone: "+91 98765 43210",
  email: "info@buildwise.com",
  location: "Ranchi, Jharkhand · Pan-India Planning",
} as const;

export interface NavLinkItem {
  name: string;
  path: string;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Services", path: "/services" },
  { name: "Projects", path: "/projects" },
  { name: "Gallery", path: "/gallery" },
  { name: "Calculator", path: "/calculator" },
  { name: "Contact", path: "/contact" },
];

export interface StatItem {
  value: string;
  title: string;
  description: string;
}

export const STATS: readonly StatItem[] = [
  {
    value: "500+",
    title: "Projects Completed",
    description: "Residential & Commercial",
  },
  {
    value: "20+",
    title: "Years Experience",
    description: "Trusted Since 2004",
  },
  {
    value: "100%",
    title: "Client Satisfaction",
    description: "Quality Guaranteed",
  },
];

export interface ServiceItem {
  title: string;
  description: string;
  image: string;
  startingRate: string;
  calculatorType: ConstructionType;
  deliverables: readonly string[];
}

export const SERVICES: readonly ServiceItem[] = [
  {
    title: "Residential Construction",
    description:
      "Modern homes designed with premium materials, smart planning and exceptional craftsmanship.",
    image: service1,
    startingRate: "From ₹1,800 / sq.ft",
    calculatorType: "Residential",
    deliverables: [
      "Architectural & structural RCC design",
      "Grey structure & brick masonry",
      "Plumbing, electrical & waterproofing",
    ],
  },
  {
    title: "Commercial Construction",
    description:
      "Office buildings, retail spaces and commercial complexes delivered on time and within budget.",
    image: service2,
    startingRate: "From ₹2,250 / sq.ft",
    calculatorType: "Commercial",
    deliverables: [
      "Heavy-load structural engineering",
      "HVAC, fire-safety & MEP rough-ins",
      "Facade glazing & lobby finishes",
    ],
  },
  {
    title: "Interior Design",
    description:
      "Elegant interior solutions that combine aesthetics, comfort and functionality.",
    image: service3,
    startingRate: "Custom Turnkey Packages",
    calculatorType: "Villa / Duplex",
    deliverables: [
      "3D space planning & false ceilings",
      "Modular kitchen & custom wardrobes",
      "Lighting, flooring & premium finishes",
    ],
  },
];

export const WHY_CHOOSE_US_FEATURES: readonly string[] = [
  "Accurate Construction Cost Estimation",
  "Premium Quality Materials",
  "Experienced Engineers & Architects",
  "Transparent Pricing",
  "On-Time Project Delivery",
  "Customer Satisfaction Guaranteed",
];

export type ProjectCategory =
  | "Residential"
  | "Villa / Duplex"
  | "Commercial"
  | "Interior";

export const PROJECT_CATEGORIES: readonly ("All" | ProjectCategory)[] = [
  "All",
  "Residential",
  "Villa / Duplex",
  "Commercial",
  "Interior",
];

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  location: string;
  description: string;
  image: string;
  areaSqft: number;
  floors: FloorCount;
  duration: string;
  budgetDisplay: string;
  quality: QualityType;
  calculatorType: ConstructionType;
}

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "ranchi-luxury-villa",
    title: "Kanke Modern Duplex Villa",
    category: "Villa / Duplex",
    location: "Ranchi, Jharkhand",
    description:
      "A contemporary 2-storey duplex villa with reinforced RCC framing, terrace deck, and thermal glazing.",
    image: project1,
    areaSqft: 1800,
    floors: 2,
    duration: "12 - 18 Months",
    budgetDisplay: "₹86.5L+",
    quality: "Standard",
    calculatorType: "Villa / Duplex",
  },
  {
    id: "jamshedpur-commercial-hub",
    title: "Bistupur Commercial Plaza",
    category: "Commercial",
    location: "Jamshedpur, Jharkhand",
    description:
      "Four-storey commercial complex engineered for retail showrooms, office suites, and basement parking.",
    image: project2,
    areaSqft: 2400,
    floors: 4,
    duration: "18 - 24 Months",
    budgetDisplay: "₹2.56Cr+",
    quality: "Standard",
    calculatorType: "Commercial",
  },
  {
    id: "bokaro-apartment-residency",
    title: "Sector-4 Apartment Residency",
    category: "Residential",
    location: "Bokaro, Jharkhand",
    description:
      "Multi-family residential floors built with earthquake-resistant steel reinforcement and solar prep.",
    image: project3,
    areaSqft: 2000,
    floors: 3,
    duration: "12 - 18 Months",
    budgetDisplay: "₹1.28Cr+",
    quality: "Standard",
    calculatorType: "Residential",
  },
  {
    id: "morabadi-residence",
    title: "Morabadi Courtyard Home",
    category: "Residential",
    location: "Ranchi, Jharkhand",
    description:
      "Single-floor family residence optimizing natural cross-ventilation and durable vitrified finishes.",
    image: heroImg,
    areaSqft: 1400,
    floors: 1,
    duration: "8 - 12 Months",
    budgetDisplay: "₹30.8L+",
    quality: "Standard",
    calculatorType: "Residential",
  },
  {
    id: "doranda-office-fitout",
    title: "Doranda Executive Hub",
    category: "Commercial",
    location: "Ranchi, Jharkhand",
    description:
      "Modern workspace development featuring acoustic partitioning, UPS power distribution, and lift core.",
    image: service2,
    areaSqft: 1600,
    floors: 2,
    duration: "12 - 18 Months",
    budgetDisplay: "₹1.09Cr+",
    quality: "Premium",
    calculatorType: "Commercial",
  },
  {
    id: "harmu-turnkey-interior",
    title: "Harmu Penthouse Interiors",
    category: "Interior",
    location: "Ranchi, Jharkhand",
    description:
      "Turnkey interior fit-out with veneer paneling, warm cove lighting, and custom stone countertops.",
    image: service3,
    areaSqft: 1500,
    floors: 1,
    duration: "6 - 8 Months",
    budgetDisplay: "₹47.0L+",
    quality: "Premium",
    calculatorType: "Villa / Duplex",
  },
];
