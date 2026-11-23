// "Meet the team" on /about/. Real people only, with their consent to appear on the website.
// Photos: put the originals in team_photos/<slug>.jpg (or .png/.webp), then run `npm run images` –
// it crops them square around the face and writes public/images/team/<slug>.webp (+ -400.webp).
// The section is hidden while this list is empty.
//
// Example entry (format only):
//   { slug: "firstname-lastname", name: "Firstname Lastname", role: "General Manager", bio: "One or two lines.", linkedin: "https://www.linkedin.com/in/…" },

export type TeamMember = {
  slug: string; // matches the photo file name in team_photos/
  name: string;
  role: string;
  bio?: string;
  linkedin?: string;
  /** screen-reader label for the LinkedIn icon (default: "<name> on LinkedIn") */
  linkedinLabel?: string;
};

// Names and roles from the client (23 Nov 2026). Mudassar Ahmed has no photo yet – a generic person avatar is shown.
export const team: TeamMember[] = [
  {
    slug: "mudassar-ahmed",
    name: "Mudassar Ahmed",
    role: "Managing Director",
    bio: "Leads Aldy Rent A Car and looks after our fleet, partners and the way we serve every customer.",
    // His own LinkedIn URL is not known yet → the company page for now (TODO: replace)
    linkedin: "https://www.linkedin.com/company/aldy-rent-a-car/",
    linkedinLabel: "Aldy Rent A Car on LinkedIn",
  },
  {
    slug: "atheef-jalaldeen",
    name: "Atheef Jalaldeen",
    role: "Operations Manager",
    bio: "Runs our day-to-day operations – bookings, car deliveries and collections, and support for customers on the road.",
    linkedin: "https://www.linkedin.com/in/mjmatheef/",
  },
];
