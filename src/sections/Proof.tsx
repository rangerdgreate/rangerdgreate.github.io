import { credentialDates, credentials } from '../data/credentials'
import { XrayNote } from '../components/XrayNote'
import { getProject } from '../data/projects'
import './proof.css'

const flagSlug = (subject: string) => subject.toLowerCase().replace(/[^a-z0-9]+/g, '_')

export function Proof() {
  const stellar = getProject('stellar')!
  return (
    <section id="proof" className="section proof" aria-labelledby="proof-title">
      <XrayNote>links · issuer verification pages · target _blank with rel noopener noreferrer</XrayNote>
      <div className="wrap">
        <h2 id="proof-title" className="marker">
          <span className="roman" aria-hidden="true">
            IV
          </span>
          <span>
            <span aria-hidden="true">· </span>Proof
          </span>
        </h2>
        <p className="lede proof__lede">Each credential links to the issuer’s own verification page.</p>
        <ul className="flags">
          {credentials.map((credential) => (
            <li key={credential.code}>
              <article className="flag corner-frame" aria-labelledby={`flag-${credential.code}`}>
                <span className="corner-frame__b" aria-hidden="true" />
                <p className="flag__status mono">
                  <span aria-hidden="true">⚑ </span>flag captured
                </p>
                <p className="flag__code mono">flag{`{oracle_${flagSlug(credential.subject)}}`}</p>
                <h3 id={`flag-${credential.code}`} className="flag__title">
                  {credential.title}
                </h3>
                <dl className="flag__dates mono">
                  <div>
                    <dt>Issued</dt>
                    <dd>
                      <time dateTime="2025-09-11">{credentialDates.issued}</time>
                    </dd>
                  </div>
                  <div>
                    <dt>Valid until</dt>
                    <dd>
                      <time dateTime="2027-09-11">{credentialDates.expires}</time>
                    </dd>
                  </div>
                </dl>
                <a className="btn flag__verify" href={credential.url} target="_blank" rel="noopener noreferrer">
                  Verify Credential
                  <span className="sr-only">
                    : {credential.subject} (opens in a new tab)
                  </span>
                </a>
              </article>
            </li>
          ))}
          <li>
            <article className="flag flag--workshop corner-frame" aria-labelledby="flag-stellar">
              <span className="corner-frame__b" aria-hidden="true" />
              <p className="flag__status mono">workshop · no certificate issued</p>
              <p className="flag__code mono">flag{'{stellar}'}</p>
              <h3 id="flag-stellar" className="flag__title">
                Stellar / Soroban workshop
              </h3>
              <p className="flag__detail">{stellar.note}</p>
              <a className="btn flag__verify" href={stellar.repository} target="_blank" rel="noopener noreferrer">
                Workshop repository<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </article>
          </li>
        </ul>
        <p className="proof__foot">
          Credentials are issued to “Ranger Wagayen.” Use the Oracle links to view the original issued credentials.
        </p>
      </div>
    </section>
  )
}
