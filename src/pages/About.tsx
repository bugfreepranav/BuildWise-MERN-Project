import AboutPreview from "../components/home/AboutPreview";
import WhyChooseUs from "../components/home/WhyChooseUs";
import ProcessTimeline from "../components/home/ProcessTimeline";

function About() {
  return (
    <div className="bg-bw-canvas">
      <section className="border-b border-[#2e2c29] bg-[#181715] py-20 text-[#faf9f5]">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-[#e8a55a]">
            About BuildWise
          </span>
          <h1 className="mt-3 font-display text-5xl font-normal md:text-6xl">
            Construction Planning Built On Clarity
          </h1>

          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-[#a09d96]">
            BuildWise is a modern construction estimation and BOQ platform
            helping homeowners, architects, and builders scope budgets,
            materials, and timelines accurately.
          </p>
        </div>
      </section>

      <AboutPreview />
      <WhyChooseUs />
      <ProcessTimeline />
    </div>
  );
}

export default About;
