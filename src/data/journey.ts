/**
 * Our journey: milestones along the road, in order from the start.
 * The topics are VERIFIED (taken from the team's achievements and projects), but the ORDER and the
 * dates are NOT confirmed yet: reorder the list and replace each `label` with a real date.
 * `next` marks the stretch of road that is still ahead.
 */
export interface JourneyStop {
  id: string;
  label: string;
  title: string;
  text: string;
  next?: boolean;
  /** Sign colour (HSL hue, 0-360). */
  hue: number;
}

export const journey: JourneyStop[] = [
  { id: "amplified", hue: 165, label: "Date to confirm", title: "Amplified Track", text: "Mentored, hands-on work on real sustainability projects." },
  { id: "dairy", hue: 200, label: "Date to confirm", title: "Dairy CV", text: "Computer vision for dairy livestock care and monitoring." },
  { id: "harvard", hue: 228, label: "Date to confirm", title: "Harvard collaboration", text: "Elephant conservation research with Harvard University." },
  { id: "dashboard", hue: 32, label: "Date to confirm", title: "Dashboard launch", text: "Campus dashboard launched at Kumaraguru Institutions." },
  { id: "projects", hue: 272, label: "Today", title: "15+ projects", text: "Across sustainability, livestock and livelihood." },
  { id: "next", hue: 215, label: "Ahead", title: "Next milestone", text: "To be added by the team.", next: true },
];
