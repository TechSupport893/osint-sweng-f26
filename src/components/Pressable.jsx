

export const Pressable = ({ onClick, children }) => {
    return (
      <button
        onClick={onClick}
        className={`border bg-background-2 rounded-2xl px-4  text-lg text-bold cursor-pointer`}
      >
        {children}
      </button>
    );
}