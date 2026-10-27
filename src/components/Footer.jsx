import e3itLogo from '../assets/e3it.svg'

export function Footer() {
  return(
    <div className="border-background-2 border-t-[5px] py-4">
        Copyright<br />
        Last Updated: 10/10/2026<br />
        Version: v0.0.1<br />
        <div className="flex justify-center">
          <img src={e3itLogo} className="h-[10vh]" alt="E3IT logo" />
        </div>
    </div>
  )
}
