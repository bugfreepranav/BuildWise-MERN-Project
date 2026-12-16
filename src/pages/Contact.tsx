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
    <div className="bw-grid-paper min-h-screen bg-bw-canvas pt-16">
      <div className="mx-auto mb-16 max-w-2xl px-4">
        <div className="rounded-2xl border border-bw-border bg-bw-surface p-8 shadow-xs md:p-10">
          <div className="mb-8 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-bw-accent">
              Project Consultation
            </span>
            <h1 className="mt-2 font-display text-4xl font-normal text-bw-ink md:text-5xl">
              Contact Us
            </h1>
            <p className="mt-2 text-sm text-bw-muted">
              Share your footprint and project timeline for an engineering
              consult.
            </p>
          </div>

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
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {errors.name && (
                <p role="alert" className="mt-1.5 text-xs text-bw-danger">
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
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs text-bw-danger">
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
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 font-mono text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {errors.phone && (
                <p role="alert" className="mt-1.5 text-xs text-bw-danger">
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
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {errors.message && (
                <p role="alert" className="mt-1.5 text-xs text-bw-danger">
                  {errors.message.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-lg bg-[#cc5b2b] py-3.5 text-sm font-medium text-white transition hover:bg-[#b2491d] disabled:opacity-60"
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
