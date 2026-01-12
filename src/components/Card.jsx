export default function Card({ cardId, onClick, children }) {
  return (
    <button
      className="card"
      onClick={(e) => {
        e.currentTarget.blur();
        onClick(cardId);
      }}
    >
      {children}
    </button>
  );
}
