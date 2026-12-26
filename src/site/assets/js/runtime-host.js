// Only the two established public entry points may contact live services.
// An arbitrary preview, local fixture, or copied build must fail closed.
export const LIVE_SERVICE_HOSTS = Object.freeze([
  'dtlabkr.dpdns.org',
  'kpa100plus-debug.github.io'
]);

export function isLiveServiceHost(hostname = globalThis.location?.hostname) {
  return typeof hostname === 'string' && LIVE_SERVICE_HOSTS.includes(hostname);
}
