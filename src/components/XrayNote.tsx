/** A note that only appears in x-ray mode: how this part of the site is built or secured. */
export function XrayNote({ children }: { children: string }) {
  return (
    <p className="xray-note">
      <span className="sr-only">X-ray note: </span>
      {children}
    </p>
  )
}
