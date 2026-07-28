import ContactCTA from "../components/home/ContactCTA";

function Contact() {
  return (
    <div className="min-h-screen bg-slate-100 py-20">

      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-10 shadow-xl">

        <h1 className="mb-8 text-center text-4xl font-bold">
          Contact Us
        </h1>

        <form className="space-y-5">

          <input
            type="text"
            placeholder="Your Name"
            className="w-full rounded-xl border p-4"
          />

          <input
            type="email"
            placeholder="Email Address"
            className="w-full rounded-xl border p-4"
          />

          <input
            type="tel"
            placeholder="Phone Number"
            className="w-full rounded-xl border p-4"
          />

          <textarea
            rows="5"
            placeholder="Tell us about your project..."
            className="w-full rounded-xl border p-4"
          />

          <button
            className="w-full rounded-xl bg-orange-500 py-4 font-semibold text-white hover:bg-orange-600"
          >
            Send Message
          </button>

        </form>

      </div>

      <ContactCTA />

    </div>
  );
}

export default Contact;