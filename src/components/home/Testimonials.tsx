import { motion } from "framer-motion";
import { Star } from "lucide-react";

interface TestimonialItem {
  name: string;
  role: string;
  review: string;
}

const testimonials: readonly TestimonialItem[] = [
  {
    name: "Rahul Sharma",
    role: "Home Owner",
    review:
      "BuildWise gave us an accurate construction estimate and helped us plan our budget perfectly. The interface is simple and very useful.",
  },
  {
    name: "Priya Verma",
    role: "Architect",
    review:
      "A clean and professional platform. The cost calculator and material estimation features are extremely impressive.",
  },
  {
    name: "Amit Kumar",
    role: "Builder",
    review:
      "This tool saves a lot of time during project planning. The PDF report and charts make it even more useful.",
  },
];

function Testimonials() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <span className="font-semibold uppercase text-orange-500">
            Testimonials
          </span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            What Our Clients Say
          </h2>

          <p className="mx-auto mt-4 max-w-3xl text-lg text-slate-600">
            Trusted by homeowners, architects and builders for accurate project
            planning and construction estimation.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <motion.div
              key={item.name}
              whileHover={{ y: -8 }}
              className="rounded-3xl bg-slate-50 p-8 shadow-lg"
            >
              <div className="mb-5 flex text-orange-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={20} fill="currentColor" />
                ))}
              </div>

              <p className="mb-6 italic text-slate-600">"{item.review}"</p>

              <h3 className="text-xl font-bold text-slate-900">{item.name}</h3>
              <p className="text-orange-500">{item.role}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
