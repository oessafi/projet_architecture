import React, { useEffect, useState } from 'react'
import { listCandidates, submitVote, findVoterByCin } from '../api'

export default function VoteBooth() {
  const [cin, setCin] = useState('')
  const [candidates, setCandidates] = useState([])
  const [selected, setSelected] = useState(null)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingCandidates, setLoadingCandidates] = useState(true)

  useEffect(() => {
    let mounted = true
    const fetch = async () => {
      try {
        setLoadingCandidates(true)
        const res = await listCandidates()
        const data = res?.data
        if (!Array.isArray(data)) {
          console.warn('listCandidates returned non-array payload, coercing to empty array:', data)
        }
        if (mounted) setCandidates(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error(err)
        if (mounted) setError('Impossible de charger la liste des candidats.')
      } finally {
        if (mounted) setLoadingCandidates(false)
      }
    }
    fetch()
    return () => { mounted = false }
  }, [])

  const handleVote = async (e) => {
    e.preventDefault()
    setMessage(null)
    setError(null)
    if (!cin) return setError('Veuillez saisir votre CIN.')
    if (!selected) return setError('Veuillez sélectionner un candidat.')

    setLoading(true)
    try {
      try { await findVoterByCin(cin) } catch (vErr) { }

      await submitVote({ cin, candidate: selected })
      setMessage('Vote enregistré avec succès ! Merci de votre participation.')
      setSelected(null)
      setCin('')
    } catch (err) {
      console.error(err)
      const resp = err?.response
      if (resp) {
        const errorMsg = resp.data?.message || JSON.stringify(resp.data) || resp.statusText
        
        if (errorMsg.includes('not-null property') || errorMsg.includes('createdAt')) {
          setError('Erreur serveur : problème de configuration. Veuillez contacter l\'administrateur.')
        } else if (errorMsg.includes('déjà voté') || errorMsg.includes('already voted')) {
          setError('Vous avez déjà voté. Un seul vote par électeur est autorisé.')
        } else if (errorMsg.includes('non inscrit') || errorMsg.includes('not registered')) {
          setError('CIN non inscrit. Veuillez vous inscrire d\'abord.')
        } else if (resp.status === 400) {
          setError('Données invalides. Vérifiez votre CIN et votre sélection.')
        } else if (resp.status === 404) {
          setError('Service non disponible. Veuillez réessayer plus tard.')
        } else if (resp.status === 500) {
          setError('Erreur serveur. Veuillez réessayer ou contacter l\'administrateur.')
        } else {
          setError(errorMsg)
        }
      } else if (err.message) {
        if (err.message.includes('Network Error') || err.message.includes('ERR_CONNECTION')) {
          setError('Erreur de connexion. Vérifiez votre connexion internet.')
        } else {
          setError(err.message)
        }
      } else {
        setError('Une erreur inattendue s\'est produite. Veuillez réessayer.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.pageContainer}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <div style={styles.headerContent}>
              <h2 style={styles.title}>🗳️ Boîte de Vote</h2>
              <p style={styles.subtitle}>Exprimez votre choix en toute sécurité</p>
            </div>
            <div style={styles.securityBadge}>
              <span style={styles.lockIcon}>🔒</span>
              <span>Vote sécurisé</span>
            </div>
          </div>

          <div style={styles.formContainer}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                <span style={styles.labelText}>Numéro CIN</span>
                <span style={styles.required}>*</span>
              </label>
              <div style={styles.inputWrapper} className="inputWrapper">
                <span style={styles.inputIcon}>🆔</span>
                <input
                  type="text"
                  value={cin}
                  onChange={(e) => setCin(e.target.value)}
                  style={styles.input}
                  placeholder="Ex: AB123456"
                  disabled={loading}
                />
              </div>
              <p style={styles.hint}>Entrez votre numéro de carte d'identité nationale</p>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <span style={styles.labelText}>Sélectionnez votre candidat</span>
                <span style={styles.required}>*</span>
              </label>

              {loadingCandidates ? (
                <div style={styles.loadingState}>
                  <div style={styles.spinner}></div>
                  <p style={styles.loadingText}>Chargement des candidats...</p>
                </div>
              ) : candidates.length === 0 ? (
                <div style={styles.emptyState}>
                  <span style={styles.emptyIcon}>📭</span>
                  <p style={styles.emptyText}>Aucun candidat disponible pour le moment</p>
                </div>
              ) : (
                <div style={styles.candidatesGrid}>
                  {candidates.map((c, idx) => {
                    const label = (c && typeof c === 'object') ? (c.name || JSON.stringify(c)) : String(c)
                    const value = label
                    const isSelected = selected === value

                    return (
                      <div
                        key={idx}
                        style={{
                          ...styles.candidateCard,
                          ...(isSelected ? styles.candidateCardSelected : {}),
                          ...(loading ? styles.candidateCardDisabled : {})
                        }}
                        onClick={() => !loading && setSelected(value)}
                      >
                        <input
                          type="radio"
                          name="candidate"
                          value={value}
                          checked={isSelected}
                          onChange={() => setSelected(value)}
                          style={styles.hiddenRadio}
                          disabled={loading}
                        />
                        <div style={styles.candidateContent}>
                          <div style={styles.candidateIcon}>
                            {isSelected ? '✓' : '👤'}
                          </div>
                          <div style={styles.candidateLabel}>{label}</div>
                        </div>
                        {isSelected && (
                          <div style={styles.checkBadge}>
                            <span>✓</span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <button
              onClick={handleVote}
              style={{
                ...styles.submitButton,
                ...(loading || !cin || !selected ? styles.submitButtonDisabled : {})
              }}
              disabled={loading || !cin || !selected}
            >
              {loading ? (
                <>
                  <div style={styles.buttonSpinner}></div>
                  <span>Envoi en cours...</span>
                </>
              ) : (
                <>
                  <span style={styles.buttonIcon}>✓</span>
                  <span>Confirmer mon vote</span>
                </>
              )}
            </button>

            {message && (
              <div style={styles.alertSuccess}>
                <span style={styles.alertIcon}>✓</span>
                <div>
                  <p style={styles.alertTitle}>Succès !</p>
                  <p style={styles.alertMessage}>{message}</p>
                </div>
              </div>
            )}

            {error && (
              <div style={styles.alertError}>
                <span style={styles.alertIcon}>⚠️</span>
                <div>
                  <p style={styles.alertTitle}>Erreur</p>
                  <p style={styles.alertMessage}>{error}</p>
                </div>
              </div>
            )}
          </div>

          <div style={styles.footer}>
            <div style={styles.footerIcon}>ℹ️</div>
            <p style={styles.footerText}>
              Votre vote est anonyme et sécurisé. Une fois soumis, il ne pourra pas être modifié.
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
        
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        
        body {
          margin: 0;
          padding: 0;
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          min-height: 100vh;
        }
        
        input:focus {
          border-color: #4f46e5 !important;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.15), 0 4px 12px rgba(0, 0, 0, 0.08) !important;
          transform: translateY(-2px);
        }
        
        input:hover {
          border-color: #94a3b8;
        }
        
        button:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(79, 70, 229, 0.5), 0 5px 15px rgba(0, 0, 0, 0.15) !important;
        }
        
        button:active:not(:disabled) {
          transform: translateY(-1px);
        }
        
        .inputWrapper:hover .inputIcon {
          transform: scale(1.1);
        }
      `}</style>
    </div>
  )
}

const styles = {
  pageContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '50px 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif',
  },
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '32px',
    boxShadow: '0 30px 80px rgba(0, 0, 0, 0.4), 0 0 140px rgba(79, 70, 229, 0.35)',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.35)',
    backdropFilter: 'blur(25px)',
  },
  header: {
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '48px 40px',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.25)',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: '40px',
    fontWeight: '900',
    margin: '0 0 12px 0',
    textShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: '17px',
    margin: 0,
    opacity: 0.97,
    fontWeight: '600',
  },
  securityBadge: {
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
  lockIcon: {
    fontSize: '16px',
  },
  formContainer: {
    padding: '52px 44px',
    background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.6) 0%, rgba(255, 255, 255, 0.9) 100%)',
  },
  formGroup: {
    marginBottom: '32px',
  },
  label: {
    display: 'block',
    marginBottom: '10px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#1e293b',
  },
  labelText: {
    marginRight: '4px',
  },
  required: {
    color: '#ef4444',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '20px',
    fontSize: '26px',
    transition: 'transform 0.3s ease',
    pointerEvents: 'none',
    zIndex: 1,
  },
  input: {
    width: '100%',
    padding: '20px 20px 20px 60px',
    fontSize: '17px',
    border: '2px solid #e2e8f0',
    borderRadius: '16px',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
    background: '#ffffff',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06)',
    color: '#1e293b',
  },
  hint: {
    fontSize: '13px',
    color: '#64748b',
    margin: '8px 0 0 0',
  },
  loadingState: {
    padding: '48px',
    textAlign: 'center',
    color: '#64748b',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e2e8f0',
    borderTop: '4px solid #4f46e5',
    borderRadius: '50%',
    margin: '0 auto 16px',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: {
    margin: 0,
    fontSize: '15px',
  },
  emptyState: {
    padding: '48px',
    textAlign: 'center',
    background: '#f8fafc',
    borderRadius: '12px',
    border: '2px dashed #cbd5e0',
  },
  emptyIcon: {
    fontSize: '56px',
    display: 'block',
    marginBottom: '12px',
  },
  emptyText: {
    margin: 0,
    color: '#64748b',
  },
  candidatesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px',
    marginTop: '16px',
  },
  candidateCard: {
    position: 'relative',
    border: '3px solid #e2e8f0',
    borderRadius: '14px',
    padding: '24px 16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    background: 'white',
    animation: 'scaleIn 0.3s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
  },
  candidateCardSelected: {
    borderColor: '#4f46e5',
    background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)',
    transform: 'scale(1.03)',
    boxShadow: '0 8px 20px rgba(79, 70, 229, 0.25)',
  },
  candidateCardDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  hiddenRadio: {
    position: 'absolute',
    opacity: 0,
    width: 0,
    height: 0,
  },
  candidateContent: {
    textAlign: 'center',
  },
  candidateIcon: {
    fontSize: '52px',
    marginBottom: '12px',
    transition: 'transform 0.2s ease',
  },
  candidateLabel: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1e293b',
    lineHeight: '1.5',
  },
  checkBadge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    width: '30px',
    height: '30px',
    background: '#4f46e5',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '700',
    boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
  },
  submitButton: {
    width: '100%',
    padding: '22px 36px',
    fontSize: '19px',
    fontWeight: '800',
    color: 'white',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    border: 'none',
    borderRadius: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '14px',
    boxShadow: '0 10px 30px rgba(79, 70, 229, 0.45), 0 4px 12px rgba(0, 0, 0, 0.12)',
    position: 'relative',
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.65,
    cursor: 'not-allowed',
    transform: 'none',
  },
  buttonIcon: {
    fontSize: '22px',
  },
  buttonSpinner: {
    width: '20px',
    height: '20px',
    border: '3px solid rgba(255, 255, 255, 0.3)',
    borderTop: '3px solid white',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  alertSuccess: {
    marginTop: '24px',
    padding: '18px 20px',
    background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
    border: '2px solid #6ee7b7',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    animation: 'fadeIn 0.4s ease',
  },
  alertError: {
    marginTop: '24px',
    padding: '18px 20px',
    background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
    border: '2px solid #fca5a5',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    animation: 'fadeIn 0.4s ease',
  },
  alertIcon: {
    fontSize: '26px',
    flexShrink: 0,
  },
  alertTitle: {
    fontSize: '16px',
    fontWeight: '700',
    margin: '0 0 4px 0',
    color: '#1e293b',
  },
  alertMessage: {
    fontSize: '14px',
    margin: 0,
    color: '#475569',
    lineHeight: '1.5',
  },
  footer: {
    background: '#f8fafc',
    padding: '20px 28px',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
  },
  footerIcon: {
    fontSize: '20px',
    flexShrink: 0,
  },
  footerText: {
    fontSize: '13px',
    color: '#64748b',
    margin: 0,
    lineHeight: '1.6',
  },
}