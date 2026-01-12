import "../styles/Board.css";

export default function Board({ size, children }) {
  return <div className={`board ${size > 16 ? "large" : ""}`}>{children}</div>;
}
