// The site's one flag. It's hidden (in plain sight) in an HTML comment in index.html and in a
// console message; entering it in the terminal (`flag <value>`) starts red team mode. The
// terminal compares SHA-256 digests rather than strings, which is the habit, not a secret.
export const FLAG = 'flag{n0th1ng_g3ts_1n}'
// sha256("flag{n0th1ng_g3ts_1n}"), checked by tests/terminal.spec.ts.
const FLAG_SHA256 = '9ef800afde7c8b88f8b6e0436fcddc1e25aff15b0a43d48ce197521e819d84be'

const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

export const sha256 = async (value: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))

export const isFlag = async (value: string) => (await sha256(value.trim())) === FLAG_SHA256

export const announceFlag = () => {
  console.log(
    '%cranger.sec%c\nYou opened the console, so you think like an attacker. Good.\n' +
      `There is one flag on this site: ${FLAG}\n` +
      'Press ~ to open the terminal and submit it with: flag <value>',
    'font: 700 16px Georgia, serif; color: #5B8CFF',
    'font: 12px monospace; color: inherit',
  )
}
