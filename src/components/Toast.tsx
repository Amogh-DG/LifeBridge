// Always mounted so screen readers announce the text when it appears.
export default function Toast({ message }: { message: string }) {
  return (
    <p
      role="status"
      className="toast-in fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-md bg-text px-4 py-3 text-sm text-bg shadow-2 empty:hidden print:hidden"
    >
      {message}
    </p>
  );
}
