import { Building2, Users, Award } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface HighlightCard {
  icon: ReactNode;
  title: string;
  text: string;
}

const cards: readonly HighlightCard[] = [
  {
    icon: <Building2 size={42} />,
    title: "500+ Projects",
    text: "Successfully completed residential and commercial construction projects.",
  },
  {
    icon: <Users size={42} />,
    title: "Expert Team",
    text: "Experienced architects, engineers and construction professionals.",
  },
  {
    icon: <Award size={42} />,
    title: "Quality Guaranteed",
    text: "Premium materials and transparent project management from start to finish.",
  },
];

function AboutPreview() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl font-bold text-slate-900">
            Building Trust Through Excellence
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-600">
            BuildWise combines modern technology with construction expertise to
            simplify project estimation, planning and execution.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {cards.map((card) => (
            <motion.div
              key={card.title}
              whileHover={{ y: -8 }}
              className="rounded-3xl bg-slate-50 p-8 text-center shadow-lg"
            >
              <div className="mb-5 flex justify-center text-orange-500">
                {card.icon}
              </div>
              <h3 className="mb-3 text-2xl font-bold">{card.title}</h3>
              <p className="text-slate-600">{card.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutPreview;
