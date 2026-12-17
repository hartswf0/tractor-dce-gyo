// Single-file build only: unpacks the LDraw part files carried inside the page (gzip, base64) before the bench starts.
import { gunzipSync, strFromU8 } from '../../vendor/fflate/browser.js';

globalThis.LEGOMORPH_PACK = (async () => {
  const bin = Uint8Array.from(atob(document.getElementById('legomorph-pack').textContent), (c) => c.charCodeAt(0));
  const pack = JSON.parse(strFromU8(gunzipSync(bin)));
  return { list: pack.list, files: new Map(Object.entries(pack.files)) };
})();
