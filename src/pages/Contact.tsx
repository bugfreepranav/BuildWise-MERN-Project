import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import ContactCTA from "../components/home/ContactCTA";
import { ApiError } from "../services/api";
import { inquiriesApi } from "../services/buildwiseApi";
import { contactSchema, type ContactFormValues } from "../utils/schemas";

function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    try {
      await inquiriesApi.submit(data);
      toast.success(
        `Thanks, ${data.name}! Your inquiry has been saved and our team will reach out.`
      );
      reset();
    } catch (err) {
      if (err instanceof ApiError && err.isUnavailable) {
        toast.info(
          "Inquiry validated, but the cloud API is offline right now. Please call or email us directly."
        );
        return;
      }
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Unable to send inquiry right now."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pt-20">
      <div className="mx-auto mb-20 max-w-3xl px-4">
        <div className="rounded-3xl bg-white p-10 shadow-xl">
          <h1 className="mb-8 text-center text-4xl font-bold text-slate-900">
            Contact Us
          </h1>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5"
          >
            <div>
              <label htmlFor="contact-name" className="sr-only">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                placeholder="Your Name"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              />
              {errors.name && (
                <p role="alert" className="mt-1.5 text-sm text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="sr-only">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                placeholder="Email Address"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-phone" className="sr-only">
                Phone Number
              </label>
              <input
                id="contact-phone"
                type="tel"
                placeholder="Phone Number"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              />
              {errors.phone && (
                <p role="alert" className="mt-1.5 text-sm text-red-600">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-message" className="sr-only">
                Project Details
              </label>
              <textarea
                id="contact-message"
                rows={5}
                placeholder="Tell us about your project..."
                aria-invalid={Boolean(errors.message)}
                {...register("message")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              />
              {errors.message && (
                <p role="alert" className="mt-1.5 text-sm text-red-600">
                  {errors.message.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-xl bg-orange-500 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
            >
              {isSubmitting ? "Sending Message..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>

      <ContactCTA to="/calculator" buttonLabel="Get Free Estimate" />
    </div>
  );
}

export default Contact;
