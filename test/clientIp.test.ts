import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getClientIp, networkKey } from '@/lib/clientIp';

const from = (headers: Record<string, string>) => getClientIp(new Headers(headers));

describe('getClientIp', () => {
  test('CF-Connecting-IP is believed when the last hop is Cloudflare', () => {
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '203.0.113.7, 172.64.1.1' }), '203.0.113.7');
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '2606:4700::1' }), '203.0.113.7');
  });

  test('and when the last hop is our own network', () => {
    for (const hop of ['10.0.0.5', '172.16.9.9', '192.168.1.1', '127.0.0.1', '169.254.1.1', '::1', 'fd00::1', 'fe80::1']) {
      assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': hop }), '203.0.113.7', hop);
    }
  });

  test('a request that came around Cloudflare can not name its own address', () => {
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '198.51.100.9' }), '198.51.100.9');
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '2001:db8::9' }), '2001:db8:0:0::/64');
  });

  test('only the last X-Forwarded-For entry counts: the ones before it are the client\'s to write', () => {
    assert.equal(from({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2, 198.51.100.9' }), '198.51.100.9');
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '172.64.1.1, 198.51.100.9' }), '198.51.100.9');
  });

  test('X-Real-IP stands in for a missing X-Forwarded-For', () => {
    assert.equal(from({ 'x-real-ip': '198.51.100.9' }), '198.51.100.9');
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-real-ip': '198.51.100.9' }), '198.51.100.9');
  });

  test('with nothing else known, CF-Connecting-IP is all there is; with nothing at all, "unknown"', () => {
    assert.equal(from({ 'cf-connecting-ip': '203.0.113.7' }), '203.0.113.7');
    assert.equal(from({}), 'unknown');
    assert.equal(from({ 'x-forwarded-for': ' , ' }), 'unknown');
  });

  test('IPv6 counts per /64', () => {
    assert.equal(from({ 'x-forwarded-for': '2001:db8:1:2:3:4:5:6' }), '2001:db8:1:2::/64');
    assert.equal(from({ 'x-forwarded-for': '2001:db8:1:2::1' }), from({ 'x-forwarded-for': '2001:db8:1:2:ffff:ffff:ffff:ffff' }));
    assert.notEqual(from({ 'x-forwarded-for': '2001:db8:1:2::1' }), from({ 'x-forwarded-for': '2001:db8:1:3::1' }));
  });

  test('an IPv4-mapped IPv6 address is the IPv4 address', () => {
    assert.equal(from({ 'x-forwarded-for': '::ffff:198.51.100.9' }), '198.51.100.9');
    assert.equal(from({ 'cf-connecting-ip': '::ffff:203.0.113.7', 'x-forwarded-for': '::ffff:172.64.1.1' }), '203.0.113.7');
  });

  test('the edges of Cloudflare\'s ranges', () => {
    const viaCf = (hop: string) => from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': hop }) === '203.0.113.7';
    assert.equal(viaCf('104.16.0.0'), true);
    assert.equal(viaCf('104.23.255.255'), true);
    assert.equal(viaCf('104.15.255.255'), false);
    assert.equal(viaCf('104.28.0.0'), false);
    assert.equal(viaCf('2a06:98c7:ffff::1'), true);
    assert.equal(viaCf('2a06:98c8::1'), false);
  });

  test('something that is no address is not taken for Cloudflare or our network', () => {
    for (const hop of ['104.16.0', '999.1.1.1', '104.16.0.1.5', 'cloudflare', '10.0.0.x']) {
      assert.equal(from({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': hop }), hop, hop);
    }
  });
});

describe('networkKey', () => {
  test('an IPv4 /24, an IPv6 /48', () => {
    assert.equal(networkKey('198.51.100.9'), '198.51.100.0/24');
    assert.equal(networkKey('2001:db8:1:2::/64'), '2001:db8:1::/48');
    assert.equal(networkKey('unknown'), 'unknown');
  });
});
