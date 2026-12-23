export const portfolioContent = {
  name: "David",
  status: "Coming soon",
  title: "My future portfolio.",
  description:
    "I’m building a place to share my projects and what I learn along the way.",
};

// Add approved public CV and portfolio facts here as they are published.
export const approvedAnswers: Record<string, string> = {
  owner: `This is ${portfolioContent.name}’s portfolio.`,
  portfolio_status: `The portfolio is ${portfolioContent.status.toLowerCase()}.`,
  portfolio_purpose: `${portfolioContent.name} says, “${portfolioContent.description}”`,
};
