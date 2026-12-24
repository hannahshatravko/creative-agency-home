/* Shared markup for every page. Relative URLs work in subfolders and offline. */
(() => {
  const main = document.querySelector('main');
  const base = document.currentScript.getAttribute('src').split('js/')[0];
  const services = document.getElementById('services') ? '#services' : base + '#services';
  const contact = document.getElementById('contact') ? '#contact' : base + '#contact';
  const navigation = [
    { label: 'What we do', href: base + '#services', headerHref: services },
    // The Work link always targets the homepage, even on cases with their own #results.
    { label: 'Work', href: base + '#results' },
    { label: 'About', href: main.classList.contains('about-page') ? '#top' : base + 'about/' },
  ];

  const email = 'contact@andersenlab.com';
  const offices = [
    { city: "Munich", address: "3 Rosa-Bavarese St., Munich, 80639, Germany", phone: "+49 22 198 253 169" },
    { city: "Krakow", address: "18 B3 Pokoju Ave., Kraków, <span class=\"nowrap\">31-564</span>, Poland", phone: "+48 22 390 64 08" },
    { city: "Warsaw", address: "1 Rondo Daszyńskiego, 23rd&nbsp;floor, Warsaw, <span class=\"nowrap\">00-843</span>, Poland", phone: "+48 22 390 64 08" },
    { city: "London", address: "1 St Katharine's Way, 6th&nbsp;floor, London E1W 1YL, UK", phone: "+44 207 048 6755" },
  ];

  function link(label, href, classes) {
    const current = href === '#top' ? ' aria-current="page"' : '';
    return `<a href="${href}" class="${classes}"${current}><span class="roll" data-roll>${label}</span></a>`;
  }
  const footerLink = (label, href) => link(label, href, 'footer-link t-body-m');

  main.insertAdjacentHTML('beforebegin', `
  <div class="andersen-strip" data-figma="512:12721">
    <p class="t-caption-xs andersen-strip__text">Andersen Creative Agency is part of Andersen, a global software development company <a class="andersen-strip__link" href="https://andersenlab.com" target="_blank" rel="noopener">andersenlab.com</a></p>
  </div>
  <div class="progressive-blur is-hidden" aria-hidden="true">
    <div class="progressive-blur__layer is--1"></div>
    <div class="progressive-blur__layer is--2"></div>
    <div class="progressive-blur__layer is--3"></div>
  </div>
  <header class="site-header" data-header-theme="dark" data-figma="192:1021">
    <a href="${base || '#top'}" class="site-header__logo" aria-label="Andersen Creative Agency, home"><span class="t-logo-andersen">Andersen</span><span class="t-logo-creative-agency">Creative Agency</span></a>
    <nav class="site-header__menu" aria-label="Main">
      <!-- To restore the desktop and mobile dropdown, uncomment the block and skip What we do in the header loop. -->
      <!--
      <div class="nav-dropdown">
        <a href="${services}" class="nav-item t-body-m-tight" aria-haspopup="true" aria-expanded="false"><span class="roll" data-roll>What we do</span></a>
        <div class="mega-menu" data-figma="192:1022">
          <div class="mega-menu__col"><p class="mega-menu__title t-heading-card">Brand strategy &amp; Product design</p><a href="#" class="menu-link t-body-m">Brand strategy</a><a href="#" class="menu-link t-body-m">UI/UX audit</a><a href="#" class="menu-link t-body-m">Accessibility compliance</a><a href="#" class="menu-link t-body-m">UI/UX design</a></div>
          <div class="mega-menu__col"><p class="mega-menu__title t-heading-card">Marketing Growth &amp; AI Visibility</p><a href="#" class="menu-link t-body-m">SEO</a><a href="#" class="menu-link t-body-m">AI visibility</a><a href="#" class="menu-link t-body-m">Performance marketing</a></div>
          <div class="mega-menu__col"><p class="mega-menu__title t-heading-card">Customer Experience</p></div>
        </div>
      </div>
      -->
      ${navigation.map(({ label, href, headerHref }) => link(label, headerHref || href, 'nav-item t-body-m-tight')).join('')}
    </nav>
    <div class="site-header__right">
      <a href="${contact}" class="btn btn--primary btn--s site-header__cta" tabindex="-1"><span class="btn__label t-button-s">Book a free call</span><span class="btn__icon"><svg class="btn__arrow" width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3.375 9H14.625M10.125 13.5L14.625 9L10.125 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
    </div>
  </header>
  <a href="#top" class="to-top" aria-label="Back to top"><svg class="to-top__arrow" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 16.500v-13M4.500 9 10 3.500 15.500 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`);

  // The home and About footer belongs to the sticky stack. Cases end the stack first.
  main.insertAdjacentHTML(main.classList.contains('page') ? 'beforeend' : 'afterend', `
  <footer class="10-footer site-footer grain-dark" data-theme="dark" data-figma="331:35669">
    <img class="graphic footer-dawn" src="${base}assets/footer-dawn.webp" loading="lazy" decoding="async" alt="" aria-hidden="true">
    <div class="top">
      <div class="footer-about">
        <p class="t-body-lead-light">A creative agency backed by Andersen,<br>a global IT company.</p>
        <p class="t-body-m-tight">Part of <a href="https://andersenlab.com" class="u-link" target="_blank" rel="noopener">andersenlab.com</a></p>
      </div>
      <nav class="footer-nav" aria-label="Footer">
        <div class="footer-col">
          <p class="t-body-s">Company</p>
          ${navigation.map(({ label, href }) => footerLink(label, href)).join('')}
        </div>
        <div class="footer-col">
          <p class="t-body-s">Contact</p>
          ${footerLink(email, 'mailto:' + email)}
          <div class="socials">
            <a class="social" href="https://www.behance.net/andersenlab_design" target="_blank" rel="noopener" aria-label="Behance"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><clipPath id="sc6512"><rect width="32" height="32" rx="16"/></clipPath><path clip-path="url(#sc6512)" fill="currentColor" fill-rule="evenodd" d="M32 32H0V0H32V32ZM8.72754 10.1816V20.3633H13.6074C14.0518 20.3642 14.4957 20.3075 14.9258 20.1934C15.3533 20.0792 15.7342 19.9032 16.0684 19.665C16.4024 19.4278 16.668 19.1216 16.8652 18.7461C17.0626 18.3704 17.1611 17.9253 17.1611 17.4121C17.1611 16.7751 17.0088 16.2304 16.7031 15.7793C16.3974 15.3281 15.9339 15.0117 15.3135 14.8311C15.7641 14.6127 16.1057 14.3326 16.3359 13.9902C16.5661 13.6478 16.6816 13.2192 16.6816 12.7061C16.6816 12.2309 16.6037 11.8322 16.4482 11.5088C16.2928 11.1854 16.0745 10.9264 15.793 10.7314C15.5112 10.5364 15.1729 10.3959 14.7773 10.3105C14.3819 10.2252 13.9448 10.1817 13.4658 10.1816H8.72754ZM21.1748 12.6074C20.6202 12.6074 20.1142 12.7077 19.6582 12.9072C19.2023 13.1067 18.8093 13.3797 18.4805 13.7266C18.1516 14.0735 17.8974 14.4845 17.7188 14.96C17.5402 15.4353 17.4512 15.9483 17.4512 16.499C17.4512 17.0688 17.5386 17.5919 17.7119 18.0674C17.8852 18.5427 18.1322 18.9506 18.4521 19.293C18.7721 19.6354 19.1626 19.8998 19.623 20.085C20.0834 20.27 20.6007 20.3633 21.1738 20.3633C22.0012 20.3632 22.706 20.1721 23.2891 19.792C23.8721 19.4118 24.3052 18.7798 24.5869 17.8955H22.8242C22.7584 18.1238 22.5796 18.3409 22.2881 18.5449C21.9967 18.7488 21.6493 18.8515 21.2451 18.8516C20.6809 18.8516 20.2477 18.7038 19.9473 18.4092C19.6468 18.1153 19.4817 17.6397 19.4541 16.9863H24.7148C24.7522 16.4156 24.7048 15.8688 24.5732 15.3457C24.4417 14.8228 24.2276 14.3571 23.9316 13.9482C23.6357 13.5395 23.2571 13.2143 22.7969 12.9717C22.3356 12.7291 21.7951 12.6075 21.1748 12.6074ZM13.3535 15.8291C13.8326 15.8291 14.2182 15.9403 14.5098 16.1641C14.8013 16.3869 14.9473 16.761 14.9473 17.2832C14.9472 17.5488 14.9021 17.7679 14.8135 17.9385C14.7238 18.1091 14.6032 18.245 14.4531 18.3447C14.303 18.4444 14.1288 18.5154 13.9316 18.5586C13.7281 18.6017 13.5194 18.6239 13.3105 18.623L10.9424 18.624V15.8291H13.3535ZM21.1172 14.1318C21.6061 14.1318 21.9709 14.2652 22.2109 14.5312C22.4499 14.7973 22.6168 15.1871 22.7119 15.6992H19.4541C19.463 15.5572 19.4944 15.3955 19.5459 15.2148C19.5974 15.0343 19.6865 14.8638 19.8135 14.7021C19.9406 14.5404 20.1098 14.4055 20.3213 14.2959C20.5319 14.1872 20.7974 14.1319 21.1172 14.1318ZM13.0137 11.9229C13.2057 11.922 13.3975 11.9394 13.5859 11.9727C13.7688 12.0059 13.9301 12.0652 14.0713 12.1504C14.2126 12.2357 14.3257 12.355 14.4102 12.5068C14.4946 12.6587 14.5371 12.8537 14.5371 13.0908C14.538 13.5185 14.4113 13.827 14.1572 14.0176C13.903 14.2072 13.5782 14.3027 13.1836 14.3027L10.9424 14.3047V11.9229H13.0137ZM19.1113 10.6982V11.8398H23.1816V10.6982H19.1113Z"/></svg></a>
            <a class="social" href="https://dribbble.com/andersen-design" target="_blank" rel="noopener" aria-label="Dribbble"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><clipPath id="sc6283"><rect width="32" height="32" rx="16"/></clipPath><path clip-path="url(#sc6283)" fill="currentColor" fill-rule="evenodd" d="M32 32H0V0H32V32ZM16 8C11.5888 8 8 11.5888 8 16C8 20.4112 11.5888 24 16 24C20.4112 24 24 20.4112 24 16C24 11.5888 20.4112 8 16 8ZM17.2363 17.25C17.8647 18.8503 18.4027 20.497 18.7627 22.2129C17.9185 22.5878 16.9851 22.7998 16 22.7998C14.4043 22.7998 12.9426 22.2492 11.7842 21.333C13.0433 19.3912 14.9721 17.9365 17.2363 17.25ZM20.0996 16.7998C20.9991 16.7998 21.8673 16.9279 22.6953 17.1533C22.3814 18.9959 21.334 20.5829 19.8574 21.6006C19.5018 20.026 19.0043 18.5078 18.4346 17.0254C18.9841 16.9308 19.5226 16.7999 20.0996 16.7998ZM16.0713 14.6279C16.3247 15.1285 16.5804 15.6257 16.8066 16.1416C14.3818 16.9 12.2999 18.4394 10.9033 20.4951C9.84634 19.2971 9.2002 17.7277 9.2002 16C9.2002 15.8344 9.21303 15.6724 9.22461 15.5098C9.74266 15.5629 10.2662 15.5996 10.7998 15.5996C12.6572 15.5996 14.4182 15.2251 16.0713 14.6279ZM21.2012 11.6191C22.1847 12.7863 22.7814 14.2893 22.7969 15.9355C21.9331 15.7189 21.03 15.5996 20.0996 15.5996C19.3686 15.5996 18.6625 15.6948 17.9707 15.8301C17.7297 15.2717 17.4649 14.7287 17.1934 14.1875C18.6571 13.5256 20.0166 12.6709 21.2012 11.6191ZM13.1143 9.84668C13.9992 11.0168 14.7795 12.2658 15.498 13.5547C14.0199 14.0682 12.4548 14.4004 10.7998 14.4004C10.3329 14.4004 9.87274 14.3688 9.41602 14.3242C9.91917 12.3341 11.2926 10.7004 13.1143 9.84668ZM16 9.2002C17.6569 9.2002 19.1714 9.79095 20.3496 10.7715C19.2487 11.7407 17.9895 12.5297 16.6318 13.1348C15.9245 11.8484 15.1569 10.6006 14.2949 9.42383C14.8405 9.28327 15.4098 9.2002 16 9.2002Z"/></svg></a>
          </div>
        </div>
      </nav>
    </div>
    <div class="footer-offices">
      <h2 class="t-body-s">Our offices</h2>
      <ul class="footer-offices__list">
        ${offices.map(({ city, address, phone }) => `
          <li class="footer-col">
            <h3 class="t-body-m">${city}</h3>
            <address class="t-body-m">${address}</address>
            ${footerLink(phone, 'tel:' + phone.replace(/\s/g, ''))}
          </li>`).join('')}
      </ul>
    </div>
    <div class="wordmark-row">
      <p class="t-display-wordmark" data-reveal="chars">Andersen Creative Agency</p>
    </div>
    <div class="bottom">
      <p class="t-body-s">© 2026 Andersen Creative Agency</p>
      <a href="#" class="footer-link t-body-s"><span class="roll" data-roll>Privacy Policy</span></a>
    </div>
  </footer>`);

  // A downloaded copy has no web server to resolve folder links to index.html.
  if (location.protocol === 'file:') {
    for (const link of document.links) {
      if (link.protocol === 'file:' && link.pathname.endsWith('/')) link.pathname += 'index.html';
    }
  }
})();
