/** Name, contact and addresses, in one place so that they are easy to change. */
export const SITE = {
  name: "Autevo",
  /** For the website activation codes and the questions. */
  contactEmail: "zakarya.bouzid@ensia.edu.dz",
  /** The repository keeps its first name: installed copies look for their updates there. */
  releases: "https://github.com/Frosty-xx/AutoNex-releases/releases",
} as const;

export const mailto = (subject: string) => `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}`;
