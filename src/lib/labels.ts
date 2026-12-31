/*
 * Builds the translated label bundles and the club options (short name, full name, colour and
 * number of members) passed from Astro pages to the Vue islands.
 */
import { t, type Locale } from './i18n';
import { clubShort, groupName, toneClass, type Parliament } from './names';
import type { SelectOption } from './options';

export function clubOptions(
  parliament: Parliament,
  members: ReadonlyArray<{ club: string; active?: boolean }>,
  locale: Locale,
): SelectOption[] {
  const counts = new Map<string, number>();
  for (const { club, active } of members) {
    counts.set(club, (counts.get(club) ?? 0) + (active === false ? 0 : 1));
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pl'))
    .map(([club, count]) => ({
      value: club,
      label: clubShort(club),
      hint: groupName(parliament, club, locale),
      tone: toneClass(parliament, club),
      count: count > 0 ? count : undefined,
    }));
}

export function pagerLabels(locale: Locale) {
  return {
    nav: t(locale, 'pager.nav'),
    previous: t(locale, 'pager.previous'),
    next: t(locale, 'pager.next'),
    page: t(locale, 'pager.page'),
    showing: t(locale, 'pager.showing'),
    perPage: t(locale, 'pager.perPage'),
  };
}

export function voteDirectoryLabels(locale: Locale) {
  return {
    searchLabel: t(locale, 'votes.searchLabel'),
    searchPlaceholder: t(locale, 'votes.searchPlaceholder'),
    searchClear: t(locale, 'list.clearSearch'),
    outcomeLabel: t(locale, 'votes.outcomeLabel'),
    outcomeAll: t(locale, 'votes.outcomeAll'),
    outcomeAdopted: t(locale, 'votes.outcomeAdopted'),
    outcomeRejected: t(locale, 'votes.outcomeRejected'),
    dayLabel: t(locale, 'votes.dayLabel'),
    dayAll: t(locale, 'votes.dayAll'),
    clear: t(locale, 'list.clearFilters'),
    sortLabel: t(locale, 'votes.sortLabel'),
    sortNewest: t(locale, 'votes.sortNewest'),
    sortOldest: t(locale, 'votes.sortOldest'),
    countTemplate: t(locale, 'votes.count'),
    empty: t(locale, 'votes.empty'),
    yes: t(locale, 'vote.yes'),
    no: t(locale, 'vote.no'),
    abstain: t(locale, 'vote.abstain'),
    adopted: t(locale, 'outcome.adopted'),
    rejected: t(locale, 'outcome.rejected'),
    pager: pagerLabels(locale),
  };
}

export function memberDirectoryLabels(locale: Locale, tableCaption: string) {
  return {
    searchLabel: t(locale, 'directory.searchLabel'),
    searchPlaceholder: t(locale, 'directory.searchPlaceholder'),
    searchClear: t(locale, 'list.clearSearch'),
    alsoInactive: t(locale, 'directory.alsoInactive'),
    clear: t(locale, 'list.clearFilters'),
    clubLabel: t(locale, 'directory.clubLabel'),
    clubAll: t(locale, 'directory.clubAll'),
    statusLabel: t(locale, 'directory.statusLabel'),
    statusActive: t(locale, 'directory.statusActive'),
    statusAll: t(locale, 'directory.statusAll'),
    countTemplate: t(locale, 'directory.count'),
    empty: t(locale, 'directory.empty'),
    colName: t(locale, 'directory.colName'),
    colClub: t(locale, 'directory.colClub'),
    colDistrict: t(locale, 'directory.colDistrict'),
    colVotes: t(locale, 'directory.colVotes'),
    inactive: t(locale, 'directory.inactive'),
    tableCaption,
    pager: pagerLabels(locale),
  };
}

export function ballotLabels(locale: Locale) {
  return {
    searchLabel: t(locale, 'vote.ballotsFilterLabel'),
    searchPlaceholder: t(locale, 'vote.ballotsFilterPlaceholder'),
    searchClear: t(locale, 'list.clearSearch'),
    clubLabel: t(locale, 'directory.clubLabel'),
    clubAll: t(locale, 'directory.clubAll'),
    ballotLabel: t(locale, 'vote.filterBallotLabel'),
    ballotAll: t(locale, 'vote.filterBallotAll'),
    countTemplate: t(locale, 'vote.ballotsCount'),
    empty: t(locale, 'vote.ballotsEmpty'),
    clear: t(locale, 'list.clearFilters'),
    tableCaption: t(locale, 'vote.ballotsCaption'),
    colMember: t(locale, 'vote.colMember'),
    colClub: t(locale, 'vote.colClub'),
    colBallot: t(locale, 'vote.colBallot'),
    yes: t(locale, 'vote.valueYes'),
    no: t(locale, 'vote.valueNo'),
    abstain: t(locale, 'vote.valueAbstain'),
    absent: t(locale, 'vote.valueAbsent'),
    pager: pagerLabels(locale),
  };
}
