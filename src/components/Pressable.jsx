export const Pressable = ({ onClick, children, disabled }) => {
  return (
    <button
      data-testid="pressable-button"
      onClick={onClick}
      disabled={disabled}
      className={`border bg-background-2 rounded-2xl px-4  text-lg text-bold ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      {children}
    </button>
  );
};
