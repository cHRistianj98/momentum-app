/**
 * `crypto.randomUUID()` działa tylko w bezpiecznym kontekście (HTTPS albo localhost).
 * iPhone otwierający serwer deweloperski po adresie z sieci lokalnej (http://192.168.x.x:5180)
 * go nie ma — aplikacja wywracała się wtedy przy starcie (biały ekran).
 * `crypto.getRandomValues()` jest dostępne zawsze, więc z niego składamy UUID v4.
 * Moduł importujemy jako pierwszy w main.tsx, zanim cokolwiek wygeneruje identyfikator.
 */
if (typeof crypto !== 'undefined' && typeof crypto.randomUUID !== 'function') {
  const randomUUID = (): `${string}-${string}-${string}-${string}-${string}` => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // wersja 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // wariant RFC 4122
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  };
  Object.defineProperty(crypto, 'randomUUID', { value: randomUUID, configurable: true, writable: true });
}

export {};
