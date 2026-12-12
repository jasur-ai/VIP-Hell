import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <p className="overline">404</p>
      <h1 className="scene-title">Bu xona yo'q</h1>
      <p className="tagline">Lekin u sizni kutayotgan edi. Eshikni boshqa tomondan oching.</p>
      <div className="actions" style={{ width: "100%", maxWidth: 320 }}>
        <Link className="action primary" href="/" style={{ textAlign: "center", textDecoration: "none", display: "block" }}>
          Qabulxonaga qaytish
        </Link>
      </div>
    </div>
  );
}
