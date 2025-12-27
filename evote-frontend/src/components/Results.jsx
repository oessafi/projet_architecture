import React, { useEffect, useState } from 'react'
import { getResults } from '../api'

export default function Results() {
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getResults()
        const data = res?.data
        if (!Array.isArray(data)) {
          console.warn('getResults returned non-array payload, coercing to empty array:', data)
        }
        if (mounted) setResults(Array.isArray(data) ? data : [])
        if (mounted) setError(null)
      } catch (err) {
        console.error(err)
        if (mounted) setError('Impossible de récupérer les résultats.')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetch()
    const id = setInterval(fetch, 5000)
    return () => { mounted = false; clearInterval(id) }
  }, [])

  const totalVotes = results.reduce((sum, r) => sum + (r.totalVotes || 0), 0)

  return (
    <div style={styles.pageContainer}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <div style={styles.headerContent}>
              <h2 style={styles.title}>📊 Résultats du Vote</h2>
              <p style={styles.subtitle}>Consultez les résultats en temps réel</p>
            </div>
          </div>

          <div style={styles.cardBody}>
            {loading && results.length === 0 ? (
              <div style={styles.loadingState}>
                <div style={styles.spinner}></div>
                <p style={styles.loadingText}>Chargement des résultats...</p>
              </div>
            ) : error ? (
              <div style={styles.errorState}>
                <span style={styles.errorIcon}>⚠️</span>
                <p style={styles.errorText}>{error}</p>
                <button style={styles.retryButton} onClick={() => window.location.reload()}>
                  Réessayer
                </button>
              </div>
            ) : results.length === 0 ? (
              <div style={styles.emptyState}>
                <span style={styles.emptyIcon}>📭</span>
                <p style={styles.emptyTitle}>Aucun vote enregistré</p>
                <p style={styles.emptyText}>Les résultats apparaîtront dès que les premiers votes seront comptabilisés.</p>
              </div>
            ) : (
              <>
                <div style={styles.statsBar}>
                  <div style={styles.statCard}>
                    <div style={styles.statIcon}>🗳️</div>
                    <div>
                      <div style={styles.statLabel}>Total des votes</div>
                      <div style={styles.statValue}>{totalVotes}</div>
                    </div>
                  </div>
                  <div style={styles.statCard}>
                    <div style={styles.statIcon}>👥</div>
                    <div>
                      <div style={styles.statLabel}>Candidats</div>
                      <div style={styles.statValue}>{results.length}</div>
                    </div>
                  </div>
                </div>

                <div style={styles.resultsContainer}>
                  {results
                    .sort((a, b) => (b.totalVotes || 0) - (a.totalVotes || 0))
                    .map((r, idx) => {
                      const votes = r.totalVotes || 0
                      const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : 0
                      const isLeader = idx === 0 && votes > 0

                      return (
                        <div
                          key={idx}
                          style={{
                            ...styles.resultCard,
                            ...(isLeader ? styles.resultCardLeader : {})
                          }}
                        >
                          <div style={styles.resultHeader}>
                            <div style={styles.resultRank}>
                              {isLeader ? '🏆' : `#${idx + 1}`}
                            </div>
                            <div style={styles.resultCandidate}>
                              <div style={styles.candidateName}>{r.candidate}</div>
                              {isLeader && <span style={styles.leaderBadge}>En tête</span>}
                            </div>
                            <div style={styles.resultVotes}>
                              <div style={styles.votesCount}>{votes}</div>
                              <div style={styles.votesLabel}>votes</div>
                            </div>
                          </div>

                          <div style={styles.progressBarContainer}>
                            <div
                              style={{
                                ...styles.progressBar,
                                width: `${percentage}%`,
                                ...(isLeader ? styles.progressBarLeader : {})
                              }}
                            />
                          </div>

                          <div style={styles.percentageText}>{percentage}%</div>
                        </div>
                      )
                    })}
                </div>
              </>
            )}
          </div>

          <div style={styles.footer}>
            <div style={styles.footerIcon}>ℹ️</div>
            <p style={styles.footerText}>
              Les résultats sont automatiquement mis à jour toutes les 5 secondes. 
              Ces données sont provisoires jusqu'à la clôture officielle du scrutin.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        body {
          margin: 0;
          padding: 0;
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          min-height: 100vh;
        }
      `}</style>
    </div>
  )
}

const styles = {
  pageContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '40px 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '28px',
    boxShadow: '0 25px 70px rgba(0, 0, 0, 0.35), 0 0 120px rgba(79, 70, 229, 0.3)',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(20px)',
  },
  header: {
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '40px 32px',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: '36px',
    fontWeight: '800',
    margin: '0 0 10px 0',
    textShadow: '0 2px 10px rgba(0, 0, 0, 0.15)',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '16px',
    margin: 0,
    opacity: 0.95,
    fontWeight: '500',
  },
  refreshBadge: {
    background: 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(10px)',
    padding: '12px 20px',
    borderRadius: '30px',
    fontSize: '14px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1px solid rgba(255, 255, 255, 0.4)',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
  },
  refreshIcon: {
    fontSize: '16px',
    animation: 'spin 2s linear infinite',
  },
  cardBody: {
    padding: '44px 36px',
    minHeight: '300px',
    background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.5) 0%, rgba(255, 255, 255, 0.8) 100%)',
  },
  loadingState: {
    padding: '60px 20px',
    textAlign: 'center',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #e2e8f0',
    borderTop: '4px solid #4f46e5',
    borderRadius: '50%',
    margin: '0 auto 20px',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: {
    margin: 0,
    fontSize: '16px',
    color: '#64748b',
  },
  errorState: {
    padding: '60px 20px',
    textAlign: 'center',
  },
  errorIcon: {
    fontSize: '64px',
    display: 'block',
    marginBottom: '16px',
  },
  errorText: {
    fontSize: '16px',
    color: '#ef4444',
    marginBottom: '20px',
  },
  retryButton: {
    padding: '14px 32px',
    fontSize: '15px',
    fontWeight: '700',
    color: 'white',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)',
  },
  emptyState: {
    padding: '60px 20px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '80px',
    display: 'block',
    marginBottom: '20px',
  },
  emptyTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#1e293b',
    margin: '0 0 12px 0',
  },
  emptyText: {
    fontSize: '15px',
    color: '#64748b',
    margin: 0,
    lineHeight: '1.6',
  },
  statsBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '36px',
  },
  statCard: {
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
    border: '2px solid #e2e8f0',
    borderRadius: '18px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
    transition: 'all 0.3s ease',
  },
  statIcon: {
    fontSize: '44px',
  },
  statLabel: {
    fontSize: '13px',
    color: '#64748b',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    marginBottom: '6px',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#1e293b',
    lineHeight: '1',
  },
  resultsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  resultCard: {
    background: '#ffffff',
    border: '2px solid #e2e8f0',
    borderRadius: '18px',
    padding: '24px',
    transition: 'all 0.3s ease',
    animation: 'slideIn 0.4s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
  },
  resultCardLeader: {
    background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)',
    border: '2px solid #4f46e5',
    boxShadow: '0 6px 20px rgba(79, 70, 229, 0.2)',
  },
  resultHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
    marginBottom: '16px',
  },
  resultRank: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#4f46e5',
    minWidth: '60px',
    textAlign: 'center',
  },
  resultCandidate: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    flexWrap: 'wrap',
  },
  candidateName: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1e293b',
  },
  leaderBadge: {
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: 'white',
    padding: '6px 14px',
    borderRadius: '14px',
    fontSize: '12px',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    animation: 'pulse 2s ease-in-out infinite',
    boxShadow: '0 2px 8px rgba(79, 70, 229, 0.3)',
  },
  resultVotes: {
    textAlign: 'right',
  },
  votesCount: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#4f46e5',
    lineHeight: '1',
  },
  votesLabel: {
    fontSize: '12px',
    color: '#64748b',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginTop: '4px',
  },
  progressBarContainer: {
    width: '100%',
    height: '14px',
    background: '#f1f5f9',
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '10px',
    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, #94a3b8 0%, #64748b 100%)',
    borderRadius: '12px',
    transition: 'width 0.8s ease',
  },
  progressBarLeader: {
    background: 'linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)',
    boxShadow: '0 0 12px rgba(79, 70, 229, 0.4)',
  },
  percentageText: {
    fontSize: '15px',
    fontWeight: '800',
    color: '#475569',
    textAlign: 'right',
  },
  footer: {
    background: '#f8fafc',
    padding: '24px 32px',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
  },
  footerIcon: {
    fontSize: '22px',
    flexShrink: 0,
  },
  footerText: {
    fontSize: '14px',
    color: '#64748b',
    margin: 0,
    lineHeight: '1.6',
  },
}