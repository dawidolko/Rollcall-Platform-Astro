/*
 * Builds the translated label bundles passed from Astro pages to the Vue islands.
 */
import { t, type Locale } from './i18n';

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
    sortAsc: t(locale, 'directory.sortAsc'),
    sortDesc: t(locale, 'directory.sortDesc'),
    tableCaption,
    pager: pagerLabels(locale),
  };
}

export function ballotLabels(locale: Locale) {
  return {
    loadButton: t(locale, 'vote.ballotsLoad'),
    loading: t(locale, 'vote.ballotsLoading'),
    error: t(locale, 'vote.ballotsError'),
    filterLabel: t(locale, 'vote.ballotsFilterLabel'),
    filterPlaceholder: t(locale, 'vote.ballotsFilterPlaceholder'),
    filterBallotLabel: t(locale, 'vote.filterBallotLabel'),
    filterBallotAll: t(locale, 'vote.filterBallotAll'),
    tableCaption: t(locale, 'vote.ballotsCaption'),
    colMember: t(locale, 'vote.colMember'),
    colClub: t(locale, 'vote.colClub'),
    colBallot: t(locale, 'vote.colBallot'),
    valueYes: t(locale, 'vote.valueYes'),
    valueNo: t(locale, 'vote.valueNo'),
    valueAbstain: t(locale, 'vote.valueAbstain'),
    valueAbsent: t(locale, 'vote.valueAbsent'),
    pager: pagerLabels(locale),
  };
}
