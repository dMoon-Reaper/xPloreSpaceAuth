import { useState, useEffect, useRef } from 'react';
import { Clock, Star, Sparkles, CheckCircle, XCircle, Rocket, Volume2 } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function QuizPage({ user, updateUser }) {
  const [question, setQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackTimer, setFeedbackTimer] = useState(5);
  const [canProceed, setCanProceed] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const speechSynthesisRef = useRef(null);

  useEffect(() => {
    loadQuestion();
  }, [user]);

  useEffect(() => {
    if (timeLeft > 0 && !answerSubmitted && !showFeedback && showOptions) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !answerSubmitted && selectedOption) {
      handleSubmit();
    }
  }, [timeLeft, answerSubmitted, showFeedback, showOptions]);

  // Feedback timer - count down 5 seconds
  useEffect(() => {
    if (showFeedback && feedbackTimer > 0) {
      const timer = setTimeout(() => {
        setFeedbackTimer(feedbackTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (showFeedback && feedbackTimer === 0) {
      setCanProceed(true);
    }
  }, [showFeedback, feedbackTimer]);

  const readQuestionAloud = (questionText) => {
    if ('speechSynthesis' in window) {
      setIsReading(true);
      setShowOptions(false);
      
      const utterance = new SpeechSynthesisUtterance(questionText);
      utterance.rate = 0.7; // Slower rate for question
      utterance.pitch = 1.1;
      utterance.volume = 1;
      
      utterance.onend = () => {
        setIsReading(false);
        // Read options after question
        readOptionsAloud();
      };
      
      utterance.onerror = () => {
        setIsReading(false);
        setShowOptions(true);
        setTimeLeft(30);
      };
      
      speechSynthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } else {
      setShowOptions(true);
      setTimeLeft(30);
    }
  };

  const readOptionsAloud = () => {
    if ('speechSynthesis' in window && question) {
      const optionsText = `Option A: ${question.option_a}. Option B: ${question.option_b}. Option C: ${question.option_c}. Option D: ${question.option_d}.`;
      
      const utterance = new SpeechSynthesisUtterance(optionsText);
      utterance.rate = 1.0; // Normal rate for options
      utterance.pitch = 1.1;
      utterance.volume = 1;
      
      utterance.onend = () => {
        setShowOptions(true);
        setTimeLeft(30);
      };
      
      utterance.onerror = () => {
        setShowOptions(true);
        setTimeLeft(30);
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      setShowOptions(true);
      setTimeLeft(30);
    }
  };

  const loadQuestion = async () => {
    setLoading(true);
    setShowFeedback(false);
    setFeedbackTimer(5);
    setCanProceed(false);
    setShowOptions(false);
    
    // Cancel any ongoing speech
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    try {
      const response = await axios.get(
        `${API}/quiz/question?userId=${user.id}&rank=${user.current_rank}&level=${user.current_level}`
      );
      setQuestion(response.data.question);
      setSelectedOption(null);
      setResult(null);
      setAnswerSubmitted(false);
      setShowFeedback(false);
      setLoading(false);
      
      // Read question aloud after loading
      setTimeout(() => {
        readQuestionAloud(response.data.question.question_text);
      }, 500);
    } catch (error) {
      console.error('Failed to load question:', error);
      setLoading(false);
      setShowOptions(true);
    }
  };

  const handleSubmit = async () => {
    if (!selectedOption || answerSubmitted) return;

    setAnswerSubmitted(true);

    try {
      const response = await axios.post(`${API}/quiz/submit`, {
        userId: user.id,
        questionId: question.id,
        selectedOption,
        timeTaken: 30 - timeLeft,
      });

      const data = response.data;
      setResult(data);
      setShowFeedback(true);
      setFeedbackTimer(5);
      setCanProceed(false);

      if (data.isCorrect && data.ospEarned > 0) {
        const updatedUser = {
          ...user,
          total_osp: user.total_osp + data.ospEarned,
          current_rank: data.nextRank !== undefined ? data.nextRank : user.current_rank,
          current_level: data.nextLevel !== undefined ? data.nextLevel : user.current_level,
        };
        updateUser(updatedUser);
      }
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const handleNext = () => {
    if (result?.isCorrect) {
      loadQuestion();
    } else {
      // For wrong answer, reset and show same question again
      setShowFeedback(false);
      setAnswerSubmitted(false);
      setSelectedOption(null);
      setFeedbackTimer(5);
      setCanProceed(false);
      setTimeLeft(30);
      setShowOptions(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#E8F4FF] to-[#F7F9FC] relative overflow-hidden">
        <Star className="absolute top-20 left-20 text-[#FFD166] opacity-40 animate-pulse" size={24} />
        <Star className="absolute top-40 right-32 text-[#6DCFF6] opacity-30 animate-pulse" size={20} />
        <Sparkles className="absolute bottom-32 left-1/4 text-[#F4976C] opacity-40 animate-pulse" size={28} />
        <div className="text-center relative z-10">
          <div className="text-6xl mb-4 animate-bounce">🚀</div>
          <p className="font-poppins text-xl text-[#1a1a2e]">Loading your next mission...</p>
        </div>
      </div>
    );
  }

  const getTimerColor = () => {
    if (timeLeft > 20) return '#06D6A0';
    if (timeLeft > 10) return '#FFD166';
    return '#FF6B9D';
  };

  return (
    <div 
      className="min-h-screen p-6 md:p-8 flex items-center justify-center relative overflow-hidden"
      style={{
        background: 'linear-gradient(to bottom right, #E8F4FF, #F7F9FC)',
      }}
    >
      {/* Enhanced Space Background */}
      <div 
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1756640837293-ec5b89d350ea?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwyfHxjaGlsZHJlbiUyMGFzdHJvbmF1dHN8ZW58MHx8fHwxNzYxNTU2ODYyfDA&ixlib=rb-4.1.0&q=85')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.08,
          filter: 'blur(2px)'
        }}
      />
      
      {/* Floating space elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-15">
        <div className="absolute top-10 right-20 text-6xl animate-float">👨‍🚀</div>
        <div className="absolute bottom-32 left-16 text-5xl animate-float-delayed">👩‍🚀</div>
        <div className="absolute top-1/3 left-10 text-7xl animate-float-slow">🪐</div>
        <div className="absolute bottom-20 right-1/4 text-6xl animate-float">🌟</div>
        <div className="absolute top-1/4 right-1/3 text-5xl animate-float-delayed">🚀</div>
        <div className="absolute bottom-1/3 right-10 text-5xl animate-float-slow">🌙</div>
        <div className="absolute top-1/2 left-1/3 text-4xl animate-float">⭐</div>
      </div>

      <div className="max-w-4xl w-full relative z-10">
        {/* Timer and Progress */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex justify-between items-center mb-6 flex-wrap gap-3"
        >
          <div className="bg-white rounded-full px-6 py-3 shadow-lg" data-testid="quiz-rank-level">
            <span className="font-inter text-sm text-[#6B7280]">
              Rank {user.current_rank} • Level {user.current_level}
            </span>
          </div>
          <div className="bg-white rounded-full px-4 py-2 shadow-lg" data-testid="quiz-osp-display">
            <span className="font-poppins font-bold text-lg text-[#FFD166]">
              ✨ {user.total_osp} OSP
            </span>
          </div>
          <div
            className="bg-white rounded-full px-6 py-3 shadow-lg flex items-center gap-2"
            style={{ borderColor: getTimerColor(), borderWidth: '3px' }}
            data-testid="quiz-timer"
          >
            <Clock size={20} style={{ color: getTimerColor() }} />
            <span className="font-poppins font-bold text-2xl" style={{ color: getTimerColor() }}>
              {timeLeft}s
            </span>
          </div>
        </motion.div>

        {/* Question Card */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl mb-6 relative" 
          data-testid="quiz-question-card"
        >
          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: isReading ? 360 : 0 }}
              transition={{ duration: 2, repeat: isReading ? Infinity : 0, ease: "linear" }}
              className="text-6xl mb-4"
            >
              🌟
            </motion.div>
            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="font-poppins font-bold text-2xl md:text-3xl text-[#1a1a2e] leading-tight" 
              data-testid="quiz-question-text"
            >
              {question?.question_text}
            </motion.h2>
            
            {isReading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 flex items-center justify-center gap-2"
              >
                <Volume2 className="text-[#6DCFF6] animate-pulse" size={24} />
                <span className="font-inter text-sm text-[#6B7280]">
                  Reading aloud...
                </span>
              </motion.div>
            )}
          </div>

          {/* Options */}
          <AnimatePresence>
            {showOptions && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
              >
                {['A', 'B', 'C', 'D'].map((option, index) => {
                  const optionText = question?.[`option_${option.toLowerCase()}`];
                  const isSelected = selectedOption === option;
                  const isCorrect = result && question?.correct_option && option === question.correct_option.trim();
                  const showCorrect = showFeedback && isCorrect;
                  const showWrong = showFeedback && isSelected && !isCorrect;

                  return (
                    <motion.button
                      key={option}
                      initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      data-testid={`quiz-option-${option}`}
                      onClick={() => !answerSubmitted && setSelectedOption(option)}
                      disabled={answerSubmitted}
                      className={`
                        p-6 rounded-2xl font-inter text-lg text-left duration-300 relative
                        ${
                          showCorrect
                            ? 'bg-gradient-to-r from-[#06D6A0] to-[#6DCFF6] text-white shadow-lg scale-105 ring-4 ring-green-300'
                            : showWrong
                              ? 'bg-gradient-to-r from-[#FF6B9D] to-[#F4976C] text-white shadow-lg scale-95 ring-4 ring-red-300'
                              : isSelected
                                ? 'bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] text-white shadow-lg scale-105'
                                : 'bg-gray-50 text-[#1a1a2e] hover:bg-gray-100 hover:scale-102'
                        }
                        ${answerSubmitted ? 'cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {showCorrect && (
                        <CheckCircle className="absolute top-4 right-4 text-white animate-bounce" size={28} />
                      )}
                      {showWrong && (
                        <XCircle className="absolute top-4 right-4 text-white animate-shake" size={28} />
                      )}
                      <span className="font-poppins font-bold mr-3">{option}.</span>
                      {optionText}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Immediate Feedback */}
          <AnimatePresence>
            {showFeedback && result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                data-testid="quiz-feedback-section"
                className={`rounded-2xl p-6 mb-4 ${
                  result.isCorrect
                    ? 'bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-300'
                    : 'bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  {result.isCorrect ? <div className="text-4xl">🎉</div> : <div className="text-4xl">💪</div>}
                  <div className="flex-1">
                    <h3
                      className={`font-poppins font-bold text-xl mb-2 ${
                        result.isCorrect ? 'text-green-700' : 'text-red-700'
                      }`}
                      data-testid="quiz-feedback-title"
                    >
                      {result.isCorrect ? 'Correct! Amazing!' : 'Not quite! Keep trying!'}
                    </h3>
                    <p
                      className={`font-inter leading-relaxed mb-3 ${
                        result.isCorrect ? 'text-green-600' : 'text-red-600'
                      }`}
                      data-testid="quiz-feedback-explanation"
                    >
                      {result.explanation}
                    </p>
                    {result.isCorrect && result.ospEarned > 0 && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="mt-3 flex items-center gap-2 mb-3" 
                        data-testid="quiz-osp-earned"
                      >
                        <Sparkles className="text-[#FFD166]" size={24} />
                        <span className="font-poppins font-bold text-2xl text-[#FFD166]">
                          +{result.ospEarned} OSP
                        </span>
                      </motion.div>
                    )}
                    {/* Timer countdown */}
                    {!canProceed && (
                      <div className="flex items-center gap-2 mt-3">
                        <Clock size={16} className="text-gray-500" />
                        <span className="font-inter text-sm text-gray-600">
                          Read carefully... {feedbackTimer}s
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Submit/Next Button */}
        <AnimatePresence mode="wait">
          {!showFeedback ? (
            <motion.button
              key="submit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={!selectedOption || answerSubmitted || !showOptions}
              data-testid="quiz-submit-button"
              className="w-full bg-gradient-to-r from-[#FFD166] to-[#F4976C] text-white font-poppins font-bold text-xl py-5 rounded-2xl hover:shadow-2xl duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {answerSubmitted ? '⏳ Checking...' : '✨ Submit Answer'}
            </motion.button>
          ) : (
            <motion.button
              key="next"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              whileHover={canProceed ? { scale: 1.05 } : {}}
              whileTap={canProceed ? { scale: 0.95 } : {}}
              onClick={handleNext}
              disabled={!canProceed}
              data-testid="quiz-next-button"
              className={`w-full text-white font-poppins font-bold text-xl py-5 rounded-2xl flex items-center justify-center gap-3 duration-200 ${
                canProceed
                  ? 'bg-gradient-to-r from-[#06D6A0] to-[#6DCFF6] hover:shadow-2xl cursor-pointer'
                  : 'bg-gray-400 cursor-not-allowed opacity-60'
              }`}
            >
              {result?.isCorrect ? (
                <>
                  <Rocket size={24} />
                  {canProceed ? 'Next Question' : `Next Question (${feedbackTimer}s)`}
                </>
              ) : (
                <>🔄 {canProceed ? 'Try Again' : `Try Again (${feedbackTimer}s)`}</>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-25px) rotate(-5deg); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-15px) scale(1.05); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 7s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 8s ease-in-out infinite; }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}
