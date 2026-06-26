/* ===================================================================
   Matthew Elias Moutos — Research Portfolio
   Shared script: password gate + scrollspy + mobile menu
   ===================================================================

   ▸ TO CHANGE THE CASE-STUDY PASSWORD: edit the CORRECT value below.
   ▸ TO REMOVE THE PASSWORD GATE ENTIRELY: set GATE_ENABLED = false.
   NOTE: this is a *light* deterrent only. On a public site the page
   files are still reachable by direct URL — keep all content public-safe.
*/

const GATE_ENABLED = true;
const CORRECT       = 'research';            // password to share with recruiters
const SESSION_KEY   = 'portfolio_unlocked';
const caseStudyRe   = /case-study-\d+\.html/;

/* ── Case-study page guard: redirect to home if not unlocked ── */
(function () {
  if (!GATE_ENABLED) return;
  if (document.body.dataset.casestudy === 'true') {
    if (sessionStorage.getItem(SESSION_KEY) !== '1') {
      // remember where they wanted to go, then send home to unlock
      sessionStorage.setItem('portfolio_pending', window.location.pathname.split('/').pop());
      window.location.replace('index.html');
    }
  }
})();

/* ── Scrollspy (only fires where #sections exist) ── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('#sidebar .nav-links a').forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`#sidebar a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach(s => observer.observe(s));
})();

/* ── Password gate (modal lives on index.html) ── */
(function () {
  const modal = document.getElementById('cs-modal');
  if (!modal || !GATE_ENABLED) return;
  const input  = document.getElementById('pw-input');
  const btn    = document.getElementById('pw-submit');
  const errMsg = document.getElementById('pw-error');
  let pendingUrl = null;

  function openModal(url) {
    pendingUrl = url;
    errMsg.textContent = '';
    input.value = '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.focus(), 50);
  }
  function closeModal() { modal.classList.remove('open'); document.body.style.overflow = ''; }
  function attempt() {
    if (input.value === CORRECT) {
      sessionStorage.setItem(SESSION_KEY, '1');
      closeModal();
      if (pendingUrl) window.location.href = pendingUrl;
    } else {
      errMsg.textContent = 'Incorrect password. Please try again.';
      input.value = ''; input.focus();
    }
  }
  btn.addEventListener('click', attempt);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') attempt(); else errMsg.textContent = ''; });
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // Intercept case-study links (cards + sidebar)
  document.querySelectorAll('a[href]').forEach((link) => {
    if (caseStudyRe.test(link.getAttribute('href'))) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const url = link.getAttribute('href');
        if (sessionStorage.getItem(SESSION_KEY) === '1') window.location.href = url;
        else openModal(url);
      });
    }
  });

  // If they were sent home to unlock, re-open the modal targeting their page
  const pending = sessionStorage.getItem('portfolio_pending');
  if (pending && sessionStorage.getItem(SESSION_KEY) !== '1') {
    sessionStorage.removeItem('portfolio_pending');
    openModal(pending);
  }
})();

/* ── Mobile hamburger ── */
(function () {
  const btn      = document.querySelector('.hamburger');
  const sidebar  = document.getElementById('sidebar');
  const backdrop = document.querySelector('.nav-backdrop');
  if (!btn) return;
  function setOpen(open) {
    btn.setAttribute('aria-expanded', open);
    btn.classList.toggle('open', open);
    sidebar.classList.toggle('open', open);
    backdrop.classList.toggle('visible', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', () => setOpen(!sidebar.classList.contains('open')));
  backdrop.addEventListener('click', () => setOpen(false));
  sidebar.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => { if (window.innerWidth <= 768) setOpen(false); })
  );
})();
