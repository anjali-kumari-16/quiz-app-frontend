import React, { useRef, useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import questionsData from '../assets/dummydata'
import { sidebarStyles } from '../assets/dummyStyles'
import {
  Award, BookOpen, Code, Coffee, Cpu,
  Database, Globe, Layout, Star,
  Target, Trophy, Zap, Sparkles,
  Menu, X, ChevronDown, ChevronRight
} from 'lucide-react'

const API_BASE = "http://localhost:4000"

const Slidebar = () => {
  const [selectedTech, setSelectedTech] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const submittedRef = useRef(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const asideRef = useRef(null);

  // Sync sidebar state with screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsSidebarOpen(true);
      else setIsSidebarOpen(false)
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle body scroll locking on mobile
  useEffect(() => {
    if (window.innerWidth < 768) {
      if (isSidebarOpen) document.body.style.overflow = "hidden";
      else document.body.style.overflow = "";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    }
  }, [isSidebarOpen])

  const technologies = [
    {
      id: "html",
      name: "HTML",
      color: "bg-green-50 text-green-600 border-green-200",
      icon: <Globe size={20} />,
    },
    {
      id: "css",
      name: "CSS",
      color: "bg-blue-50 text-blue-600 border-blue-200",
      icon: <Layout size={20} />,
    },
    {
      id: "js",
      name: "JavaScript",
      color: "bg-yellow-50 text-yellow-600 border-yellow-200",
      icon: <Code size={20} />,
    },
    {
      id: "react",
      name: "React",
      color: "bg-sky-50 text-sky-600 border-sky-200",
      icon: <Cpu size={20} />,
    },
    {
      id: "mongodb",
      name: "MongoDB",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
      icon: <Database size={20} />,
    },
    {
      id: "node",
      name: "Node.js",
      color: "bg-lime-50 text-lime-600 border-lime-200",
      icon: <Code size={20} />
    },
    {
      id: "cpp",
      name: "C++",
      color: "bg-purple-50 text-purple-600 border-purple-200",
      icon: <Code size={20} />
    },
    {
      id: "java",
      name: "Java",
      color: "bg-indigo-50 text-indigo-600 border-indigo-200",
      icon: <Coffee size={20} />
    },
    {
      id: "bootstrap",
      name: "Bootstrap",
      color: "bg-pink-50 text-pink-600 border-pink-200",
      icon: <Layout size={20} />
    },
  ]

  const levels = [
    {
      id: "basic",
      name: "Basic",
      question: 20,
      icon: <Star size={16} />,
      color: "bg-green-50 text-green-600 border-green-200",
    },
    {
      id: "intermediate",
      name: "Intermediate",
      question: 40,
      icon: <Zap size={16} />,
      color: "bg-blue-50 text-blue-600 border-blue-200"
    },
    {
      id: "advanced",
      name: "Advanced",
      question: 60,
      icon: <Target size={16} />,
      color: "bg-purple-50 text-purple-600 border-purple-200"
    }
  ];

  const handleTechSelect = (techId) => {
    if (selectedTech === techId) {
      setSelectedTech(null);
      setSelectedLevel(null);
    } else {
      setSelectedTech(techId);
      setSelectedLevel(null);
    }
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;

    setTimeout(() => {
      const el = asideRef.current?.querySelector(`[data-tech="${techId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  };

  const handleLevelSelect = (levelId) => {
    setSelectedLevel(levelId);
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  }

  const getQuestion = () => {
    if (!selectedTech || !selectedLevel) return [];
    const techData = questionsData[selectedTech];
    if (!techData) return [];
    return techData[selectedLevel] || [];
  }

  const handleAnswerSelect = (answerIndex) => {
    const newAnswers = {
      ...userAnswers,
      [currentQuestion]: answerIndex
    };
    setUserAnswers(newAnswers);
    setTimeout(() => {
      const questions = getQuestion();
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1)
      } else {
        setShowResults(true);
      }
    }, 500)
  }

  const calculateScore = () => {
    const questions = getQuestion();
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswer) {
        correctCount++;
      }
    });
    return {
      correct: correctCount,
      total: questions.length,
      percentage: questions.length ? Math.round((correctCount / questions.length) * 100) : 0,
    };
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;
  }

  const score = calculateScore();

  const getPerformanceStatus = () => {
    if (score.percentage >= 90)
      return {
        text: "Outstanding!",
        color: "bg-gradient-to-r from-amber-200 to-amber-300",
        icon: <Sparkles className="text-amber-800" />
      };
    if (score.percentage >= 75)
      return {
        text: 'Excellent!',
        color: "bg-gradient-to-r from-amber-200 to-amber-300",
        icon: <Trophy className="text-amber-800" />
      };
    if (score.percentage >= 60)
      return {
        text: "Good Job!",
        color: "bg-gradient-to-r from-green-200 to-indigo-200",
        icon: <Award className="text-green-800" />
      };
    return {
      text: "Keep Practicing",
      color: "bg-gradient-to-r from-gray-200 to-gray-300",
      icon: <BookOpen className="text-gray-800" />
    };
  };

  const performance = getPerformanceStatus();

  const getAuthHeader = () => {
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const submitResult = async () => {
    if (submittedRef.current) return;
    if (!selectedTech || !selectedLevel) return;

    const currentScore = calculateScore();
    const payload = {
      title: `${selectedTech.toUpperCase()} - ${selectedLevel.toUpperCase()} Quiz`,
      technology: selectedTech,
      level: selectedLevel,
      totalQuestion: currentScore.total,
      Correct: currentScore.correct,
      Wrong: currentScore.total - currentScore.correct,
    }

    try {
      submittedRef.current = true;
      toast.info("Saving your result...");

      const res = await axios.post(
        `${API_BASE}/api/results`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeader(),
          },
        }
      )

      if (res.data?.success) {
        toast.success("Result saved!");
      } else {
        submittedRef.current = false;
        toast.warn("Result not saved");
      }
    } catch (error) {
      submittedRef.current = false;
      console.error("Save error:", error.response?.data || error.message);
      toast.error("Could not save result. Please ensure you are logged in.");
    }
  }

  useEffect(() => {
    if (showResults) {
      submitResult();
    }
  }, [showResults]);

  const questions = getQuestion();
  const currentQ = questions[currentQuestion];

  return (
    <div className={sidebarStyles.pageContainer}>
      <style dangerouslySetInnerHTML={{ __html: sidebarStyles.customStyles }} />

      {/* Mobile Overlay */}
      {isSidebarOpen && window.innerWidth < 768 && (
        <div className={sidebarStyles.mobileOverlay} onClick={() => setIsSidebarOpen(false)} />
      )}

      <div className={sidebarStyles.mainContainer}>
        {/* Sidebar */}
        <aside
          ref={asideRef}
          className={`${sidebarStyles.sidebar} ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className={sidebarStyles.sidebarHeader}>
            <div className={sidebarStyles.headerDecoration1} />
            <div className={sidebarStyles.headerDecoration2} />
            <div className={sidebarStyles.headerContent}>
              <div className={sidebarStyles.logoContainer}>
                <div className={sidebarStyles.logoIcon}><Trophy size={24} className="text-indigo-600" /></div>
                <div>
                  <h2 className={sidebarStyles.logoTitle}>Quiz</h2>
                  <p className={sidebarStyles.logoSubtitle}>Test your knowledge & improve skills</p>
                </div>
              </div>
              <button className={sidebarStyles.closeButton} onClick={() => setIsSidebarOpen(false)}>
                <X size={24} />
              </button>
            </div>
          </div>

          <div className={sidebarStyles.sidebarContent}>
            <div className={sidebarStyles.technologiesHeader}>
              <h3 className={sidebarStyles.technologiesTitle}>Technologies</h3>
              <span className={sidebarStyles.technologiesCount}>{technologies.length}</span>
            </div>

            {technologies.map((tech) => (
              <div key={tech.id} className={sidebarStyles.techItem} data-tech={tech.id}>
                <button
                  onClick={() => handleTechSelect(tech.id)}
                  className={`${sidebarStyles.techButton} ${selectedTech === tech.id ? sidebarStyles.techButtonSelected + ' ' + tech.color : sidebarStyles.techButtonNormal}`}
                >
                  <div className={sidebarStyles.techButtonContent}>
                    <div className={`${sidebarStyles.techIcon} ${selectedTech === tech.id ? 'bg-white' : 'bg-gray-50'}`}>
                      {tech.icon}
                    </div>
                    <span className={sidebarStyles.techName}>{tech.name}</span>
                  </div>
                  {selectedTech === tech.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </button>

                {selectedTech === tech.id && (
                  <div className={sidebarStyles.levelsContainer}>
                    <h4 className={sidebarStyles.levelsTitle}>Select Level:</h4>
                    {levels.map((level) => (
                      <button
                        key={level.id}
                        onClick={() => handleLevelSelect(level.id)}
                        className={`${sidebarStyles.levelButton} ${selectedLevel === level.id ? sidebarStyles.levelButtonSelected + ' ' + level.color : sidebarStyles.levelButtonNormal}`}
                      >
                        <div className={sidebarStyles.levelButtonContent}>
                          <div className={`${sidebarStyles.levelIcon} ${selectedLevel === level.id ? 'bg-white' : 'bg-gray-50'}`}>
                            {level.icon}
                          </div>
                          <span>{level.name}</span>
                        </div>
                        <span className={sidebarStyles.levelQuestions}>{level.question} Qs</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className={sidebarStyles.sidebarFooter}>
            <div className={sidebarStyles.footerContent}>
              <div className={sidebarStyles.footerContentCenter}>
                <p>Ready to level up?</p>
                <p className={sidebarStyles.footerHighlight}>Pick a topic to start!</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className={sidebarStyles.mainContent}>
          {/* Mobile Header Toggle */}
          <div className={sidebarStyles.mobileHeader}>
            <button className={sidebarStyles.menuButton} onClick={() => setIsSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <div className={sidebarStyles.mobileTitle}>
              {selectedTech ? (
                <div className={sidebarStyles.mobileTechInfo}>
                  <div className={`${sidebarStyles.mobileTechIcon} ${technologies.find(t => t.id === selectedTech)?.color || ''}`}>
                    {technologies.find(t => t.id === selectedTech)?.icon}
                  </div>
                  <div className={sidebarStyles.mobileTechText}>
                    <p className={sidebarStyles.mobileTechName}>{technologies.find(t => t.id === selectedTech)?.name}</p>
                    <p className={sidebarStyles.mobileTechLevel}>{selectedLevel ? selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1) : 'Select Level'}</p>
                  </div>
                </div>
              ) : (
                <p className={sidebarStyles.mobilePlaceholder}>Quiz Application</p>
              )}
            </div>
          </div>

          {!selectedTech ? (
            <div className={sidebarStyles.welcomeContainer}>
              <div className={sidebarStyles.welcomeContent}>
                <div className={sidebarStyles.welcomeIcon}><Trophy size={48} className="text-indigo-600" /></div>
                <h1 className={sidebarStyles.welcomeTitle}>Welcome!</h1>
                <p className={sidebarStyles.welcomeDescription}>Choose a technology from the sidebar to begin your journey.</p>

                <div className={sidebarStyles.featuresGrid}>
                  <div className={sidebarStyles.featureCard}>
                    <div className={sidebarStyles.featureIcon}><Zap size={20} className="text-yellow-600" /></div>
                    <h3 className={sidebarStyles.featureTitle}>Skill Check</h3>
                    <p className={sidebarStyles.featureDescription}>Quickly identify your knowledge gaps.</p>
                  </div>
                  <div className={sidebarStyles.featureCard}>
                    <div className={sidebarStyles.featureIcon}><Target size={20} className="text-blue-600" /></div>
                    <h3 className={sidebarStyles.featureTitle}>Progressive</h3>
                    <p className={sidebarStyles.featureDescription}>Levels tailored to your expertise.</p>
                  </div>
                  <div className={sidebarStyles.featureCard}>
                    <div className={sidebarStyles.featureIcon}><Award size={20} className="text-emerald-600" /></div>
                    <h3 className={sidebarStyles.featureTitle}>Badges</h3>
                    <p className={sidebarStyles.featureDescription}>Earn recognition for your scores.</p>
                  </div>
                </div>

                <div className={sidebarStyles.welcomePrompt}>
                  <p className={sidebarStyles.welcomePromptText}>Select a tech to begin →</p>
                </div>
              </div>
            </div>
          ) : !selectedLevel ? (
            <div className={sidebarStyles.levelSelectionContainer}>
              <div className={sidebarStyles.levelSelectionContent}>
                <div className={`${sidebarStyles.techSelectionIcon} ${technologies.find(t => t.id === selectedTech)?.color || ''}`}>
                  {technologies.find(t => t.id === selectedTech)?.icon && React.cloneElement(technologies.find(t => t.id === selectedTech).icon, { size: 48 })}
                </div>
                <h2 className={sidebarStyles.techSelectionTitle}>{technologies.find(t => t.id === selectedTech)?.name}</h2>
                <p className={sidebarStyles.techSelectionDescription}>Select your challenge level to continue.</p>
                <div className={sidebarStyles.techSelectionPrompt}>
                  <p className={sidebarStyles.techSelectionPromptText}>Select level in the sidebar</p>
                </div>
              </div>
            </div>
          ) : showResults ? (
            <div className={sidebarStyles.resultsContainer}>
              <div className={sidebarStyles.resultsContent}>
                <div className={sidebarStyles.resultsHeader}>
                  <div className={`${sidebarStyles.performanceIcon} ${performance.color}`}>
                    {performance.icon && React.cloneElement(performance.icon, { size: 48 })}
                  </div>
                  <h2 className={sidebarStyles.resultsTitle}>{performance.text}</h2>
                  <p className={sidebarStyles.resultsSubtitle}>Completed {selectedTech.toUpperCase()} quiz!</p>
                  <span className={sidebarStyles.performanceBadge}>Level: {selectedLevel.toUpperCase()}</span>
                </div>

                <div className={sidebarStyles.scoreGrid}>
                  <div className={sidebarStyles.scoreCard}>
                    <div className={sidebarStyles.scoreIcon}><Trophy size={24} /></div>
                    <p className={sidebarStyles.scoreNumber}>{score.correct} / {score.total}</p>
                    <p className={sidebarStyles.scoreLabel}>Correct</p>
                  </div>
                  <div className={sidebarStyles.scoreCard} style={{ background: '#fef2f2', borderColor: '#fecaca' }}>
                    <div className={sidebarStyles.scoreIcon} style={{ background: '#fee2e2', color: '#dc2626' }}><X size={24} /></div>
                    <p className={sidebarStyles.scoreNumber} style={{ color: '#dc2626' }}>{score.total - score.correct}</p>
                    <p className={sidebarStyles.scoreLabel} style={{ color: '#991b1b' }}>Wrong</p>
                  </div>
                </div>

                <div className={sidebarStyles.scoreProgress}>
                  <div className={sidebarStyles.scoreProgressHeader}>
                    <p className={sidebarStyles.scoreProgressTitle}>Final Score</p>
                    <p className={sidebarStyles.scoreProgressPercentage}>{score.percentage}%</p>
                  </div>
                  <div className={sidebarStyles.scoreProgressBar}>
                    <div
                      className={sidebarStyles.scoreProgressFill}
                      style={{ width: `${score.percentage}%`, background: score.percentage >= 60 ? '#10b981' : '#f59e0b' }}
                    />
                  </div>
                </div>

                <button
                  onClick={resetQuiz}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : (
            <div className={sidebarStyles.quizContainer}>
              {questions.length > 0 && currentQuestion < questions.length ? (
                <>
                  <div className={sidebarStyles.quizHeader}>
                    <div className={sidebarStyles.quizTitleContainer}>
                      <h2 className={sidebarStyles.quizTitle}>{technologies.find(t => t.id === selectedTech)?.name} - {selectedLevel.toUpperCase()}</h2>
                      <span className={sidebarStyles.quizCounter}>Q {currentQuestion + 1} / {questions.length}</span>
                    </div>
                    <div className={sidebarStyles.progressBar}>
                      <div
                        className={sidebarStyles.progressFill}
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className={sidebarStyles.questionContainer}>
                    <div className={sidebarStyles.questionHeader}>
                      <div className={sidebarStyles.questionIcon}><BookOpen size={20} /></div>
                      <h3 className={sidebarStyles.questionText}>{currentQ.question}</h3>
                    </div>

                    <div className={sidebarStyles.optionsContainer}>
                      {currentQ.options.map((option, idx) => {
                        const isAnswered = userAnswers[currentQuestion] !== undefined;
                        const isSelected = userAnswers[currentQuestion] === idx;
                        const isCorrect = idx === currentQ.correctAnswer;

                        let optionClass = sidebarStyles.optionNormal;
                        if (isAnswered) {
                          if (isCorrect) {
                            optionClass = sidebarStyles.optionCorrect;
                          } else if (isSelected) {
                            optionClass = sidebarStyles.optionIncorrect;
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={isAnswered}
                            onClick={() => handleAnswerSelect(idx)}
                            className={`${sidebarStyles.optionButton} ${optionClass} ${isAnswered ? 'cursor-default' : 'cursor-pointer'}`}
                          >
                            <div className={sidebarStyles.optionContent}>
                              <div className={
                                isAnswered && isCorrect ? sidebarStyles.optionIconCorrect :
                                  isAnswered && isSelected && !isCorrect ? sidebarStyles.optionIconIncorrect :
                                    sidebarStyles.optionIconEmpty
                              }>
                                {isAnswered && (isCorrect || isSelected) && (
                                  <div className={`w-2.5 h-2.5 rounded-full ${isCorrect ? 'bg-green-600' : 'bg-red-600'}`} />
                                )}
                              </div>
                              <span className={sidebarStyles.optionText}>{option}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                  </div>
                </>
              ) : (
                <div className={sidebarStyles.loadingContainer}>
                  <div className={sidebarStyles.loadingContent}>
                    <div className={sidebarStyles.loadingSpinner} />
                    <h3 className={sidebarStyles.loadingTitle}>Preparing Quiz...</h3>
                    <p className={sidebarStyles.loadingDescription}>No questions found for this selection yet.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Slidebar;
