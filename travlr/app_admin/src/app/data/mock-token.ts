// Builds a mock JWT for the unit tests. The signature is fake, so the real API
// would reject it, but the Angular app only reads the payload.
export function mockToken(secondsLeft: number = 3600, name: string = 'Mock User', role: string = 'admin'): string {
  const payload = {
    email: 'mock@travlr.test',
    name: name,
    role: role,
    exp: Math.floor(Date.now() / 1000) + secondsLeft
  };
  const encode = (value: object) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return encode({ alg: 'HS256', typ: 'JWT' }) + '.' + encode(payload) + '.mock-signature';
}
