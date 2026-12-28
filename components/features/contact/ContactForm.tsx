"use client";

import { type FormEvent, useState } from "react";

import { Arrive } from "@/components/shared/Arrive";
import { FIELD } from "@/components/shared/field";
import { GithubIcon, InstagramIcon, XIcon } from "@/components/shared/SocialIcons";
import { GITHUB, INSTAGRAM, X } from "@/lib/content/socials";
import { cn } from "@/lib/utils";

/** Meant to be public. The messages go to Lamar's inbox through web3forms.com. */
const FORM_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "88e57f5e-615d-45a0-89db-0c2f9aac8c07";

// Links, scripts and HTML are turned away before anything is sent.
const BLOCKED =
    /(<\s*\/?\s*script\b|<\/?[a-z][\s\S]*>|javascript\s*:|data\s*:|vbscript\s*:|https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(?:\/|\b))/i;
const NAME = /^[\p{L}\p{M}\s.'\u2019-]+$/u;
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

const NOTES = {
    sent: "Message sent. I\u2019ll get back to you soon.",
    failed: "That didn\u2019t send. Please try again.",
    empty: "Write a few words about it first.",
    blocked: "Links can\u2019t be sent from here. Please take them out.",
    name: "Names can only have letters, spaces, hyphens and apostrophes.",
    email: "That email address doesn\u2019t look right.",
};

const SOCIALS = [
    { href: INSTAGRAM, label: "Instagram", icon: <InstagramIcon className="size-5.5" /> },
    { href: X, label: "X", icon: <XIcon className="size-5" /> },
    { href: GITHUB, label: "GitHub", icon: <GithubIcon className="size-5.5" /> },
];

/** The contact form from the earlier site, with Lamar's other pages under its button. */
export function ContactForm({ className }: { className?: string }) {
    const [isSending, setIsSending] = useState(false);
    const [note, setNote] = useState<keyof typeof NOTES>();

    const send = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSending) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        const [name, email, message] = ["name", "email", "message"].map((field) => String(data.get(field) ?? "").trim());

        if (!NAME.test(name)) return setNote("name");
        if (!EMAIL.test(email)) return setNote("email");
        if (!message) return setNote("empty");
        if (BLOCKED.test(message)) return setNote("blocked");

        setIsSending(true);
        setNote(undefined);
        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({
                    access_key: FORM_KEY,
                    subject: `Project inquiry from ${name}`,
                    from_name: "Portfolio Contact Form",
                    name,
                    email,
                    message,
                    botcheck: data.has("botcheck") ? "on" : "",
                }),
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error("Not accepted");
            form.reset();
            setNote("sent");
        } catch {
            // What was written stays, so it can be sent again.
            setNote("failed");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <form
            onSubmit={send}
            onChange={() => setNote(undefined)}
            className={cn("@container grid max-w-text gap-4", className)}
        >
            <Arrive className="grid gap-4 @md:grid-cols-2">
                <label className="grid gap-1.5 font-medium">
                    Name
                    <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={cn(FIELD, "h-12 font-normal")} />
                </label>
                <label className="grid gap-1.5 font-medium">
                    Email
                    <input
                        type="email"
                        name="email"
                        required
                        maxLength={200}
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={cn(FIELD, "h-12 font-normal")}
                    />
                </label>
            </Arrive>
            <Arrive>
                <label className="grid gap-1.5 font-medium">
                    What are we building?
                    <textarea
                        name="message"
                        required
                        rows={5}
                        maxLength={5000}
                        placeholder="Share the idea, timeline, or what feels stuck."
                        className={cn(FIELD, "resize-none py-3 font-normal leading-normal")}
                    />
                </label>
            </Arrive>

            {/* Nobody sees this, but programs that fill in every box do, and web3forms.com turns those away. */}
            <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <Arrive className="flex">
                <button
                    type="submit"
                    disabled={isSending}
                    className="focus-ring inline-flex h-12 cursor-pointer items-center rounded-button bg-[linear-gradient(120deg,var(--color-pond),var(--color-deep))] px-6 font-medium leading-none text-foam transition-[scale,opacity] duration-200 ease-out active:scale-97 disabled:cursor-default disabled:opacity-60"
                >
                    {isSending ? "Sending\u2026" : "Send message"}
                </button>
            </Arrive>
            {/* Always here, so that a screen reader hears it when it fills. */}
            <div
                role="status"
                className={cn(
                    "grid font-medium transition-[grid-template-rows,margin] duration-300 ease-(--ease-water) motion-reduce:transition-none",
                    note ? "grid-rows-[1fr]" : "-mt-4 grid-rows-[0fr]",
                    note === "sent" ? "text-deep" : "text-[#a8402c]",
                )}
            >
                {note && (
                    <p key={note} className="min-h-0 overflow-hidden transition-opacity duration-300 ease-out starting:opacity-0">
                        {NOTES[note]}
                    </p>
                )}
            </div>
            {/* Pulled left, so the first icon lines up with the button and not its own empty edge. */}
            <Arrive className="-ml-2.5 flex items-center gap-1">
                {SOCIALS.map(({ href, label, icon }) => (
                    <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={label}
                        className="focus-ring grid size-11 place-items-center rounded-field text-pond transition-colors duration-200 ease-out hover:text-deep"
                    >
                        {icon}
                    </a>
                ))}
            </Arrive>
        </form>
    );
}
