import heroBg from "../assets/hero.jpg";

export function Title({ children }) {
  return (
  <div
            id="title-container"
            className="h-40 shrink-0 flex items-center justify-center w-screen"
            style={{
              backgroundImage: `url(${heroBg})`,
              backgroundPosition: "center",
              backgroundSize: "cover",
              backgroundRepeat: "no-repeat",
            }}
          >
            <p id="title" className="font-space font-bold text-6xl text-primary" >{children}</p>
          </div>
  );
}
