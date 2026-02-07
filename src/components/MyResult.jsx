import React, { useEffect, useState, useCallback, useMemo } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { resultStyles } from '../assets/dummyStyles'

// show badge according to percentage
const Badge = ({ percentage }) => {
  if (percentage >= 80)
    return <span className={resultStyles.badgeExcellent}>Excellent</span>
  if (percentage >= 60)
    return <span className={resultStyles.badgeGood}>Good</span>
  if (percentage >= 50)
    return <span className={resultStyles.badgeAverage}>Average</span>
  return <span className={resultStyles.badgeNeedsWork}>Needs Work</span>
}

const MyResult = ({ apiBase = "http://localhost:4000" }) => {
  const [result, setResults] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedTechnology, setSelectedTechnology] = useState("all")
  const [technologies, setTechnologies] = useState([])

  const getAuthHeader = useCallback(() => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      null
    return token ? { Authorization: `Bearer ${token}` } : {}
  }, [])

  // Effect : Fetch results
  useEffect(() => {
    let mounted = true

    const fetchResults = async (tech = "all") => {
      setLoading(true)
      setError(null)

      try {
        const q =
          tech && tech.toLowerCase() !== "all"
            ? `?technology=${encodeURIComponent(tech)}`
            : ""

        const res = await axios.get(
          `${apiBase}/api/result4${q}`,
          {
            headers: {
              "Content-Type": "application/json",
              ...getAuthHeader(),
            },
            timeout: 10000,
          }
        )

        if (!mounted) return

        if (res.status === 200 && res.data && res.data.success) {
          setResults(
            Array.isArray(res.data.results)
              ? res.data.results
              : []
          )
        } else {
          setResults([])
          toast.warn("Unexpected server response while fetching results.")
        }
      } catch (err) {
        console.error(
          "Failed to fetch results:",
          err?.response?.data || err.message || err
        )

        if (!mounted) return

        if (err?.response?.status === 401) {
          setError("Not authenticated. Please log in.")
          toast.error("Not authenticated. Please login.")
        } else {
          setError("Could not load results from server.")
          toast.error("Could not load results from server.")
          setResults([])
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchResults(selectedTechnology)

    return () => {
      mounted = false
    }
  }, [apiBase, selectedTechnology, getAuthHeader])

  // Effect : fetch all results for tech list
  useEffect(() => {
    let mounted = true

    const fetchAllForTechList = async () => {
      try {
        const res = await axios.get(`${apiBase}/api/results`, {
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeader(),
          },
          timeout: 10000,
        })

        if (!mounted) return

        if (res.status === 200 && res.data && res.data.success) {
          const set = new Set(
            res.data.results.map(r => r.technology).filter(Boolean)
          )
          const arr = Array.from(set).sort((a, b) =>
            a.localeCompare(b)
          )
          setTechnologies(arr)
        }
      } catch (err) {
        console.error(
          "Failed to fetch technologies:",
          err?.response?.data || err.message || err
        )
      }
    }

    fetchAllForTechList()

    return () => {
      mounted = false
    }
  }, [apiBase, getAuthHeader])

  const makeKey = (r) =>
    r && r._id ? r._id : `${r.id}||${r.title}`

  const summary = useMemo(() => {
    const source = Array.isArray(result) ? result : []

    const totalQs = source.reduce(
      (s, r) => s + (Number(r.totalQuestion) || 0),
      0
    )

    const totalCorrect = source.reduce(
      (s, r) => s + (Number(r.correct) || 0),
      0
    )

    const totalWrong = source.reduce(
      (s, r) => s + (Number(r.wrong) || 0),
      0
    )

    const pct = totalQs
      ? Math.round((totalCorrect / totalQs) * 100)
      : 0

    return { totalQs, totalCorrect, totalWrong, pct }
  }, [result])

  const grouped = useMemo(() => {
    const src = Array.isArray(result) ? result : []
    const map = {}

    src.forEach((r) => {
      const track = (r.title || "").split(" ")[0] || "General"
      if (!map[track]) map[track] = []
      map[track].push(r)
    })

    return map
  }, [result])

  const handleSelectTech = (tech) => {
    setSelectedTechnology(tech || "all")
  }
  return (
    <div className={resultStyles.pageContainer}>
      <div className={resultStyles.container}>
        <header className={resultStyles.header}>
          <div>
            <h1 className={resultStyles.title}>
              Quiz Results
            </h1>
          </div>

          {/* ❌ self-closing div was wrong */}
          <div className={resultStyles.filterButton}></div>
        </header>

        <div className={resultStyles.filterContainer}>
          <div className={resultStyles.filterContent}>
            <div className={resultStyles.filterButton}>
              <span className={resultStyles.filterLabel}>
                Filter by tech:
              </span>

              <button
                onClick={() => handleSelectTech('all')}
                className={`${resultStyles.filterButton} ${selectedTechnology === "all"
                  ? resultStyles.filterButtonActive
                  : resultStyles.filterButtonInactive
                  }`}
              >
                All
              </button>

              {/* Dynamic technology buttons */}
              {technologies.map((tech) => (
                <button
                  key={tech}
                  onClick={() => handleSelectTech(tech)}
                  className={`${resultStyles.filterButton} ${selectedTechnology === tech
                    ? resultStyles.filterButtonActive
                    : resultStyles.filterButtonInactive
                    }`}
                >
                  {tech}
                </button>
              ))}
            </div>
            <div className={resultStyles.filterStatus}>
              {selectedTechnology === "all"
                ? "Showing all technologies"
                : `Filtering: ${selectedTechnology}`
              }


            </div>

          </div>
        </div>
        {loading ? (
          <div className={resultStyles.loadingContainer}>
            <div className={resultStyles.loadingSpinner} />
            <div className={resultStyles.loadingText}>
              Loading results...

            </div>




          </div>
        ) : (
          <>
            {Object.entries(grouped).map(([track, items]) => (
              <section key={track} className={resultStyles.trackSection}>
                <h2 className={resultStyles.trackTitle}>{track}Track</h2>
                <div className={resultStyles.resultGrid}>
                  {items.map((r) => (
                    <StripCard key={makeKey(r)} item={r} />
                  ))}

                </div>

              </section>
            ))}
            {Array.isArray(result) && result.length === 0 && !error && (
              <div className={resultStyles.emptyState}>
                No results yet.Take a quiz to see results here.

              </div>
            )}
          </>


        )}
      </div>
    </div>
  )


};
//Strip card
function StripCard({ item }) {
  const percent = item.totalQuestions
    ? Math.round((Number(item.correct) / Number(item.totalQuestions)) * 100)
    : 0;

  const getLevel = (it) => {
    const id = (it.id || "").toString().toLowerCase();
    const title = (it.title || "").toString().toLowerCase();
    if (id.includes("basic") || title.includes(" basic"))
      return { letter: "B", style: resultStyles.levelBasic };
    if (id.includes("intermediate") || title.includes(" intermediate"))
      return { letter: "I", style: resultStyles.levelIntermediate };
    return { letter: "A", style: resultStyles.levelAdvanced };
  };
  const level = getLevel(item);
  return (
    <article className={resultStyles.card}>
      <div className={resultStyles.cardAccent}>

      </div>
      <div className={resultStyles.cardContent}>
        <div className={resultStyles.cardHeader}>
          <div className={resultStyles.cardInfo}>
            <div className={`${resultStyles.levelAvtar} ${level.style}`}>
              {level.letter}

            </div>
            <div className={resultStyles.cardText}>
              <h3 className={resultStyles.cardTitle}>{item.title}</h3>
              <div className={resultStyles.cardMeta}>
                {item.totalQuestions} Qs
                {item.timeSpent ? `. ${item.timeSpent}` : ""}

              </div>
            </div>


          </div>
          <div className={resultStyles.cardPerformance}>
            <div className={resultStyles.performanceLabel}>Performance</div>
            <div className={resultStyles.badgeContainer}>
              <Badge percentage={percent} />


            </div>




          </div>

        </div>
      </div>
      <div className={resultStyles.cardStats}>
        <div className={resultStyles.statItem}>
          Correct:

        </div>
        <span className={resultStyles.statNumber}>{item.correct}</span>
      </div>
      <div className={resultStyles.statNumber}>Wrong:
        <span className={resultStyles.statNumber}>{item.wrong}</span>


      </div>
      <div className={resultStyles.statNumber}>Score:
        <span className={resultStyles.statNumber}>{percent}%</span>


      </div>

    </article>
  )



}

export default MyResult