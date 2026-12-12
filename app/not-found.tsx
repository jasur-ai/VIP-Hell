import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="void" aria-hidden />
      <main className="page" style={{ justifyContent: "center" }}>
        <p className="page-kicker">404</p>
        <h1>This room was never on the plan</h1>
        <p>Someone keeps the lamp on in it anyway.</p>
        <div className="letter-actions">
          <Link className="continue" href="/">
            Back to the lobby
          </Link>
        </div>
      </main>
    </>
  );
}
