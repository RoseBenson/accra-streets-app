// The public address of the app, and the QR code for it. NO DOM. The poster and the share screen both use these.
import { encodeQr, qrPath, qrBox } from "./qr.js";
export const ADDRESS = "https://rosebenson.github.io/accra-streets-app/";
export const qrFor = (text = ADDRESS) => { const qr = encodeQr(text, { ecc: "M" }); return { qr, path: qrPath(qr, 3), box: qrBox(qr, 3) }; };
/** An SVG string of the QR code (our own data only), with a title for screen readers. */
export const qrSvg = (text = ADDRESS, size = 220) => { const { path, box } = qrFor(text); return `<svg viewBox="0 0 ${box} ${box}" width="${size}" height="${size}" class="qr" role="img" aria-label="QR code for ${text}"><rect width="${box}" height="${box}" fill="#fff"/><path d="${path}" fill="#1B1740"/></svg>`; };
