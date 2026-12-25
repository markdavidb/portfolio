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
};

export const approvedAnswers: Record<string, string> = {
  owner: `This is ${portfolioContent.name}’s portfolio.`,
  role: `${portfolioContent.name} is a ${portfolioContent.role}.`,
  focus: portfolioContent.description,
  background: portfolioContent.background,
  education: portfolioContent.education,
  contact: `Connect on LinkedIn at ${portfolioContent.linkedin}`,
};
