import { portfolioContent as profile } from "../portfolio-content";

export default function Hero() {
  return (
    <div className="intro">
      <p className="greeting">{profile.role}</p>
      <h1>
        Mark David
        <br />
        Boyko<span>.</span>
      </h1>
      <p className="description">{profile.description}</p>
    </div>
  );
}
