export type Prospect = {
  id: string;
  name: string;
  category: string;
  location: string;
  observation: string;
  source: "sample" | "manual";
};

export const samples: Prospect[] = [
  {
    id: "sample-northstar",
    name: "Northstar Coffee",
    category: "Cafés",
    location: "Cape Town",
    observation:
      "Explore how a clear online menu and a simple enquiry page could support an independent café.",
    source: "sample",
  },
  {
    id: "sample-studio",
    name: "Form & Field Studio",
    category: "Creative services",
    location: "Cape Town",
    observation:
      "Consider a portfolio that connects completed projects with a clear consultation request.",
    source: "sample",
  },
  {
    id: "sample-repair",
    name: "Neighbourhood Repairs",
    category: "Home services",
    location: "Johannesburg",
    observation:
      "Explore how service descriptions and an enquiry form could help people explain what needs fixing.",
    source: "sample",
  },
  {
    id: "sample-bloom",
    name: "Sunday Bloom",
    category: "Retail",
    location: "Cape Town",
    observation:
      "Consider a seasonal collection page with a straightforward way to enquire about custom orders.",
    source: "sample",
  },
  {
    id: "sample-movement",
    name: "Good Movement Studio",
    category: "Wellness",
    location: "Johannesburg",
    observation:
      "Explore how a class timetable and beginner information could make a first visit easier.",
    source: "sample",
  },
  {
    id: "sample-table",
    name: "The Gathered Table",
    category: "Cafés",
    location: "Durban",
    observation:
      "Consider a mobile-friendly menu and clear information about group enquiries.",
    source: "sample",
  },
];

export function introduction(prospect: Prospect) {
  return `Hello ${prospect.name} team,\n\nI’m [your name], and I help businesses with [your service].\n\n[Add a specific, verified observation about this business and how you could help.]\n\nWould a brief conversation be useful? I’d be happy to share an idea.\n\nBest,\n[your name]`;
}

export function csvCell(value: string) {
  // Keep user-entered spreadsheet formulas as literal text.
  const safe = /^[\s]*[=+@-]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
