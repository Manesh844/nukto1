// Inline script that sets data-theme on <html> BEFORE React hydrates,
// to prevent the dreaded light-flash on dark/purple themes.
export default function ThemeInit() {
  const code = `
(function(){
  try {
    var raw = localStorage.getItem('nukta-theme');
    var t = 'light';
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.state && parsed.state.theme) t = parsed.state.theme;
    }
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
