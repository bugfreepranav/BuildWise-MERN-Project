import { ArrowRight, Phone, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { COMPANY } from "../../utils/constants";

interface ContactCTAProps {
  to?: string;
  buttonLabel?: string;
}

function ContactCTA({
  to = "/contact",
  buttonLabel = "Contact Us",
}: ContactCTAProps) {
  return (
    <section className="bg-slate-900 py-20 text-white">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true, amount: 0.1 }}
          className="rounded-3xl bg-gradient-to-r from-orange-500 to-orange-600 p-10 shadow-2xl"
        >
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <span className="font-semibold uppercase tracking-wider">
                Get Started Today
              </span>

              <h2 className="mt-4 text-4xl font-bold leading-tight">
                Ready to Build Your Dream Project?
              </h2>

              <p className="mt-5 text-lg text-orange-100">
                Get an accurate construction estimate and expert guidance for
                your residential or commercial project.
              </p>

              <div className="mt-8 flex flex-wrap gap-6">
                <div className="flex items-center gap-3">
                  <Phone size={22} />
                  <span>{COMPANY.phone}</span>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={22} />
                  <span>{COMPANY.email}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center md:justify-end">
              <Link
                to={to}
                className="flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-semibold text-orange-600 transition hover:scale-105"
              >
                {buttonLabel}
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default ContactCTA;
