import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8090',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
})

// Log outgoing requests for debugging
api.interceptors.request.use(
  (req) => {
    try {
      // avoid logging large bodies in production
      console.debug('[api] request', { method: req.method, url: req.url, params: req.params, data: req.data })
    } catch (e) { /* ignore logging errors */ }
    return req
  },
  (err) => {
    console.debug('[api] request error', err)
    return Promise.reject(err)
  }
)

// Centralized response error logging to surface Network / CORS / status issues
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Axios network error vs response error
    if (err.response) {
      console.error('[api] response error', {
        url: err.config?.url,
        status: err.response.status,
        data: err.response.data,
        headers: err.response.headers
      })
    } else if (err.request) {
      // request was made but no response - network error or CORS
      console.error('[api] no response received (network/CORS?)', { url: err.config?.url, request: err.request })
    } else {
      console.error('[api] request setup error', err.message)
    }
    return Promise.reject(err)
  }
)

export async function registerVoter(voter) {
  return api.post('/voter-service/api/voters', voter)
}

export async function findVoterByCin(cin) {
  return api.get(`/voter-service/api/voters/search/findByCin`, { params: { cin } })
}

export async function listCandidates() {
  return api.get('/vote-service/candidates').then((res) => {
    const payload = res?.data
    // HAL-style response: {_embedded: { candidates: [...] }, ... }
    if (payload && payload._embedded && Array.isArray(payload._embedded.candidates)) {
      return { ...res, data: payload._embedded.candidates }
    }
    // If the backend already returns an array, keep it; otherwise coerce to empty array
    if (Array.isArray(payload)) return { ...res, data: payload }
    return { ...res, data: [] }
  })
}

export async function submitVote(vote) {
  return api.post('/vote-service/votes', vote)
}

export async function getResults() {
  return api.get('/result-service/results')
}

export default api
