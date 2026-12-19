// SubnetLab core logic — pure functions, testable in Node and the browser.
(function (global) {
  "use strict";

  function parseIp(str) {
    if (typeof str !== "string") return null;
    const parts = str.trim().split(".");
    if (parts.length !== 4) return null;
    const octets = [];
    for (const p of parts) {
      if (!/^\d{1,3}$/.test(p)) return null;
      if (p.length > 1 && p[0] === "0") return null; // no leading zeros
      const n = Number(p);
      if (n > 255) return null;
      octets.push(n);
    }
    return octets;
  }

  function ipToInt(octets) {
    return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  }

  function intToIp(n) {
    n = n >>> 0;
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  }

  function maskFromPrefix(prefix) {
    if (prefix === 0) return 0;
    return (0xffffffff << (32 - prefix)) >>> 0;
  }

  function ipClass(firstOctet) {
    if (firstOctet < 128) return "A";
    if (firstOctet < 192) return "B";
    if (firstOctet < 224) return "C";
    if (firstOctet < 240) return "D (multicast)";
    return "E (experimental)";
  }

  function ipType(octets) {
    const [a, b] = octets;
    if (a === 10) return "Private";
    if (a === 172 && b >= 16 && b <= 31) return "Private";
    if (a === 192 && b === 168) return "Private";
    if (a === 127) return "Loopback";
    if (a === 169 && b === 254) return "Link-local (APIPA)";
    if (a >= 224 && a < 240) return "Multicast";
    if (a === 0) return "Reserved";
    return "Public";
  }

  function calculate(ipStr, prefix) {
    const octets = parseIp(ipStr);
    if (!octets) return { error: "Enter a valid IPv4 address, e.g. 192.168.1.10" };
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
      return { error: "Prefix length must be between /0 and /32" };
    }
    const ip = ipToInt(octets);
    const mask = maskFromPrefix(prefix);
    const wildcard = (~mask) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    // /31 = point-to-point (RFC 3021): both addresses usable. /32 = single host.
    let usable, firstHost, lastHost;
    if (prefix === 32) {
      usable = 1; firstHost = network; lastHost = network;
    } else if (prefix === 31) {
      usable = 2; firstHost = network; lastHost = broadcast;
    } else {
      usable = total - 2; firstHost = (network + 1) >>> 0; lastHost = (broadcast - 1) >>> 0;
    }
    return {
      ip: intToIp(ip),
      prefix,
      netmask: intToIp(mask),
      wildcard: intToIp(wildcard),
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      firstHost: intToIp(firstHost),
      lastHost: intToIp(lastHost),
      totalAddresses: total,
      usableHosts: usable,
      ipClass: ipClass(octets[0]),
      ipType: ipType(octets),
      isNetworkAddress: ip === network,
      isBroadcastAddress: ip === broadcast && prefix < 31,
      binary: {
        ip: toBinary(ip),
        mask: toBinary(mask),
        network: toBinary(network),
      },
    };
  }

  function toBinary(n) {
    n = n >>> 0;
    const bits = n.toString(2).padStart(32, "0");
    return [bits.slice(0, 8), bits.slice(8, 16), bits.slice(16, 24), bits.slice(24, 32)].join(".");
  }

  const api = { parseIp, ipToInt, intToIp, maskFromPrefix, calculate, toBinary };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.SubnetLab = api;
})(typeof window !== "undefined" ? window : globalThis);
