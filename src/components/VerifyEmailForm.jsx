export function VerifyEmailForm() {
  const handleSubmit = (code) => {
    console.log("Verification code submitted:", code);
  };
  return (
    <div className="flex flex-col p-4 gap-4 border-background-2 rounded-2xl border-2 justify-center w-[50vw] self-center">
      <p>Please enter the verification code sent to your email.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const code = e.target.verificationCode.value;
          handleSubmit(code);
        }}
        className="flex flex-col gap-4 justify-center"
      >
        <div className="flex gap-2 items-center justify-center">
          <label htmlFor="verificationCode">Verification Code</label>
          <input
            className="border border-background-2 rounded-lg px-2 h-[6vh] w-auto"
            type="number"
            id="verificationCode"
            name="verificationCode"
            max="999999"
            min="0"
            length="6"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-background-2 border w-[50%] rounded-lg py-2 self-center"
        >
          Verify Email
        </button>
      </form>
    </div>
  );
}
