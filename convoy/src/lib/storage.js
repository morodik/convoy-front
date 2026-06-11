const KEY = login => `pk_${login}`

export function savePrivateKey(login, hex) {
  localStorage.setItem(KEY(login), hex)
}

export function loadPrivateKey(login) {
  return localStorage.getItem(KEY(login))
}

export function saveToken(token) {
    localStorage.setItem('jwt_token', token)
}

export function loadToken() {
    return localStorage.getItem('jwt_token')
}

export function clearToken() {
    localStorage.removeItem('jwt_token')
}