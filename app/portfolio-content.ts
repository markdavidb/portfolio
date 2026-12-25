export const portfolioContent = {
  name: "Mark David Boyko",
  role: "Software Engineer",
  description:
    "I build Windows applications in C# and .NET and connect software with hardware.",
  background:
    "I started in infrastructure and Linux operations. Today, I work on system integration and data processing, with a focus on testing and maintainable code.",
  education:
    "I hold a B.Sc. in Computer Science from Holon Institute of Technology.",
  github: "https://github.com/markdavidb",
  linkedin: "https://www.linkedin.com/in/markdavidb/",
};

export const featuredProject = {
  name: "Sefer Tipulim",
  url: "https://www.sefertipulim.com/",
  description:
    "I built a digital service log for Israeli drivers. For each car, you can search past repairs, store receipts and insurance documents, and set reminders for upcoming maintenance.",
};

const pensionRoute = {
  name: "Pension Route",
  url: `${portfolioContent.github}/Pension-Route`,
  description:
    "I built this Python desktop tool to practice web scraping. Select an Israeli pension provider to see which of its investment tracks has the highest year-to-date return.",
};

export const projects = [featuredProject, pensionRoute];

export const approvedAnswers: Record<string, string> = {
  owner: `This is ${portfolioContent.name}’s portfolio.`,
  role: `${portfolioContent.name} is a ${portfolioContent.role}.`,
  focus: portfolioContent.description,
  background: portfolioContent.background,
  education: portfolioContent.education,
  seferTipulim: `${featuredProject.name}: ${featuredProject.description} ${featuredProject.url}`,
  pensionRoute: `${pensionRoute.name}: ${pensionRoute.description} ${pensionRoute.url}`,
  contact: `Connect on LinkedIn at ${portfolioContent.linkedin}`,
};
