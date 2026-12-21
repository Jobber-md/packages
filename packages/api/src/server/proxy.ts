import type { IncomingMessage } from 'node:http';
import { BlockList, isIP } from 'node:net';
import type { TLSSocket } from 'node:tls';

/*
 * What a request says of its caller behind the proxies the app trusts: the address, the host and
 * the scheme a trusted proxy forwarded, and the socket's own past an untrusted one.
 */

/**
 * The proxies whose `X-Forwarded-*` the app believes: addresses, subnets (`10.0.0.0/8`), and
 * `private` for loopback and the private networks (a proxy on the same host or network); or a
 * function of a proxy's address.
 */
export type TrustProxy = readonly string[] | ((address: string) => boolean);

/** Loopback and the private networks: `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `::1`, `fc00::/7`. */
const PRIVATE = [
  '127.0.0.0/8',
  '10.0.0.0/8',
  '172.16.0.0/12',
  '192.168.0.0/16',
  '::1/128',
  'fc00::/7',
];

/** An IPv4 address written as IPv6 (`::ffff:10.0.0.1`) as IPv4, as Node gives it on a dual-stack socket. */
export function unmapped(address: string): string {
  return /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address)?.[1] ?? address;
}

/** Whether a proxy at an address is trusted; an entry that is neither an address nor a subnet throws here. */
export function trustOf(trust: TrustProxy | undefined): (address: string) => boolean {
  if (trust === undefined) {
    return () => false;
  }

  if (typeof trust === 'function') {
    return (address) => trust(unmapped(address));
  }

  const list = new BlockList();

  for (const entry of trust.flatMap((one) => (one === 'private' ? PRIVATE : [one]))) {
    const [address = '', bits] = entry.split('/');
    const version = isIP(address);

    if (version === 0 || (bits !== undefined && !/^\d{1,3}$/.test(bits))) {
      throw new TypeError(`trustProxy: "${entry}" is neither an address nor a subnet`);
    }

    const type = version === 4 ? 'ipv4' : 'ipv6';

    if (bits === undefined) {
      list.addAddress(address, type);
    } else {
      list.addSubnet(address, Number(bits), type);
    }
  }

  return (address) => {
    const ip = unmapped(address);
    const version = isIP(ip);

    return version !== 0 && list.check(ip, version === 4 ? 'ipv4' : 'ipv6');
  };
}

/** What the adapter tells the app of a request, and the address its URL is made of. */
export interface Caller {
  /** The caller's address: the last one `X-Forwarded-For` names before a trusted proxy. */
  readonly ip: string | undefined;
  /** The host the caller asked for, with its port, as a URL's authority. */
  readonly authority: string | undefined;
  /** The host the caller asked for, without its port. */
  readonly host: string | undefined;
  readonly scheme: 'http' | 'https';
}

/** A header's first value, as a proxy wrote it: `a.example, b.example` is `a.example`. */
function first(value: string | string[] | undefined): string | undefined {
  const one = Array.isArray(value) ? value[0] : value;
  const head = one?.split(',')[0]?.trim();

  return head === '' ? undefined : head;
}

/** The host without its port; an IPv6 literal keeps its brackets: `[::1]:3000` is `[::1]`. */
function hostnameOf(authority: string): string {
  const offset = authority.startsWith('[') ? authority.indexOf(']') + 1 : 0;
  const index = authority.indexOf(':', offset);

  return index === -1 ? authority : authority.slice(0, index);
}

/**
 * The caller of a request: from the socket back along `X-Forwarded-For` while each hop is
 * trusted, as proxy-addr walks it; the host and scheme a trusted proxy forwarded, or the
 * request's own.
 */
export function callerOf(incoming: IncomingMessage, trusts: (address: string) => boolean): Caller {
  const socket = incoming.socket.remoteAddress;
  const behindProxy = socket !== undefined && trusts(socket);
  const forwarded = incoming.headers['x-forwarded-for'];
  const hops = [
    ...(socket === undefined ? [] : [socket]),
    ...(behindProxy && typeof forwarded === 'string'
      ? forwarded
          .split(',')
          .map((hop) => hop.trim())
          .filter((hop) => isIP(unmapped(hop)) !== 0)
          .toReversed()
      : []),
  ];
  const ip = hops.find((hop) => !trusts(hop)) ?? hops.at(-1);
  const authority =
    (behindProxy ? first(incoming.headers['x-forwarded-host']) : undefined) ??
    first(incoming.headers.host);
  const proto = behindProxy ? first(incoming.headers['x-forwarded-proto']) : undefined;
  const encrypted = (incoming.socket as Partial<TLSSocket>).encrypted === true;

  return {
    ip: ip === undefined ? undefined : unmapped(ip),
    authority,
    host: authority === undefined ? undefined : hostnameOf(authority),
    scheme: proto === 'https' || proto === 'http' ? proto : encrypted ? 'https' : 'http',
  };
}
