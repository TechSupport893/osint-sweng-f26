import e3itLogo from "../assets/e3it.svg";

export function Footer() {
  return (
    <div className="flex flex-col border-background-2 border-t-[5px] py-4 gap-2">
      Last Updated: 12/14/2026
      <br />
      <div className="flex justify-center">
        <img src={e3itLogo} className="h-[max(10vh,4rem)]" alt="E3IT logo" />
      </div>
    </div>
  );
}
