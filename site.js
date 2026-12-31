'use strict';
(() => {
  const repo = 'pablotheoggoat/complex-client-updates';
  const url = 'https://api.github.com/repos/' + repo + '/releases/latest';
  const button = document.getElementById('get');
  const retry = document.getElementById('retry');
  const status = document.getElementById('status');
  const digest = document.getElementById('digest');
  const pending = 'The Windows installer hasn’t been published yet.';
  async function check() {
    retry.hidden = true;
    status.textContent = 'Checking for the latest installer…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const result = await fetch(url, {signal: controller.signal, credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store', redirect:'error'});
      if (result.status === 404) {
        status.textContent = pending;
        return;
      }
      if (!result.ok) throw Error();
      const release = await result.json();
      if (release.draft !== false || release.prerelease !== false || !/^players-[1-9][0-9]{0,14}$/.test(release.tag_name) || !Array.isArray(release.assets)) throw Error();
      const base = 'https://github.com/' + repo + '/releases/download/' + release.tag_name + '/';
      const asset = name => release.assets.find(a => a.name === name && a.state === 'uploaded' && a.size > 0 && a.browser_download_url === base + name);
      const installer = asset('Install.exe');
      if (!installer || !asset('Install.exe.sha256')) {
        status.textContent = pending;
        return;
      }
      button.href = base + 'Install.exe';
      document.getElementById('symbol').setAttribute('d','M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3');
      document.getElementById('action').textContent = 'Download for Windows';
      digest.href = base + 'Install.exe.sha256';
      digest.hidden = false;
      status.textContent = 'Install.exe  ·  ' + (installer.size / 1048576).toFixed(1) + ' MB  ·  Windows x64';
    } catch {
      status.textContent = 'Couldn’t check GitHub for the installer.';
      retry.hidden = false;
    } finally {
      clearTimeout(timeout);
    }
  }
  retry.addEventListener('click',check);
  check();
})();
