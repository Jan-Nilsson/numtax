/* Applies the saved (or system) colour theme before the first paint so that
   pages do not flash the default dark theme. theme.js takes over after load. */
(function () {
  try {
    var theme = localStorage.getItem('numtax-theme');
    if (theme !== 'dark' && theme !== 'light') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = theme;
  } catch (error) {
    /* Storage can be unavailable (private mode): keep the default theme. */
  }
})();
