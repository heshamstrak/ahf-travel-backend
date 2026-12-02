import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { validationFailed } from "../../common/errors";

/**
 * Defends the "import an image from a URL" admin feature against SSRF: an admin pastes in a URL,
 * and the server fetches it server-side — without these checks, that's a way to make the server
 * issue requests to its own internal network (cloud metadata endpoints, other containers, etc.)
 * under the guise of "downloading a hotel photo".
 */

const PRIVATE_V4_RANGES: Array<[string, number]> = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8],
  ["169.254.0.0", 16], // link-local, incl. cloud metadata (169.254.169.254)
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved
];

function ipv4ToInt(ip: string): number {
  return ip.split(".").reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;
}

function isPrivateV4(ip: string): boolean {
  const target = ipv4ToInt(ip);
  return PRIVATE_V4_RANGES.some(([base, bits]) => {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (target & mask) === (ipv4ToInt(base) & mask);
  });
}

function isPrivateV6(ip: string): boolean {
  const lower = ip.toLowerCase();
  return (
    lower === "::1" || // loopback
    lower.startsWith("fe80:") || // link-local
    lower.startsWith("fc") ||
    lower.startsWith("fd") // unique local (fc00::/7)
  );
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return isPrivateV4(ip);
  if (version === 6) {
    if (ip.toLowerCase().startsWith("::ffff:")) {
      const v4 = ip.split(":").pop();
      return v4 ? isPrivateV4(v4) : true;
    }
    return isPrivateV6(ip);
  }
  return true; // not a recognisable IP at all — fail closed
}

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);
const ALLOWED_PORTS = new Set(["", "80", "443"]);

function fail(field: string, message: string): never {
  throw validationFailed([{ field, message }]);
}

/** Throws if the URL is unsafe to fetch server-side. Resolves DNS itself (not just string-matching
 *  the hostname) so a public-looking hostname that resolves to a private IP (DNS rebinding) is
 *  still caught. */
export async function assertSafeImageUrl(rawUrl: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return fail("url", "is not a valid URL");
  }
  if (!ALLOWED_PROTOCOLS.has(url.protocol)) fail("url", "only http/https URLs are allowed");
  if (!ALLOWED_PORTS.has(url.port)) fail("url", "only the default http/https ports are allowed");
  if (url.username || url.password) fail("url", "URLs with embedded credentials are not allowed");

  const hostname = url.hostname;
  if (isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) fail("url", "this address is not reachable");
    return url;
  }
  if (hostname === "localhost" || hostname.endsWith(".localhost")) fail("url", "this address is not reachable");

  let addresses: { address: string }[];
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    return fail("url", "the URL's host could not be resolved");
  }
  if (addresses.length === 0 || addresses.some((a) => isPrivateOrReservedIp(a.address))) {
    fail("url", "this address is not reachable");
  }
  return url;
}
