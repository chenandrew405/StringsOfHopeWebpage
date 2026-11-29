export const pages = [
  {
    path: "/",
    label: "Home",
    title: "Strings of Hope — Small strings. Big possibilities.",
    description:
      "Small strings. Big possibilities. Strings of Hope brings young children together through string instruments, caring mentorship, and the joy of making music.",
  },
  {
    path: "/about",
    label: "About",
    title: "About us — Strings of Hope",
    description:
      "Get to know Strings of Hope, our welcoming approach to learning, and the string instruments that bring our community together.",
  },
  {
    path: "/schedule",
    label: "Schedule",
    title: "Schedule — Strings of Hope",
    description:
      "Explore upcoming Strings of Hope lessons, performances, and community events. View event details and add them to your calendar.",
  },
  {
    path: "/gallery",
    label: "Gallery",
    title: "Gallery — Strings of Hope",
    description:
      "See moments of music, mentorship, and shared joy from the Strings of Hope community.",
  },
];

export function getPage(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return pages.find((page) => page.path === path);
}
