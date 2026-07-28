import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroImage from "../../assets/images/hero.png";

function Hero() {
  return (
    <section className="bg-gradient-to-b from-white to-slate-100">
      <div className="mx-auto flex min-h-[90vh] max-w-7xl flex-col items-center justify-between gap-16 px-6 py-20 lg:flex-row">

        {/* Left Side */}
        <motion.div
          className="max-w-xl"
          initial={{ opacity: 0, x: -80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="mb-4 font-semibold uppercase tracking-widest text-amber-500">
            Skyline Constructions
          </p>

          <h1 className="mb-6 text-5xl font-extrabold leading-tight text-slate-900 md:text-7xl">
            Build Your
            <span className="text-amber-500"> Dream Home</span>
          </h1>

          <p className="mb-8 text-lg leading-8 text-slate-600">
            We create premium residential and commercial spaces with
            world-class quality, modern architecture and complete
            transparency.
          </p>

          <div className="flex flex-wrap gap-4">

            <Link
              to="/calculator"
              className="rounded-xl bg-amber-500 px-8 py-4 font-semibold text-white transition hover:bg-amber-600"
            >
              Get Estimate
            </Link>

            <Link
              to="/projects"
              className="rounded-xl border-2 border-slate-900 px-8 py-4 font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
            >
              View Projects
            </Link>

          </div>

          {/* Stats */}

          
        </motion.div>

        {/* Right Side */}

        <motion.div
          className="relative"
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
        >
          <motion.img
            src={heroImage}
            alt="Construction"
            className="w-full max-w-xl rounded-3xl shadow-2xl"
            animate={{
              y: [0, -15, 0],
              rotate:[0,1,0,-1,0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
            }}
          />
        </motion.div>

      </div>
    </section>
  );
}

export default Hero;