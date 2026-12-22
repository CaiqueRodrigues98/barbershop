const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "YouTube", href: "https://www.youtube.com/" },
];

export function SiteFooter() {
  return (
    <footer className="footer">
      <nav className="social-links" aria-label="Redes sociais">
        {socialLinks.map((social) => (
          <a key={social.label} href={social.href} target="_blank" rel="noreferrer">
            {social.label}
          </a>
        ))}
      </nav>
      <p>Barbearia Shop</p>
    </footer>
  );
}
