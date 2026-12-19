import markUrl from "../../assets/axora-mark.png";

/** The real Axora mark + wordmark; links to the top of the page. */
export default function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Axora Technologies home">
      <img src={markUrl} alt="" width="30" height="30" />
      <span className="logo-word">
        Axora<small>Technologies</small>
      </span>
    </a>
  );
}
