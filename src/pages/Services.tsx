import ServicesPreview from "../components/home/ServicesPreview";
import ProcessTimeline from "../components/home/ProcessTimeline";
import ContactCTA from "../components/home/ContactCTA";

function Services() {
  return (
    <div className="bg-slate-100">
      <section className="bg-orange-500 py-20 text-white">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h1 className="mb-5 text-5xl font-bold">Our Services</h1>

          <p className="mx-auto max-w-3xl text-lg text-orange-50">
            From residential homes to commercial buildings, BuildWise provides
            complete construction planning, estimation and consultancy.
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
