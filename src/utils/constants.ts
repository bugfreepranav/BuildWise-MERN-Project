import service1 from "../assets/images/service1.webp";
import service2 from "../assets/images/service2.webp";
import service3 from "../assets/images/service3.webp";
import project1 from "../assets/images/project1.webp";
import project2 from "../assets/images/project2.webp";
import project3 from "../assets/images/project3.webp";

export const COMPANY = {
  name: "BuildWise",
  tagline: "Building Dreams Into Reality",
  phone: "+91 98765 43210",
  email: "info@buildwise.com",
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
}

export const SERVICES: readonly ServiceItem[] = [
  {
    title: "Residential Construction",
    description:
      "Modern homes designed with premium materials, smart planning and exceptional craftsmanship.",
    image: service1,
  },
  {
    title: "Commercial Construction",
    description:
      "Office buildings, retail spaces and commercial complexes delivered on time and within budget.",
    image: service2,
  },
  {
    title: "Interior Design",
    description:
      "Elegant interior solutions that combine aesthetics, comfort and functionality.",
    image: service3,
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

export interface ProjectItem {
  title: string;
  location: string;
  description: string;
  image: string;
}

export const PROJECTS: readonly ProjectItem[] = [
  {
    title: "Luxury Villa",
    location: "Ranchi, Jharkhand",
    description:
      "A modern luxury villa built with premium materials, spacious interiors and elegant architecture.",
    image: project1,
  },
  {
    title: "Commercial Complex",
    location: "Jamshedpur, Jharkhand",
    description:
      "Multi-storey commercial building featuring office spaces, retail outlets and modern infrastructure.",
    image: project2,
  },
  {
    title: "Apartment Residency",
    location: "Bokaro, Jharkhand",
    description:
      "Premium residential apartments designed with comfort, safety and contemporary living in mind.",
    image: project3,
  },
];

export const CONSTRUCTION_TYPES = ["Residential", "Commercial"] as const;
export type ConstructionType = (typeof CONSTRUCTION_TYPES)[number];

export const QUALITY_TYPES = ["Basic", "Standard", "Premium"] as const;
export type QualityType = (typeof QUALITY_TYPES)[number];

export const FLOOR_OPTIONS = [1, 2, 3] as const;
export type FloorCount = (typeof FLOOR_OPTIONS)[number];

export const COST_PER_SQFT: Record<QualityType, number> = {
  Basic: 1800,
  Standard: 2200,
  Premium: 2800,
};

export const FLOOR_MULTIPLIER: Record<FloorCount, number> = {
  1: 1,
  2: 1.95,
  3: 2.9,
};
