/** The site's full address, which search engines and shared links need. */
export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://lamar.lol" : "http://localhost:3000");
