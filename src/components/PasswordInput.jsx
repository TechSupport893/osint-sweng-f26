import { useState } from "react";

export function PasswordInput({
  id,
  visibilityLabel = "password",
  className,
  ...inputProps
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative w-full">
      <input
        {...inputProps}
        id={id}
        type={isVisible ? "text" : "password"}
        className={`${className} pr-16`}
      />
      <button
        type="button"
        aria-label={`${isVisible ? "Hide" : "Show"} ${visibilityLabel}`}
        aria-pressed={isVisible}
        onClick={() => setIsVisible((visible) => !visible)}
        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded border border-background-2 px-2 py-1 text-secondary hover:text-[#0099cb] focus-visible:outline focus-visible:outline-2"
      >
        <svg
          aria-hidden="true"
          viewBox={isVisible ? "0 5 8 4" : "0 2 8 2"}
          className="h-6 w-6"
          fill="currentColor"
        >
          <path
            d={
              isVisible
                ? "M 0 7 C 1 6 2 5 4 5 S 7 6 8 7 L 5 7 S 5 6 4 6 S 3 7 3 7 z C 1 8 2 9 4 9 S 7 8 8 7 L 5 7 S 5 8 4 8 S 3 7 3 7"
                : "M 0 2 C 4 3 4 3 8 2 C 7 3 6 4 4 4 C 2 4 1 3 0 2"
            }
          />
        </svg>
      </button>
    </div>
  );
}
