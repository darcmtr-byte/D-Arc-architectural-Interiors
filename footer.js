(() => {
  const main = document.querySelector("main");
  if (!main) {
    throw new Error("Cannot render the shared footer: main element not found.");
  }

  if (document.querySelector("body > .site-footer, body > .contact-footer")) {
    throw new Error("Cannot render the shared footer: a page footer already exists.");
  }

  const footer = document.createElement("footer");
  footer.className = "site-footer home-footer";
  footer.innerHTML = `
    <div class="footer-content section-wrap">
      <div class="footer-about">
        <a class="footer-brand" href="home.html" aria-label="D-Arc home">
          <img src="images/d-arc-logo%201.png" alt="D-Arc Architectural Interior">
        </a>
        <p>Our commitment to thoughtful design and client satisfaction drives us to create spaces that combine functionality, comfort, and timeless aesthetics. From architectural planning to personalised interiors, we bring ideas to life through carefully considered design solutions.</p>
      </div>
      <div class="footer-contact">
        <h2>Contacts</h2>
        <a class="contact-icon contact-icon--location" href="https://maps.google.com/?q=Therur%2C+Kannur%2C+Kerala+670595">Therur, Kannur, Kerala 670595</a>
        <a class="contact-icon contact-icon--phone" href="tel:+917907009322">+91 7907 009 322</a>
        <a class="contact-icon contact-icon--email" href="mailto:info@darcinterior.com">info@darcinterior.com</a>
      </div>
    </div>`;

  main.after(footer);
})();
