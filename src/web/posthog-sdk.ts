// The PostHog browser SDK this app loads: a copy pinned on ciunkos.com (same origin, never a CDN),
// checked by its Subresource Integrity hash. Copied from the owner's generated record of the
// vendored SDK (their site repo writes it with scripts/vendor-posthog.mjs); update all three values
// together when the vendored copy changes.
export const POSTHOG_SDK = {
  version: '1.467.1',
  src: '/vendor/posthog/1.467.1-938f9138/posthog.js',
  integrity: 'sha384-gC19ktzotTAxNT8yt2J7Wj0XZolxapBBrhskz8tX+6xx+aqEUs1iLHVvbDChMg+4',
} as const;
