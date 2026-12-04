"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
    ArrowUpRight,
    Code2,
    MapPin,
    MessageSquare,
    PenTool,
    Smartphone,
} from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const hCaptchaSiteKey = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
const web3FormsAccessKey =
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ||
    "88e57f5e-615d-45a0-89db-0c2f9aac8c07";
// Block links, scripts, and HTML before sending form content.
const blockedContactContentPattern =
    /(<\s*\/?\s*script\b|<\/?[a-z][\s\S]*>|javascript\s*:|data\s*:|vbscript\s*:|https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(?:\/|\b))/i;
const blockedEmailContentPattern =
    /(<\s*\/?\s*script\b|<\/?[a-z][\s\S]*>|javascript\s*:|data\s*:|vbscript\s*:|https?:\/\/|www\.)/i;
const validNamePattern = /^[\p{L}\s-]*$/u;
const validEmailInputPattern = /^[a-z0-9@.-]*$/i;

type ContactFormField = "name" | "email" | "message";

const contactServices = [
    {
        icon: PenTool,
        title: "Product & UX design",
        copy: "Flows, interfaces and visual systems that feel clear.",
    },
    {
        icon: Code2,
        title: "Full-stack builds",
        copy: "Next.js, React and Supabase, from first sketch to launch.",
    },
    {
        icon: Smartphone,
        title: "Responsive & accessible",
        copy: "Mobile-first layouts with careful interaction states.",
    },
    {
        icon: MapPin,
        title: "Barbados / Remote",
        copy: "Working with people on the island and further afield.",
    },
];

// The normal hCaptcha checkbox is about 303px wide; switch to the compact one when the form is narrower.
const hCaptchaNormalWidth = 304;

export function ContactSection() {
    const hCaptchaRef = useRef<HCaptcha>(null);
    const hCaptchaWrapperRef = useRef<HTMLDivElement>(null);
    const [hCaptchaSize, setHCaptchaSize] = useState<"normal" | "compact">(
        "normal",
    );
    const [contactFormStatus, setContactFormStatus] = useState<
        | "idle"
        | "submitting"
        | "success"
        | "error"
        | "captcha"
        | "blocked"
        | "name"
        | "email"
    >("idle");
    const [hCaptchaToken, setHCaptchaToken] = useState("");

    useEffect(() => {
        const wrapper = hCaptchaWrapperRef.current;
        if (!wrapper) return;

        const observer = new ResizeObserver(([entry]) => {
            setHCaptchaSize(
                entry.contentRect.width < hCaptchaNormalWidth
                    ? "compact"
                    : "normal",
            );
        });
        observer.observe(wrapper);

        return () => observer.disconnect();
    }, []);
    const [contactForm, setContactForm] = useState({
        name: "",
        email: "",
        message: "",
    });

    const hasBlockedContactContent = (
        value: string,
        field: ContactFormField = "message",
    ) =>
        field === "email"
            ? blockedEmailContentPattern.test(value)
            : blockedContactContentPattern.test(value);

    const isValidContactName = (value: string) => validNamePattern.test(value);

    const isValidEmailInput = (value: string) =>
        validEmailInputPattern.test(value);

    // Reject invalid field content before it reaches form state.
    const updateContactFormField = (
        field: ContactFormField,
        value: string,
    ) => {
        if (field === "name" && !isValidContactName(value)) {
            setContactFormStatus("name");
            return;
        }

        if (field === "email" && !isValidEmailInput(value)) {
            setContactFormStatus("email");
            return;
        }

        if (hasBlockedContactContent(value, field)) {
            setContactFormStatus("blocked");
            return;
        }

        setContactForm((current) => ({
            ...current,
            [field]: value,
        }));
        setContactFormStatus("idle");
    };

    const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        // Re-check validation before sending anything to Web3Forms.
        const hasInvalidName = !isValidContactName(contactForm.name);
        const hasInvalidEmail = !isValidEmailInput(contactForm.email);
        const hasBlockedContent =
            hasBlockedContactContent(contactForm.name, "name") ||
            hasBlockedContactContent(contactForm.email, "email") ||
            hasBlockedContactContent(contactForm.message, "message");

        if (!web3FormsAccessKey) {
            setContactFormStatus("error");
            return;
        }

        if (hasInvalidName) {
            setContactFormStatus("name");
            return;
        }

        if (hasInvalidEmail) {
            setContactFormStatus("email");
            return;
        }

        if (hasBlockedContent) {
            setContactFormStatus("blocked");
            return;
        }

        if (!hCaptchaToken) {
            setContactFormStatus("captcha");
            return;
        }

        setContactFormStatus("submitting");

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    access_key: web3FormsAccessKey,
                    subject: "Project inquiry from " + contactForm.name,
                    from_name: "Portfolio Contact Form",
                    name: contactForm.name,
                    email: contactForm.email,
                    message: contactForm.message,
                    "h-captcha-response": hCaptchaToken,
                    botcheck: "",
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                hCaptchaRef.current?.resetCaptcha();
                setHCaptchaToken("");
                setContactFormStatus("error");
                return;
            }

            hCaptchaRef.current?.resetCaptcha();
            setHCaptchaToken("");
            setContactFormStatus("success");
            setContactForm({
                name: "",
                email: "",
                message: "",
            });
        } catch {
            hCaptchaRef.current?.resetCaptcha();
            setHCaptchaToken("");
            setContactFormStatus("error");
        }
    };

    return (
        <section
            id="contact"
            className="relative z-20 mx-auto w-full max-w-7xl overflow-hidden bg-zinc-50 px-0 pb-14 pt-4 md:px-8 md:pb-20 lg:px-12"
        >
            <SectionHeader number={3} title="Contact" meta="Let's build" />

            <div className="grid overflow-hidden border-y border-dashed border-zinc-950/10 lg:grid-cols-[minmax(0,1fr)_24rem]">
                <aside className="border-b border-dashed border-zinc-950/10 p-5 sm:p-6 lg:border-b-0 lg:border-r lg:p-8">
                    <div className="max-w-xl">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
                            Start a project
                        </p>

                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 md:text-4xl">
                            Have an idea that needs a sharper interface?
                        </h2>

                        <p className="mt-4 text-sm leading-6 text-zinc-600">
                            Send the details and I&apos;ll get your message directly
                            in my inbox.
                        </p>
                    </div>

                    <ul className="mt-10 grid gap-3 sm:grid-cols-2">
                        {contactServices.map(({ icon: Icon, title, copy }) => (
                            <li
                                key={title}
                                className="rounded-xl border border-zinc-950/10 bg-white p-4"
                            >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-700">
                                    <Icon size={15} />
                                </span>
                                <p className="mt-3 text-sm font-semibold text-zinc-950">
                                    {title}
                                </p>
                                <p className="mt-1 text-sm leading-6 text-zinc-500">
                                    {copy}
                                </p>
                            </li>
                        ))}
                    </ul>
                </aside>

                <aside className="p-5 sm:p-6 lg:p-8">
                    <form onSubmit={handleContactSubmit} className="grid gap-4">
                        <div className="flex items-center gap-3 text-sm font-semibold text-zinc-950">
                            <MessageSquare
                                size={16}
                                className="text-emerald-700"
                            />
                            Send me a message
                        </div>

                        <label className="grid gap-2 text-sm font-medium text-zinc-700">
                            Name
                            <input
                                type="text"
                                name="name"
                                value={contactForm.name}
                                onChange={(event) => {
                                    updateContactFormField(
                                        "name",
                                        event.target.value,
                                    );
                                }}
                                required
                                autoComplete="name"
                                className="h-12 rounded-lg border border-dashed border-zinc-950/10 bg-zinc-950/[0.015] px-4 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-emerald-500/40 focus:bg-emerald-400/[0.03]"
                                placeholder="Your name"
                            />
                        </label>

                        <label className="grid gap-2 text-sm font-medium text-zinc-700">
                            Email
                            <input
                                type="email"
                                name="email"
                                value={contactForm.email}
                                onChange={(event) => {
                                    updateContactFormField(
                                        "email",
                                        event.target.value,
                                    );
                                }}
                                required
                                autoComplete="email"
                                className="h-12 rounded-lg border border-dashed border-zinc-950/10 bg-zinc-950/[0.015] px-4 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-emerald-500/40 focus:bg-emerald-400/[0.03]"
                                placeholder="you@example.com"
                            />
                        </label>

                        <label className="grid gap-2 text-sm font-medium text-zinc-700">
                            What are we building?
                            <textarea
                                name="message"
                                value={contactForm.message}
                                onChange={(event) => {
                                    updateContactFormField(
                                        "message",
                                        event.target.value,
                                    );
                                }}
                                required
                                rows={6}
                                className="resize-none rounded-lg border border-dashed border-zinc-950/10 bg-zinc-950/[0.015] px-4 py-3 text-sm leading-6 text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-emerald-500/40 focus:bg-emerald-400/[0.03]"
                                placeholder="Share the idea, timeline, or what feels stuck."
                            />
                        </label>

                        <div
                            ref={hCaptchaWrapperRef}
                            className="max-w-full overflow-hidden"
                        >
                            <HCaptcha
                                ref={hCaptchaRef}
                                sitekey={hCaptchaSiteKey}
                                size={hCaptchaSize}
                                reCaptchaCompat={false}
                                theme="light"
                                onVerify={(token) => {
                                    setHCaptchaToken(token);
                                    setContactFormStatus("idle");
                                }}
                                onExpire={() => {
                                    setHCaptchaToken("");
                                }}
                                onError={() => {
                                    setHCaptchaToken("");
                                    setContactFormStatus("error");
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={contactFormStatus === "submitting"}
                            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-600"
                        >
                            {contactFormStatus === "submitting"
                                ? "Sending..."
                                : "Send message"}
                            <ArrowUpRight size={15} />
                        </button>

                        {contactFormStatus === "success" && (
                            <p className="text-xs font-medium text-emerald-700">
                                Message sent. I&apos;ll get back to you soon.
                            </p>
                        )}

                        {contactFormStatus === "error" && (
                            <p className="text-xs font-medium text-red-300">
                                Something went wrong. Please try again.
                            </p>
                        )}

                        {contactFormStatus === "captcha" && (
                            <p className="text-xs font-medium text-amber-800">
                                Please complete the captcha before sending.
                            </p>
                        )}

                        {contactFormStatus === "blocked" && (
                            <p className="text-xs font-medium text-amber-800">
                                Links and scripts are not allowed in this form.
                            </p>
                        )}

                        {contactFormStatus === "name" && (
                            <p className="text-xs font-medium text-amber-800">
                                Names can only include letters, spaces, and hyphens.
                            </p>
                        )}

                        {contactFormStatus === "email" && (
                            <p className="text-xs font-medium text-amber-800">
                                Email can only include letters, numbers, @, ., and -.
                            </p>
                        )}
                    </form>
                </aside>
            </div>
        </section>
    );
}
