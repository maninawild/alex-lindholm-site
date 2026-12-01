export type Testimonial = {
  name: string;
  role: string;
  age?: number;
  category: string;
  quote: string;
  featured?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    name: "Elizabeth Shishlakova",
    role: "Data Analyst | Startup Founder",
    category: "Startup Visa & Founder Advisory",
    quote:
      "I never regretted turning to Alex. I only regret not having done that sooner. Alex and the InspireXchange crew really know what they are doing. They understand the ecosystem, know which facilitators are realistic to work with, and helped us look for co-founders. Alex took the time to properly understand our situation and suggested options that made sense financially and matched our timeline.",
  },
  {
    name: "Alicja Rudawy",
    role: "Marketing Expert",
    age: 26,
    category: "Speaking",
    featured: true,
    quote:
      "It was really nice meeting you at the Build Night at Mollie. I really loved the talk we had about ADHD. Your presentation was really inspiring.",
  },
  {
    name: "Brian Winkel",
    role: "Founder & Advertising Specialist",
    category: "Speaking",
    quote:
      "Really enjoyed your talk at BuildNight. Thank you for your time!",
  },
  {
    name: "Robbin Jansen",
    role:
      "CPO at Future Ready / co-founder of DAY42",
    age: 25,
    category: "Speaking",
    quote:
      "Many thanks, Alex. It was nice to hear a story like yours from someone with an overflowing idea brain as well. Your 101 on building a start-up fits well with the stage most people in the room are in.",
  },
  {
    name: "Alexander",
    role: "Founder",
    age: 40,
    category: "Founder Advisory",
    quote:
      "Alex showed me opportunities around me that I had never taken seriously. He also helped me work through failures and learn from them.",
  },
  {
    name: "Valery",
    role: "Founder",
    age: 31,
    category: "Partnerships & Relocation",
    quote:
      "Alex helped us find the right partners for our relocation and office setup in the Netherlands, saving us thousands of euros in unnecessary expenses.",
  },
  {
    name: "Pooja",
    role: "Managing Partner",
    age: 43,
    category: "Consulting",
    quote:
      "Thanks for the consultation. Our team wasn’t aware of these opportunities and shortcuts.",
  },
  {
    name: "Katerina Sviridova",
    role: "Founder",
    category: "Startup Visa Advisory",
    quote:
      "Alex, I’m very grateful for our conversation. It gave me a much broader understanding of the options, and I realized I had a somewhat mistaken idea of how startup applications should be approached. I’m very grateful for both your professional support and the human side of your help. Thank you so much.",
  },
];
