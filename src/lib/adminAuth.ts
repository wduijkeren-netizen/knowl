import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const ADMIN_COOKIE = 'knowl_admin'
export const ADMIN_TTL_SECONDS = 8 * 60 * 60
export const MIN_CODE_LENGTH = 8

/** Vergelijkt de ingevoerde code met de ingestelde code, zonder via de rekentijd iets te verraden. */
export function codeMatches(input: string, secret: string) {
  if (secret.length < MIN_CODE_LENGTH) return false
  const a = createHash('sha256').update(input).digest()
  const b = createHash('sha256').update(secret).digest()
  return timingSafeEqual(a, b)
}

function sign(userId: string, exp: number, secret: string) {
  return createHmac('sha256', `knowl-admin:${secret}`).update(`${userId}.${exp}`).digest('base64url')
}

/** Toegangsbewijs voor één gebruiker, geldig tot `exp`. Verandert de code, dan vervallen alle bewijzen. */
export function makeAdminToken(userId: string, secret: string, now = Date.now()) {
  const exp = Math.floor(now / 1000) + ADMIN_TTL_SECONDS
  return `${exp}.${sign(userId, exp, secret)}`
}

export function verifyAdminToken(token: string | undefined, userId: string, secret: string, now = Date.now()) {
  if (!token || secret.length < MIN_CODE_LENGTH) return false
  const [expRaw, sig] = token.split('.')
  const exp = Number(expRaw)
  if (!Number.isInteger(exp) || exp * 1000 <= now || !sig) return false
  const expected = Buffer.from(sign(userId, exp, secret))
  const given = Buffer.from(sig)
  return given.length === expected.length && timingSafeEqual(given, expected)
}
