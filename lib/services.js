export const services = [
  {
    code: "exterior_reset",
    title: "Exterior detailing",
    photo: "/exterior.webp",
    alt: "Water beading across a black Porsche hood and headlight",
    description: "A gentle hand wash, clean wheels and tires, and streak-free glass. We match the wash process to your paint and existing protection."
  },
  {
    code: "interior_focus",
    title: "Interior detailing",
    photo: "/interior.webp",
    alt: "Clean leather steering wheel and dashboard in a sports car",
    description: "A thorough vacuum and a careful clean of seats, trim, and glass. Tell us about stains, pet hair, or delicate materials when you book."
  },
  {
    code: "ceramic_consultation",
    title: "Ceramic coating",
    photo: "/coating.webp",
    alt: "Detailer applying ceramic protection to glossy black paint",
    description: "Start with a paint inspection. We’ll discuss surface prep, coating options, and curing time before quoting the work."
  }
];

export const bookableServices = [
  { code: "full_detail", title: "Full detail", description: "Interior and exterior detailing in one visit." },
  ...services
];

export const serviceCities = ["Paradise Valley", "Scottsdale", "Phoenix"];
