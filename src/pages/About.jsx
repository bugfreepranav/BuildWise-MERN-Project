import AboutPreview from "../components/home/AboutPreview";
import WhyChooseUs from "../components/home/WhyChooseUs";
import ProcessTimeline from "../components/home/ProcessTimeline";

function About() {
  return (
    <div className="bg-slate-50">

      <section className="bg-slate-900 py-20 text-white">
        <div className="mx-auto max-w-6xl px-6 text-center">

          <h1 className="mb-6 text-5xl font-bold">
            About BuildWise
          </h1>

          <p className="mx-auto max-w-3xl text-lg text-slate-300">
            BuildWise is a modern construction estimation platform
            helping homeowners and builders estimate project costs,
            material requirements and timelines quickly and accurately.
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