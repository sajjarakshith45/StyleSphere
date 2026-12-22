
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/styleQuiz.css";

const questions = [
  {
    question: "What best describes your everyday style?",
    options: [
      { label: "Clean and minimal", style: "Minimalist" },
      { label: "Relaxed and oversized", style: "Streetwear" },
      { label: "Smart and polished", style: "Smart Casual" },
      { label: "Bold and trendy", style: "Trendsetter" },
    ],
  },
  {
    question: "Which colors do you prefer?",
    options: [
      { label: "Black, white and beige", style: "Minimalist" },
      { label: "Black, grey and earthy tones", style: "Streetwear" },
      { label: "Navy, white and classic shades", style: "Smart Casual" },
      { label: "Bright colors and contrasts", style: "Trendsetter" },
    ],
  },
  {
    question: "What would you choose for a weekend outing?",
    options: [
      { label: "A simple tee and clean trousers", style: "Minimalist" },
      { label: "An oversized tee and sneakers", style: "Streetwear" },
      { label: "A shirt with tailored trousers", style: "Smart Casual" },
      { label: "A statement outfit that stands out", style: "Trendsetter" },
    ],
  },
  {
    question: "What matters most when buying clothes?",
    options: [
      { label: "Timelessness and simplicity", style: "Minimalist" },
      { label: "Comfort and individuality", style: "Streetwear" },
      { label: "Versatility and fit", style: "Smart Casual" },
      { label: "New trends and originality", style: "Trendsetter" },
    ],
  },
  {
    question: "Which footwear would you pick?",
    options: [
      { label: "Simple, classic sneakers", style: "Minimalist" },
      { label: "Chunky or high-top sneakers", style: "Streetwear" },
      { label: "Loafers or clean formal shoes", style: "Smart Casual" },
      { label: "Statement sneakers", style: "Trendsetter" },
    ],
  },
];

const styleDetails = {
  Minimalist: {
    subtitle: "Less, but better.",
    description:
      "You appreciate clean silhouettes, versatile basics and timeless colors. Build a wardrobe with pieces that work together effortlessly.",
    tips: ["Choose neutral colors", "Invest in quality basics", "Keep silhouettes clean"],
    search: "minimal",
  },
  Streetwear: {
    subtitle: "Comfort with an edge.",
    description:
      "Your style is relaxed, expressive and inspired by urban fashion. Oversized layers and standout sneakers are your go-to pieces.",
    tips: ["Experiment with layering", "Try relaxed fits", "Make sneakers a focal point"],
    search: "streetwear",
  },
  "Smart Casual": {
    subtitle: "Effortlessly put together.",
    description:
      "You balance comfort with sophistication. Versatile shirts, tailored trousers and simple layers help you look polished without trying too hard.",
    tips: ["Build around versatile shirts", "Try tailored trousers", "Mix casual and refined pieces"],
    search: "shirt",
  },
  Trendsetter: {
    subtitle: "Make your own rules.",
    description:
      "You enjoy experimenting with trends, colors and statement pieces. Your wardrobe is a way to show your personality.",
    tips: ["Try unexpected combinations", "Experiment with color", "Choose one statement piece"],
    search: "trendy",
  },
};

const StyleQuiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState("");

  const chooseAnswer = (style) => {
    const nextAnswers = [...answers];
    nextAnswers[currentQuestion] = style;
    setAnswers(nextAnswers);
  };

  const nextQuestion = () => {
    if (!answers[currentQuestion]) return;

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((current) => current + 1);
    } else {
      const scores = {};

      answers.forEach((style) => {
        scores[style] = (scores[style] || 0) + 1;
      });

      const highestScore = Math.max(...Object.values(scores));
      const winners = Object.keys(scores).filter(
        (style) => scores[style] === highestScore
      );

      // Resolve ties using the most recent answer among tied styles.
      const winner =
        [...answers].reverse().find((style) => winners.includes(style)) ||
        "Minimalist";

      setResult(winner);
    }
  };

  const previousQuestion = () => {
    if (result) {
      setResult("");
      return;
    }

    if (currentQuestion > 0) {
      setCurrentQuestion((current) => current - 1);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setResult("");
  };

  const progress = result
    ? 100
    : ((currentQuestion + 1) / questions.length) * 100;

  return (
    <main className="sdna-page">
      <section className="sdna-hero">
        <span className="sdna-eyebrow">YOUR STYLE, YOUR STORY</span>
        <h1>Discover Your <em>Style DNA</em></h1>
        <p>
          A few quick questions to discover the fashion style
          that feels most like you.
        </p>
      </section>

      <section className="sdna-card">
        <div className="sdna-progress-heading">
          <span>{result ? "YOUR RESULTS" : "STYLE DISCOVERY"}</span>
          <span>
            {result
              ? "Complete"
              : `${currentQuestion + 1} of ${questions.length}`}
          </span>
        </div>

        <div className="sdna-progress-track">
          <div
            className="sdna-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        {result ? (
          <div className="sdna-result">
            <div className="sdna-result-icon">
              <i className="bi bi-stars" aria-hidden="true" />
            </div>

            <p className="sdna-eyebrow">YOUR PERSONAL STYLE IS</p>
            <h2>{result}</h2>
            <h3>{styleDetails[result].subtitle}</h3>
            <p className="sdna-result-description">
              {styleDetails[result].description}
            </p>

            <div className="sdna-tips">
              <h4>Your style guide</h4>
              {styleDetails[result].tips.map((tip) => (
                <div className="sdna-tip" key={tip}>
                  <i className="bi bi-check-circle" aria-hidden="true" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>

            <div className="sdna-result-actions">
              <Link
                to={`/search?q=${encodeURIComponent(styleDetails[result].search)}`}
                className="sdna-primary-button"
              >
                Explore Your Style
                <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>

              <button
                type="button"
                className="sdna-secondary-button"
                onClick={restartQuiz}
              >
                Retake Quiz
              </button>
            </div>
          </div>
        ) : (
          <div className="sdna-question-area">
            <span className="sdna-question-number">
              QUESTION {String(currentQuestion + 1).padStart(2, "0")}
            </span>

            <h2>{questions[currentQuestion].question}</h2>
            <p className="sdna-select-hint">
              Choose the option that feels most like you.
            </p>

            <div className="sdna-options">
              {questions[currentQuestion].options.map((option, index) => (
                <button
                  type="button"
                  key={option.label}
                  className={`sdna-option ${
                    answers[currentQuestion] === option.style
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => chooseAnswer(option.style)}
                  aria-pressed={answers[currentQuestion] === option.style}
                >
                  <span className="sdna-option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span>{option.label}</span>

                  <i
                    className={`bi ${
                      answers[currentQuestion] === option.style
                        ? "bi-check-circle-fill"
                        : "bi-circle"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>

            <div className="sdna-navigation">
              <button
                type="button"
                className="sdna-secondary-button"
                onClick={previousQuestion}
                disabled={currentQuestion === 0}
              >
                Back
              </button>

              <button
                type="button"
                className="sdna-primary-button"
                onClick={nextQuestion}
                disabled={!answers[currentQuestion]}
              >
                {currentQuestion === questions.length - 1
                  ? "Reveal My Style"
                  : "Next Question"}
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="sdna-footer-note">
        No right or wrong answers. Just your kind of style.
      </p>
    </main>
  );
};

export default StyleQuiz;
