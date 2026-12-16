import ServicesPreview from "../components/home/ServicesPreview";
import ProcessTimeline from "../components/home/ProcessTimeline";
import ContactCTA from "../components/home/ContactCTA";

function Services() {
  return (
    <div className="bg-bw-canvas">
      <section className="border-b border-[#2e2c29] bg-[#181715] py-20 text-[#faf9f5]">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-[#e8a55a]">
            Capabilities &amp; Scope
          </span>
          <h1 className="mt-3 font-display text-5xl font-normal md:text-6xl">
            Our Services
          </h1>

          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-[#a09d96]">
            From residential residences to commercial hubs, BuildWise pairs
            structured engineering consultancy with transparent BOQ budgeting.
          </p>
        </div>
      </section>

      <ServicesPreview detailed />
      <ProcessTimeline />
      <ContactCTA />
    </div>
  );
}

export default Services;
