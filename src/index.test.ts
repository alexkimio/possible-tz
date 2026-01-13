import { test } from 'node:test';
import assert from 'node:assert';
import { getPossibleTimezones, CheckingDateTime, UtcDateTime } from './index';

test('getPossibleTimezones finds correct timezones for UTC+3', () => {
  // 2024-01-01 15:00:00 (winter time)
  const checkingDateTime = new CheckingDateTime(2024, 0, 1, 15, 0, 0);
  // UTC 2024-01-01 12:00:00
  const utcDateTime = new UtcDateTime(2024, 0, 1, 12, 0, 0);

  const result = getPossibleTimezones(checkingDateTime, utcDateTime);

  // Moscow (Europe/Moscow) has UTC+3 offset in winter
  assert.ok(result.includes('Europe/Moscow'), 'Result should include Europe/Moscow');

  // Also check that the result is not empty
  assert.notStrictEqual(result.length, 0);
});

test('getPossibleTimezones finds correct timezones for Tokyo (UTC+9)', () => {
  // 2024-01-01 18:00:00 (Tokyo time)
  const checkingDateTime = new CheckingDateTime(2024, 0, 1, 18, 0, 0);
  // UTC 2024-01-01 09:00:00
  const utcDateTime = new UtcDateTime(2024, 0, 1, 9, 0, 0);

  const result = getPossibleTimezones(checkingDateTime, utcDateTime);

  assert.ok(result.includes('Asia/Tokyo'), 'Result should include Asia/Tokyo');
});

test('getPossibleTimezones handles DST (summer/winter time) for London', () => {
  // Winter time in London (UTC+0)
  // 2024-01-01 12:00:00
  const winterChecking = new CheckingDateTime(2024, 0, 1, 12, 0, 0);
  const winterUtc = new UtcDateTime(2024, 0, 1, 12, 0, 0);
  const winterResult = getPossibleTimezones(winterChecking, winterUtc);
  assert.ok(winterResult.includes('Europe/London'), 'Winter: Result should include Europe/London');

  // Summer time in London (BST, UTC+1)
  // 2024-07-01 13:00:00
  const summerChecking = new CheckingDateTime(2024, 6, 1, 13, 0, 0);
  const summerUtc = new UtcDateTime(2024, 6, 1, 12, 0, 0);
  const summerResult = getPossibleTimezones(summerChecking, summerUtc);
  assert.ok(summerResult.includes('Europe/London'), 'Summer: Result should include Europe/London');
});

test('getPossibleTimezones correctly distinguishes between DST and non-DST offsets', () => {
  // In London 2024-07-01 12:00:00 (BST, UTC+1)
  // This means UTC time is 11:00:00
  const checkingDateTime = new CheckingDateTime(2024, 6, 1, 12, 0, 0);
  const utcDateTime = new UtcDateTime(2024, 6, 1, 11, 0, 0);

  const result = getPossibleTimezones(checkingDateTime, utcDateTime);

  // At this time (July) London has +1 offset
  assert.ok(result.includes('Europe/London'), 'July: London should be in +1 offset');

  // Reykjavik (Atlantic/Reykjavik) is always UTC+0, it should not be in the list
  assert.ok(!result.includes('Atlantic/Reykjavik'), 'July: Reykjavik should NOT be in +1 offset');

  // In January London has +0 offset
  const winterChecking = new CheckingDateTime(2024, 0, 1, 12, 0, 0);
  const winterUtc = new UtcDateTime(2024, 0, 1, 12, 0, 0);
  const winterResult = getPossibleTimezones(winterChecking, winterUtc);

  assert.ok(winterResult.includes('Europe/London'), 'January: London should be in +0 offset');
  assert.ok(winterResult.includes('Atlantic/Reykjavik'), 'January: Reykjavik should be in +0 offset');
});

test('getPossibleTimezones finds correct USA timezones', () => {
  // New York (Eastern Time)
  // Winter: UTC-5. 2024-01-01 10:00:00 EST -> 15:00:00 UTC
  const nyWinterChecking = new CheckingDateTime(2024, 0, 1, 10, 0, 0);
  const nyWinterUtc = new UtcDateTime(2024, 0, 1, 15, 0, 0);
  const nyWinterResult = getPossibleTimezones(nyWinterChecking, nyWinterUtc);
  assert.ok(nyWinterResult.includes('America/New_York'), 'NY Winter: Should include America/New_York');

  // Summer: UTC-4. 2024-07-01 11:00:00 EDT -> 15:00:00 UTC
  const nySummerChecking = new CheckingDateTime(2024, 6, 1, 11, 0, 0);
  const nySummerUtc = new UtcDateTime(2024, 6, 1, 15, 0, 0);
  const nySummerResult = getPossibleTimezones(nySummerChecking, nySummerUtc);
  assert.ok(nySummerResult.includes('America/New_York'), 'NY Summer: Should include America/New_York');

  // Los Angeles (Pacific Time)
  // Winter: UTC-8. 2024-01-01 07:00:00 PST -> 15:00:00 UTC
  const laWinterChecking = new CheckingDateTime(2024, 0, 1, 7, 0, 0);
  const laWinterUtc = new UtcDateTime(2024, 0, 1, 15, 0, 0);
  const laWinterResult = getPossibleTimezones(laWinterChecking, laWinterUtc);
  assert.ok(laWinterResult.includes('America/Los_Angeles'), 'LA Winter: Should include America/Los_Angeles');

  // Phoenix (Mountain Standard Time - No DST)
  // Always UTC-7.
  // January: 08:00:00 MST -> 15:00:00 UTC
  const phxWinterChecking = new CheckingDateTime(2024, 0, 1, 8, 0, 0);
  const phxWinterUtc = new UtcDateTime(2024, 0, 1, 15, 0, 0);
  const phxWinterResult = getPossibleTimezones(phxWinterChecking, phxWinterUtc);
  assert.ok(phxWinterResult.includes('America/Phoenix'), 'PHX Jan: Should include America/Phoenix');

  // July: 08:00:00 MST -> 15:00:00 UTC (In July LA is UTC-7 too)
  const phxSummerChecking = new CheckingDateTime(2024, 6, 1, 8, 0, 0);
  const phxSummerUtc = new UtcDateTime(2024, 6, 1, 15, 0, 0);
  const phxSummerResult = getPossibleTimezones(phxSummerChecking, phxSummerUtc);
  assert.ok(phxSummerResult.includes('America/Phoenix'), 'PHX Jul: Should include America/Phoenix');
  assert.ok(phxSummerResult.includes('America/Los_Angeles'), 'PHX Jul: Should also include America/Los_Angeles (PDT is UTC-7)');
});

test('getPossibleTimezones finds correct Kiribati timezones', () => {
  // Kiribati has 3 main timezones:
  // Pacific/Tarawa: UTC+12
  // Pacific/Enderbury: UTC+13
  // Pacific/Kiritimati: UTC+14

  const baseUtc = new UtcDateTime(2024, 0, 1, 0, 0, 0);

  // Tarawa UTC+12
  const tarawaChecking = new CheckingDateTime(2024, 0, 1, 12, 0, 0);
  const tarawaResult = getPossibleTimezones(tarawaChecking, baseUtc);
  assert.ok(tarawaResult.includes('Pacific/Tarawa'), 'Should include Pacific/Tarawa (UTC+12)');

  // Enderbury UTC+13
  const enderburyChecking = new CheckingDateTime(2024, 0, 1, 13, 0, 0);
  const enderburyResult = getPossibleTimezones(enderburyChecking, baseUtc);
  assert.ok(enderburyResult.includes('Pacific/Enderbury'), 'Should include Pacific/Enderbury (UTC+13)');

  // Kiritimati UTC+14
  const kiritimatiChecking = new CheckingDateTime(2024, 0, 1, 14, 0, 0);
  const kiritimatiResult = getPossibleTimezones(kiritimatiChecking, baseUtc);
  assert.ok(kiritimatiResult.includes('Pacific/Kiritimati'), 'Should include Pacific/Kiritimati (UTC+14)');
});

test('getPossibleTimezones finds correct timezones with non-integer offsets', () => {
  const baseUtc = new UtcDateTime(2024, 0, 1, 12, 0, 0);

  // India: UTC+5:30
  const indiaChecking = new CheckingDateTime(2024, 0, 1, 17, 30, 0);
  const indiaResult = getPossibleTimezones(indiaChecking, baseUtc);
  assert.ok(indiaResult.includes('Asia/Calcutta') || indiaResult.includes('Asia/Kolkata'), 'Should include India (UTC+5:30)');

  // Nepal: UTC+5:45
  const nepalChecking = new CheckingDateTime(2024, 0, 1, 17, 45, 0);
  const nepalResult = getPossibleTimezones(nepalChecking, baseUtc);
  assert.ok(nepalResult.includes('Asia/Katmandu') || nepalResult.includes('Asia/Kathmandu'), 'Should include Nepal (UTC+5:45)');
});

test('getPossibleTimezones finds correct timezones for extreme negative offsets', () => {
  const baseUtc = new UtcDateTime(2024, 0, 1, 12, 0, 0);

  // Midway/Niue: UTC-11
  const midwayChecking = new CheckingDateTime(2024, 0, 1, 1, 0, 0);
  const midwayResult = getPossibleTimezones(midwayChecking, baseUtc);
  assert.ok(midwayResult.includes('Pacific/Midway') || midwayResult.includes('Pacific/Niue'), 'Should include Midway/Niue (UTC-11)');
});

test('getPossibleTimezones returns empty array for impossible offsets', () => {
  const baseUtc = new UtcDateTime(2024, 0, 1, 12, 0, 0);
  // UTC+20 doesn't exist. Local time would be next day 08:00
  // Actually UTC 12:00 + 20:00 = 08:00 next day
  const impossibleChecking = new CheckingDateTime(2024, 0, 2, 8, 0, 0);
  const result = getPossibleTimezones(impossibleChecking, baseUtc);
  assert.strictEqual(result.length, 0, 'Should return empty array for impossible offset (UTC+20)');
});

test('getPossibleTimezones handles time with seconds correctly', () => {
  // Moscow UTC+3
  const checking = new CheckingDateTime(2024, 0, 1, 15, 0, 30);
  const utc = new UtcDateTime(2024, 0, 1, 12, 0, 30);
  const result = getPossibleTimezones(checking, utc);
  assert.ok(result.includes('Europe/Moscow'), 'Should include Moscow when seconds match');

  // Mismatch in seconds (if implementation were to check seconds, which it currently doesn't in Intl.DateTimeFormat but we should check behavior)
  const mismatchChecking = new CheckingDateTime(2024, 0, 1, 15, 0, 31);
  const mismatchResult = getPossibleTimezones(mismatchChecking, utc);
  // Current implementation uses formatted string up to minutes
  // formattedCheckingTime = year, month, day, hour, minute
  // So it should still find it if only seconds differ
  assert.ok(mismatchResult.includes('Europe/Moscow'), 'Should still include Moscow if seconds differ because current implementation ignores seconds');
});

test('getPossibleTimezones works for future dates', () => {
  // Moscow UTC+3 in 2030
  const checking = new CheckingDateTime(2030, 0, 1, 15, 0, 0);
  const utc = new UtcDateTime(2030, 0, 1, 12, 0, 0);
  const result = getPossibleTimezones(checking, utc);
  assert.ok(result.includes('Europe/Moscow'), 'Should work for dates in the future (2030)');
});

test('getPossibleTimezones works for past dates', () => {
  // Moscow was UTC+3 in Jan 1980 too
  const checking = new CheckingDateTime(1980, 0, 1, 15, 0, 0);
  const utc = new UtcDateTime(1980, 0, 1, 12, 0, 0);
  const result = getPossibleTimezones(checking, utc);
  assert.ok(result.includes('Europe/Moscow'), 'Should work for dates in the past (1980)');
});
