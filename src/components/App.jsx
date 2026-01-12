import { useMemo, useState } from "react";
import useData from "./useData";
import "../styles/App.css";
import Board from "./Board";
import Card from "./Card";

const difficulties = {
  easy: 4,
  medium: 8,
  hard: 16,
  expert: 32,
};

function App() {
  const [screenStage, setScreenStage] = useState(1);
  const [chosenDifficulty, setChosenDifficulty] = useState("expert");
  const [result, setResult] = useState({});
  const poolSize = difficulties[chosenDifficulty];
  const initialDeck = useMemo(
    () => Array.from({ length: poolSize }, (_, i) => i),
    [poolSize]
  );
  const data = useData(poolSize);

  function updateDifficulty(level) {
    setChosenDifficulty(level);
  }

  function setSelectionScreen() {
    setScreenStage(0);
  }

  function setGameScreen() {
    setScreenStage(1);
  }

  function setResultScreen() {
    setScreenStage(2);
  }

  function onGameOver(result) {
    setResult(result);
    setResultScreen();
  }

  switch (screenStage) {
    case 0:
      return (
        <Selection
          {...{
            updateDifficulty,
            chosenDifficulty,
            onGameStart: setGameScreen,
          }}
        />
      );
    case 1:
      return (
        <Game
          key={data.length}
          {...{
            initialDeck,
            data,
            onGameOver,
            onGoBack: setSelectionScreen,
          }}
        />
      );
    case 2:
      return (
        <Result
          {...{
            hasWon: result.hasWon,
            score: result.score,
            total: poolSize,
            onRestart: setSelectionScreen,
            onRetry: setGameScreen,
          }}
        />
      );
  }
}

function Selection({ updateDifficulty, chosenDifficulty, onGameStart }) {
  return (
    <div className="selection">
      <div className="title">
        <h1>Memory Game</h1>
        <div>
          <button onClick={onGameStart}>Play</button>
        </div>
      </div>
      <div className="difficulty">
        <h2>Difficulty</h2>
        <div className="options">
          {Object.keys(difficulties).map((level) => (
            <Difficulty
              key={level}
              level={level}
              isSelected={level === chosenDifficulty}
              onClick={updateDifficulty}
            />
          ))}
        </div>
      </div>
      <h2>How to play</h2>
      <ol>
        <div>1. Pick a card but don't pick it again</div>
        <div>2. Pick all cards!</div>
      </ol>
    </div>
  );
}

function Difficulty({ level, isSelected = false, onClick }) {
  return (
    <button
      className={isSelected ? "selected" : ""}
      onClick={() => {
        onClick(level);
      }}
    >
      {capitalizeFirst(level)}
    </button>
  );
}

function Result({ hasWon, score, total, onRestart, onRetry }) {
  return (
    <div className="result-screen">
      <h1>{hasWon ? "You won!" : "You lost!"}</h1>
      <h2>
        Final score: {score} / {total}
      </h2>
      <div className="options">
        <button onClick={onRestart}>Menu</button>
        <button onClick={onRetry}>{hasWon ? "Play" : "Try"} Again</button>
      </div>
    </div>
  );
}

function Game({ initialDeck, data, onGameOver, onGoBack }) {
  const [deck, setDeck] = useState(shuffle(initialDeck));
  const [picked, setPicked] = useState(() => new Set());
  const [renderCount, setRenderCount] = useState(0);
  const targetScore = deck.length;
  const score = picked.size;

  const [loadedImages, setLoadedImages] = useState(0);
  const loaded = loadedImages >= deck.length;

  return (
    <>
      {loaded || (
        <h1 key={loaded} className="loading">
          Loading...
        </h1>
      )}
      <div style={loaded ? {} : { display: "none" }} className="game-screen">
        <button className="back" onClick={onGoBack}>
          ← Go back
        </button>
        <span className="score">
          Your score: {score} / {targetScore}
        </span>
        <Board size={targetScore}>
          {deck.map((cardId) => (
            <Card
              key={"" + renderCount + cardId}
              cardId={cardId}
              onClick={pickCard}
            >
              <b>{data[cardId] && capitalizeFirst(data[cardId].name)}</b>
              {data[cardId] && (
                <img
                  src={data[cardId].sprite}
                  alt=""
                  onLoad={() => setLoadedImages((prev) => prev + 1)}
                />
              )}
            </Card>
          ))}
        </Board>
      </div>
    </>
  );

  function pickCard(cardId) {
    if (picked.has(cardId)) return onGameOver({ hasWon: false, score });
    if (score + 1 >= targetScore)
      return onGameOver({ hasWon: true, score: score + 1 });

    setPicked((prev) => {
      const next = new Set(prev);
      next.add(cardId);
      return next;
    });

    setDeck((prev) => shuffle(prev));
    setRenderCount((r) => r + 1);
  }
}

function shuffle(originalArray) {
  const array = [...originalArray];
  let currentIndex = array.length;

  while (currentIndex != 0) {
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array;
}

export default App;

function capitalizeFirst(string) {
  return string[0].toUpperCase() + string.slice(1);
}
