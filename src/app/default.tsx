/**
 * Default export for the implicit `children` slot. Required alongside the
 * `@modal` parallel route so Next.js has a fallback when a soft-nav lands on
 * a route that doesn't supply content for this slot.
 */

import Home from "./page";

export default function RootDefault() {
  return <Home />;
}
