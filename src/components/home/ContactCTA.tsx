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
    <section className="bg-bw-canvas py-20">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          viewport={{ once: true, amount: 0.1 }}
          className="rounded-2xl bg-[#cc5b2b] p-9 text-white md:p-12"
        >
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <span className="font-mono text-xs font-medium uppercase tracking-widest text-[#faece6]">
                Get Started Today
              </span>

              <h2 className="mt-3 font-display text-4xl font-normal leading-tight text-white">
                Ready to Scope Your Next Build?
              </h2>

              <p className="mt-4 text-base leading-7 text-[#faf9f5]/90">
                Prepare an itemized BOQ estimate online or speak with our team
                about residential and commercial project planning.
              </p>

              <div className="mt-7 flex flex-wrap gap-6 font-mono text-xs text-white/95">
                <div className="flex items-center gap-2">
                  <Phone size={16} />
                  <span>{COMPANY.phone}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Mail size={16} />
                  <span>{COMPANY.email}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-start md:justify-end">
              <Link
                to={to}
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#181715] px-7 py-4 text-sm font-medium text-[#faf9f5] transition hover:bg-[#24221f]"
              >
                {buttonLabel}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default ContactCTA;
