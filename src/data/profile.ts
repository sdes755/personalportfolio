import type { Social } from "./types"

export const profile = {
  name: "Sahan De Silva",
  role: "Graduate Software Engineer",
  location: "Auckland, New Zealand",
  employer: "Orion Health",
  email: "ksahan.des@gmail.com",
  github: "https://github.com/sdes755",
  linkedin: "https://www.linkedin.com/in/sahan-de-silva-b641a02b8/",
  resume: "/SahanDeSilvaResume.pdf",
} as const

export const socials: Social[] = [
  { label: "GitHub", href: profile.github, external: true },
  { label: "LinkedIn", href: profile.linkedin, external: true },
  { label: "Email", href: `mailto:${profile.email}` },
  { label: "Résumé", href: profile.resume, external: true },
]
