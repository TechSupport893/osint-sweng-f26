import { useState, useRef } from "react";

export function VerifyEmailForm() {
  const [code, setCode] = useState(Array(6).fill(""));
  const inputsRef = useRef([]);
  const handleSubmit = (code) => {
    console.log("Verification code submitted:", code.join(""));
  };
  const handleChange = (value, index) => {
    if (isNaN(Number(value))) return; // Accept only numbers

    const newCode = [...code];
    newCode[index] = value.substring(value.length - 1);
    setCode(newCode);

    if (value && index < 5) {
      inputsRef.current[index + 1].focus();
    }

    if (newCode.every((num) => num !== "")) {
      handleSubmit(newCode);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      // Focus previous input on backspace if current is empty
      inputsRef.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (!/^\d+$/.test(pastedData)) return; // Only process if numeric

    const pastedChars = pastedData.slice(0, 6).split("");
    const newCode = [...code];

    pastedChars.forEach((char, index) => {
      newCode[index] = char;
      inputsRef.current[index].value = char;
    });

    setCode(newCode);

    // Focus the appropriate input after paste
    const focusIndex = Math.min(pastedChars.length, 5);
    inputsRef.current[focusIndex].focus();

    if (newCode.every((num) => num !== "")) {
      handleSubmit(newCode);
    }
  };

  return (
    <div className="flex flex-col p-4 gap-4 border-background-2 rounded-2xl border-2 justify-center  w-65 md:w-80 self-center">
      <p>Please enter the verification code sent to your email.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(code);
        }}
        className="flex flex-col gap-4 justify-center"
      >
        <div className="flex gap-1 items-center justify-center">
          {code.map((num, index) => (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={num}
              ref={(el) => (inputsRef.current[index] = el)}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={(e) => handlePaste(e, index)}
              className="border-background-2 rounded-xl border-2 w-8 h-12 text-center p-2"
            />
          ))}
        </div>
        <button
          type="submit"
          className={` ${!code.every((num) => num !== "") ? "border-background-2" : " border-background-1 disabled:cursor-not-allowed"} border w-[50%] rounded-lg py-2 self-center`}
          disabled={!code.every((num) => num !== "")}
        >
          Verify Email
        </button>
      </form>
    </div>
  );
}
