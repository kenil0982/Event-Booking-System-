export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">e</span>
          <div>
            <strong>EventHub</strong>
            <p>Discover and book unforgettable events.</p>
          </div>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} EventHub · Made with 💙 for live experiences</p>
      </div>
    </footer>
  );
}
