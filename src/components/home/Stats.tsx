import { motion } from "framer-motion";
import { STATS } from "../../utils/constants";
import CountUp from "../reactbits/CountUp";

function Stats() {
  return (
    <section className="border-b border-bw-border bg-bw-canvas py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid divide-y divide-bw-border overflow-hidden rounded-2xl border border-bw-border bg-bw-surface md:grid-cols-3 md:divide-x md:divide-y-0">
          {STATS.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              viewport={{ once: true }}
              className="p-8"
            >
              <div className="font-mono text-xs uppercase tracking-widest text-bw-subtle">
                0{index + 1} / Track Record
              </div>
              <div className="mt-3 font-display text-5xl font-normal tabular-nums text-bw-accent">
                {(() => {
                  const match = item.value.match(/^(\d+)(.*)$/);
                  return match ? (
                    <CountUp
                      to={Number(match[1])}
                      suffix={match[2]}
                      duration={1.1}
                    />
                  ) : (
                    item.value
                  );
                })()}
              </div>
              <h3 className="mt-2 text-lg font-semibold text-bw-ink">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-bw-muted">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Stats;
