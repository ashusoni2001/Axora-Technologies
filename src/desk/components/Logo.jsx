import markUrl from "../assets/axora-mark.webp";

/** The real mark and wordmark; links to the home page. */
export default function Logo() {
  return (
    <a className="logo" href="/" aria-label="Axora Technologies home">
      <img src={markUrl} alt="" width="34" height="30" />
      <span className="logo-word">
        Axora<small>Technologies</small>
      </span>
    </a>
  );
}
