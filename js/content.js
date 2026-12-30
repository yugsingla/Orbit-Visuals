// All the text, links and videos on the site. Edit this file to update the content.

export const profile = {
  name: "Yug Singla",
  brand: "Orbit Visuals",
  email: "orbitvisualsofficial@gmail.com",
  location: "Remote, worldwide",
  availability: "Open to freelance",
  photo: "images/portrait.webp",
  // Opens when a visitor presses the space bar.
  showreel: "https://www.youtube.com/watch?v=bd_4UhUQrDg",
  // Every entry here is listed in the contact section.
  socials: [{ label: "Instagram", href: "https://www.instagram.com/orbit_visuals_official/" }],
};

export const hero = {
  role: "Video editor & motion designer",
  // The faint line at the bottom of the first screen.
  scroll: "Scroll, the good part is next",
};

// Shown in the hero clip strip and in "My best projects". Use any YouTube link.
export const projects = [
  { id: "01", title: "Brand Video", video: "https://www.youtube.com/watch?v=5wyuVaV00F8" },
  { id: "02", title: "Vox Animation", video: "https://www.youtube.com/watch?v=aBII2gDUi4k" },
  { id: "03", title: "Motion Graphics", video: "https://www.youtube.com/watch?v=c_RBCUPysRA" },
  { id: "04", title: "Talking Head", video: "https://www.youtube.com/watch?v=gZQYqcoQbek" },
];

export const stages = [
  { title: "Assembly", text: "Every clip watched, selects pulled, story found in the footage." },
  { title: "Rough cut", text: "Structure and pacing first. Nothing polished yet." },
  { title: "Fine cut", text: "Rhythm, trims, motion graphics and sound design." },
  { title: "Grade and mix", text: "Color that looks right and sound that sits right." },
  { title: "Deliver", text: "Final files exported in the formats you need." },
];

export const grading = {
  title: "Log to final",
  text: "Footage is shot in log to protect highlights and shadow detail. I start with a colour space transform to Rec.709, then balance exposure and white point. Next comes contrast and tonal shaping with curves, followed by secondary corrections that isolate foliage, sky and skin for targeted hue and saturation control. Final refinements ensure consistent, natural skin tones. Drag the divider to compare log and final.",
  before: "images/grade-log.webp",
  after: "images/grade-final.webp",
};

export const about = {
  title: "I make stories move.",
  // Words between ** and ** are highlighted.
  paragraphs: [
    "I'm **Yug Singla**, a professional video editor, visual storyteller and creative director with **2 years of experience**.",
    "My journey began with music and lyrical videos, where I specialised in editing and motion graphics. Since then I've grown into sound design, color grading, storytelling, composition, cinematography, art direction, 3D animation and more.",
    "I take on **freelance work**: brand films, product launches, **motion graphics, music videos and other creative projects**. I just love making art pieces. This work has taught me a lot about social media, branding, audience psychology, and how to make content that genuinely connects with people.",
    "You're investing your time and money, so you should know who you're working with. I want you to feel you're in good hands. Let's work together to tell your story in a way people remember.",
  ],
  stats: [
    { label: "Editing", value: "2 years" },
    { label: "Edits for", value: "creators and brands" },
    { label: "To freelance", value: "Open" },
  ],
  tools: ["Premiere Pro", "DaVinci Resolve", "After Effects", "Photoshop"],
};

export const contact = {
  title: "Let's talk about your next project.",
  text: "Have a project, an idea, or simply want to connect? I'd love to hear what you're working on. Whether it's video editing, motion graphics, or a brand film, let's build something meaningful together.",
  responseTime: "Within 24 hours",
  footer: "Video editing & motion design",
  emailSubject: "New Project Inquiry",
  emailBody: "Hi Yug,\n\nI came across your portfolio and would love to discuss a project.",
};
