export default function QuizBanner({
  target,
  score,
  attempts,
  feedback,
  onSkip,
  onHint,
  onExit,
}) {
  if (!target) return null;

  return (
    <div className="quiz-banner">
      <div className="quiz-question">
        <span>
          Blind Map Quiz • Score: {score}/{attempts}
        </span>
        <strong>Locate: {target.quizLabel || target.name}</strong>
      </div>

      {feedback && (
        <span className={`quiz-feedback ${feedback.type}`}>{feedback.text}</span>
      )}

      <div className="quiz-actions">
        <button className="quiz-btn" onClick={onHint}>
          Hint
        </button>
        <button className="quiz-btn" onClick={onSkip}>
          Skip
        </button>
        <button className="quiz-btn" onClick={onExit}>
          Exit Quiz
        </button>
      </div>
    </div>
  );
}
