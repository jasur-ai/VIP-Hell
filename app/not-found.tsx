import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="shade" aria-hidden />
      <div className="wrap">
        <section className="page centered">
          <p className="kicker">404</p>
          <h1>This room does not exist</h1>
          <p>It was never on the floor plan. Someone has been keeping the lamp on in it anyway.</p>
          <div className="story-actions" style={{ width: "100%", maxWidth: 320 }}>
            <Link className="primary" href="/" style={{ textAlign: "center", textDecoration: "none", display: "block" }}>
              Back to the lobby
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
