export default function Wordmark({ className = "" }) {
  return (
    <span className={`wordmark ${className}`.trim()}>
      Strings <em>of Hope</em>
    </span>
  );
}
