import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useState } from "react";
import ParticleButton, { type ParticleButtonStatus } from "@/components/kokonutui/particle-button";
import { Section } from "@/components/layout/Section";
import { profile } from "@/data/profile";
import { ApiError, sendContact } from "@/lib/api";
import { cn } from "@/lib/utils";

type Fields = "name" | "email" | "message";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-base outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-phase-c focus-visible:ring-2 focus-visible:ring-phase-c/25 aria-invalid:border-phase-b";

/**
 * Contact form. Posts to the Express API, which stores the message in
 * SQLite. The Kokonut UI particle button shows sending, sent (with a
 * particle burst), and failed states; field errors from the server show
 * under each input.
 */
export function ContactSection() {
  const [status, setStatus] = useState<ParticleButtonStatus>("idle");
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending") return;
    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus("pending");
    setErrors({});
    setNotice(null);
    try {
      await sendContact({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        message: String(data.get("message") ?? ""),
        company: String(data.get("company") ?? ""),
      });
      setStatus("success");
      setNotice({ tone: "ok", text: "Message sent. I'll reply by email within a few days." });
      form.reset();
      setTimeout(() => setStatus("idle"), 2200);
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError("The message wasn't sent. Try again.");
      setErrors((e.fields ?? {}) as Partial<Record<Fields, string>>);
      setNotice({ tone: "error", text: e.message });
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3200);
    }
  }

  const field = (name: Fields) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <Section
      id="contact"
      lede="Have electrical engineering or data science work in mind, or want to talk about a project? Send a note and it lands in my inbox."
      title="Contact"
    >
      <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-16">
        <div className="space-y-6">
          <p className="prose-serif text-lg text-muted-foreground">
            You can also email me at{" "}
            <a className="font-semibold text-foreground underline decoration-phase-c decoration-2 underline-offset-4" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            .
          </p>
          <ul className="space-y-2 text-sm font-semibold">
            {[
              ["LinkedIn", profile.links.linkedin],
              ["GitHub", profile.links.github],
              ["Kaggle", profile.links.kaggle],
              ["Résumé (PDF)", profile.links.resume],
            ].map(([label, href]) => (
              <li key={label}>
                <a className="underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-phase-c" href={href} rel="noreferrer" target="_blank">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form className="space-y-5" noValidate onSubmit={onSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold" htmlFor="name">
              Name
              <input autoComplete="name" className={inputClass} id="name" maxLength={100} name="name" required {...field("name")} />
              <FieldError id="name-error" text={errors.name} />
            </label>
            <label className="block text-sm font-semibold" htmlFor="email">
              Email
              <input autoComplete="email" className={inputClass} id="email" inputMode="email" maxLength={200} name="email" required type="email" {...field("email")} />
              <FieldError id="email-error" text={errors.email} />
            </label>
          </div>
          <label className="block text-sm font-semibold" htmlFor="message">
            Message
            <textarea className={cn(inputClass, "min-h-36 resize-y")} id="message" maxLength={5000} name="message" placeholder="What are you working on?" required rows={5} {...field("message")} />
            <FieldError id="message-error" text={errors.message} />
          </label>

          {/* Honeypot: hidden from people and screen readers, bots fill it in. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
            <label htmlFor="company">Company</label>
            <input autoComplete="off" id="company" name="company" tabIndex={-1} />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <ParticleButton
              className="h-11 min-w-40 rounded-xl px-6 text-base"
              errorLabel="Not sent"
              pendingLabel="Sending"
              status={status}
              successLabel="Sent"
              type="submit"
            >
              Send message
            </ParticleButton>
            <AnimatePresence mode="wait">
              {notice ? (
                <motion.p
                  animate={{ opacity: 1, x: 0 }}
                  className={cn("text-sm", notice.tone === "error" ? "text-phase-b" : "text-muted-foreground")}
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0, x: -6 }}
                  key={notice.text}
                  role={notice.tone === "error" ? "alert" : "status"}
                >
                  {notice.text}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
        </form>
      </div>
    </Section>
  );
}

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <span className="mt-1.5 block text-sm font-normal text-phase-b" id={id}>
      {text}
    </span>
  );
}
