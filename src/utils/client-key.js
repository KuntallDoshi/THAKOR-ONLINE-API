const { ipKeyGenerator } = require('express-rate-limit');

function firstForwardedAddress(value) {
  const header = Array.isArray(value) ? value[0] : value;
  return typeof header === 'string' ? header.split(',')[0].trim() : '';
}

/**
 * IISNode communicates through a Windows named pipe, so Express can receive
 * an undefined socket address. Prefer the IIS forwarded address and always
 * return a stable fallback instead of letting the rate limiter throw.
 */
function clientKey(req) {
  const address =
    req.ip ||
    firstForwardedAddress(req.headers?.['x-forwarded-for']) ||
    req.socket?.remoteAddress ||
    req.connection?.remoteAddress;

  return address ? ipKeyGenerator(address) : 'iisnode-unknown-client';
}

module.exports = { clientKey, firstForwardedAddress };
