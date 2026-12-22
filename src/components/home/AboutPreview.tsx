import { Building2, Users, Award } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import SpotlightCard from "../reactbits/SpotlightCard";

interface HighlightCard {
  icon: ReactNode;
  title: string;
  text: string;
}

const cards: readonly HighlightCard[] = [
  {
    icon: <Building2 size={28} />,
    title: "500+ Projects",
    text: "Successfully completed residential and commercial construction projects.",
  },
  {
    icon: <Users size={28} />,
    title: "Expert Team",
    text: "Experienced architects, structural engineers, and site managers.",
  },
  {
    icon: <Award size={28} />,
    title: "Quality Guaranteed",
    text: "Certified materials and transparent BOQ accountability from day one.",
  },
];

function AboutPreview() {
  return (
    <section className="border-b border-bw-border bg-bw-canvas py-20">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-bw-accent">
            Why BuildWise
          </span>
          <h2 className="mt-3 font-display text-4xl font-normal text-bw-ink md:text-5xl">
            Building Trust Through Architectural Precision
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-bw-body">
            Combining structural domain rules with modern cost intelligence to
            simplify pre-construction estimation and budgeting.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {cards.map((card) => (
            <motion.div key={card.title} whileHover={{ y: -4 }}>
              <SpotlightCard
                spotlightColor="rgba(204, 91, 43, 0.14)"
                className="h-full rounded-2xl border border-bw-border bg-bw-card p-8 transition"
              >
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-bw-border bg-bw-canvas text-bw-accent">
                  {card.icon}
                </div>
                <h3 className="mb-2 text-xl font-semibold text-bw-ink">
                  {card.title}
                </h3>
                <p className="text-sm leading-6 text-bw-body">{card.text}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutPreview;
