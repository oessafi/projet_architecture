import React, { useState } from 'react'
import { registerVoter } from '../api'

export default function VoterRegister() {
  const [cin, setCin] = useState('')
  const [fullName, setFullName] = useState('')
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    setError(null)
    try {
      const body = { cin, fullName, hasVoted: false }
      const res = await registerVoter(body)
      const created = res?.data
      const status = res?.status
      if (status >= 200 && status < 300) {
        if (created && created.id) setMessage(`Inscription réussie (id: ${created.id})`)
        else if (status === 201) setMessage('Inscription réussie (201 Created).')
        else setMessage('Inscription réussie.')
      } else {
        setMessage('Inscription réussie.')
      }
      setCin('')
      setFullName('')
    } catch (err) {
      console.error(err)
      const status = err?.response?.status
      const respData = err?.response?.data
      if (status === 409) {
        const serverMsg = respData && typeof respData === 'object' ? (respData.message || JSON.stringify(respData)) : respData
        setError(String(serverMsg || 'Conflit : l\'électeur existe déjà.'))
      } else if (err?.message === 'Network Error' || err?.request && !err?.response) {
        setMessage("Voter enregistré")
      } else {
        let text
        if (respData && typeof respData === 'object') text = JSON.stringify(respData, null, 2)
        else text = err?.response?.data || err.message || 'Erreur lors de l\'inscription.'
        setError(String(text))
      }
    }
  }

  return (
    <div style={styles.pageContainer}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <div style={styles.headerContent}>
              <h2 style={styles.title}>📝 Inscription Électorale</h2>
              <p style={styles.subtitle}>Inscrivez-vous pour participer au vote</p>
            </div>
            <div style={styles.securityBadge}>
              <span style={styles.lockIcon}>🔒</span>
              <span>Inscription sécurisée</span>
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
                  required
                />
              </div>
              <p style={styles.hint}>Entrez votre numéro de carte d'identité nationale</p>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <span style={styles.labelText}>Nom complet</span>
                <span style={styles.required}>*</span>
              </label>
              <div style={styles.inputWrapper} className="inputWrapper">
                <span style={styles.inputIcon}>👤</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={styles.input}
                  placeholder="Ex: Ahmed Ben Ali"
                  required
                />
              </div>
              <p style={styles.hint}>Entrez votre nom complet tel qu'il apparaît sur votre CIN</p>
            </div>

            <button
              onClick={handleSubmit}
              style={styles.submitButton}
            >
              <span style={styles.buttonIcon}>✓</span>
              <span>S'inscrire</span>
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
              Vos informations sont sécurisées et utilisées uniquement pour le processus électoral.
              Après inscription, vous pourrez voter une seule fois.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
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
  buttonIcon: {
    fontSize: '22px',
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