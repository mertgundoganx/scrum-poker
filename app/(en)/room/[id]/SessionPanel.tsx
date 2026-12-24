'use client';

import { useState } from 'react';
import type { Room, RoundHistory } from '@/lib/store';
import { lookalikeIds } from '@/lib/room/names';
import { roundResult, type SessionStats } from '@/lib/room/stats';
import { finalPoints, resultsTable, sessionSummary, trackerCsv } from '@/lib/room/export';
import { debatedStories, formatDuration, storyTimes } from '@/lib/room/insights';
import { sprintsNeeded } from '@/lib/tools/velocity';
import { useLanguage } from '@/app/LanguageProvider';
import { IconCopy, IconCheck, IconChevronDown, IconChart, IconRotate, IconHistory, IconBookmark, IconArrowRight } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { fill, plural } from '@/lib/i18n';
import { NameTag } from './people';
import { IconDownload } from './roomIcons';
import { CardFace } from './cards';
import { STORY_LINE, OUTLINE_BTN, FIELD, FIELD_EDGE } from './styles';
import { linkify } from './linkify';
import { saveFile, localDate, copyText, shareText, readSetting, storeSetting, loadShareImage } from './browser';
import type { RoomAction } from './useRoomSession';

/** The session in figures, and its numeric rounds as bars. */
export function Dashboard({ dashboard, history }: { dashboard: SessionStats; history: RoundHistory[] }) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const { totalRounds, avgEst, consensusRate, topVoter, numericRounds, avgs, maxAvg, agreedTotal, estimated } = dashboard;
  // What the rounds say beyond their totals: where the team was apart, and how long a story takes.
  const debated = debatedStories(history);
  const times = storyTimes(history);
  const points = finalPoints(history);
  // The team's velocity, typed once and remembered on this device: how many sprints the agreed points are.
  const [velocity, setVelocity] = useState(() => readSetting('scrumPoker_velocity') ?? '');
  const pace = Number(velocity.replace(',', '.'));
  const sprints = points !== null && velocity.trim() !== '' && Number.isFinite(pace) ? sprintsNeeded(points, pace) : null;
  return (
    <div className="glass rounded-xl p-4">
      <p className="eyebrow inline-flex items-center gap-1.5 mb-3"><IconChart size={14} />{t.dashTitle}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <div className="stat-card rounded-lg px-2 py-2.5 text-center min-w-0">
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{totalRounds}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.dashRounds}</p>
        </div>
        <div className="stat-card rounded-lg px-2 py-2.5 text-center min-w-0">
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{avgEst ?? '—'}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.dashAvgEst}</p>
        </div>
        <div className="stat-card rounded-lg px-2 py-2.5 text-center min-w-0">
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{consensusRate}%</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.dashConsensus}</p>
        </div>
        <div className="stat-card rounded-lg px-2 py-2.5 text-center min-w-0">
          <p className="flex items-center justify-center gap-1 min-w-0 text-base leading-7 font-bold text-slate-900 dark:text-slate-100">
            <span className="truncate" dir="auto" title={topVoter?.name}>{topVoter?.name ?? '—'}</span>
            {topVoter?.tagged && <NameTag id={topVoter.id} />}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.dashTopVoter}</p>
        </div>
        <div className="stat-card rounded-lg px-2 py-2.5 text-center min-w-0">
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{agreedTotal ?? '—'}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.dashAgreedTotal}</p>
        </div>
        <div className="stat-card rounded-lg px-2 py-2.5 text-center min-w-0">
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">{estimated}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{t.dashEstimated}</p>
        </div>
      </div>
      {(debated.length > 0 || times || points !== null) && (
        <div data-insights className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {debated.length > 0 && (
            <div className="min-w-0">
              <p className="eyebrow mb-1.5">{t.insightsDebated}</p>
              <ol className="space-y-1">
                {debated.map(story => (
                  <li key={story.index} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                    <span className="flex-1 min-w-0 truncate" dir="auto" title={story.item || undefined}>{story.item || fill(t.historyRoundN, { n: story.index + 1 })}</span>
                    {story.revotes > 0 && <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 whitespace-nowrap">{plural(t.insightsRevotes, story.revotes, locale)}</span>}
                    <bdi dir="ltr" className="shrink-0 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">{story.low === story.high ? story.low : `${story.low} – ${story.high}`}</bdi>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="min-w-0 space-y-2.5">
            {times && (
              <p className="flex items-baseline justify-between gap-3 text-sm text-slate-700 dark:text-slate-200">
                <span>{t.insightsTime}</span>
                <bdi dir="ltr" className="font-bold tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">{formatDuration(times.medianMs)}</bdi>
              </p>
            )}
            {points !== null && (
              <div>
                <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-200">
                  <span>{t.insightsVelocity}</span>
                  <input type="text" inputMode="decimal" dir="ltr" maxLength={6} value={velocity}
                    onChange={e => { const v = e.target.value.replace(/[^0-9.,]/g, ''); setVelocity(v); storeSetting('scrumPoker_velocity', v || null); }}
                    className={`${FIELD} ${FIELD_EDGE} w-20 h-10 sm:h-8 px-2 rounded-lg text-base sm:text-sm text-end tabular-nums`} />
                </label>
                <p className="mt-1 min-h-5 text-sm font-semibold text-slate-900 dark:text-slate-100 text-end" aria-live="polite">
                  {sprints !== null && sprints > 0 ? plural(t.insightsSprints, sprints, locale) : ''}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Round-by-round mini bar chart */}
      {numericRounds.length >= 2 && (() => {
        return (
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <p className="eyebrow mb-2">{rt.recentRounds}</p>
            <div className="flex items-end gap-1 h-10">
              {numericRounds.map((r, i) => (
                <div key={r.ts} className="flex-1 max-w-10 flex flex-col items-center gap-0.5 group" title={`${r.item || fill(t.historyRoundN, { n: history.indexOf(r) + 1 })}: ${avgs[i].toFixed(1)}`}>
                  <div
                    className="w-full rounded-t-sm bg-slate-300 dark:bg-slate-600 group-hover:bg-accent-500 dark:group-hover:bg-accent-400 transition-colors"
                    style={{ height: `${Math.max(4, (avgs[i] / maxAvg) * 36)}px` }}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// Rounds finished before the host is told the room can be kept: enough to be a real session.
const KEEP_HINT_ROUNDS = 3;

/** The finished rounds, newest first, and the ways to take them along (copy as CSV or Markdown, download). */
export function History({ room, canRun, issueUrl, roomAction, onKeep }: {
  room: Room;
  canRun: boolean;
  issueUrl: string;
  roomAction: RoomAction;
  /** Keeps the room; given to the host of a room that isn't kept yet. */
  onKeep?: () => void;
}) {
  const { t, locale } = useLanguage();
  const [showHistory, setShowHistory] = useState(false);
  const [exportCopied, setExportCopied] = useState<'csv' | 'md' | 'summary' | 'image' | null>(null);
  // A few rounds in, the session is worth coming back to: say once that the room can stay.
  const [keepDismissed, setKeepDismissed] = useState(() => sessionStorage.getItem(`scrumPoker_keepHint_${room.id}`) === '1');
  function dismissKeep() {
    sessionStorage.setItem(`scrumPoker_keepHint_${room.id}`, '1');
    setKeepDismissed(true);
  }
  /** The session in a few lines for the team's chat: to the share sheet on a phone, else the clipboard. */
  async function shareSummary() {
    const points = finalPoints(room.history);
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    const head = plural(t.summaryHead, room.history.length, locale, { room: room.name })
      + (points === null ? '' : ` · ${fill(t.summaryPoints, { points: number.format(points) })}`);
    const text = sessionSummary(room.history, roundLabel, head, fill(t.summaryFooter, { url: window.location.origin }));
    if (await shareText({ text })) return;
    copyText(text, () => { setExportCopied('summary'); setTimeout(() => setExportCopied(null), 2000); });
  }
  /** The session as a picture for the team's chat (see shareImage.ts): to the share sheet on a phone, else saved. */
  async function shareImage() {
    const { drawSessionImage, sharePng, IMAGE_ROWS } = await loadShareImage();
    const points = finalPoints(room.history);
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    // The latest stories first: they are what the meeting was about.
    const rows = [...room.history].reverse().map((r, i) => ({ story: roundLabel(r, room.history.length - 1 - i), estimate: r.final || roundResult(r) }));
    const blob = await drawSessionImage({
      title: plural(t.summaryHead, room.history.length, locale, { room: room.name }),
      subtitle: points === null ? '' : fill(t.summaryPoints, { points: number.format(points) }),
      rows,
      more: rows.length > IMAGE_ROWS ? plural(t.imageMore, rows.length - IMAGE_ROWS, locale) : '',
      footer: window.location.host,
      rtl: document.documentElement.dir === 'rtl',
      dark: document.documentElement.classList.contains('dark'),
    });
    if (!blob) return;
    if (await sharePng(blob, `scrum-poker-${room.id}-${localDate()}.png`) === 'saved') {
      setExportCopied('image');
      setTimeout(() => setExportCopied(null), 2000);
    }
  }
  /** Put a finished story up for estimating again (current story, or next in line). */
  async function reestimate(story: string) {
    await roomAction('queue', { requeue: story });
  }
  /** Copy the session's rounds: CSV for spreadsheets, Markdown for tickets and wikis. */
  function exportResults(format: 'csv' | 'md') {
    const text = resultsTable(room.history, format, [t.colStory, t.colFinal, t.colResult, t.colVotes], roundLabel);
    copyText(text, () => { setExportCopied(format); setTimeout(() => setExportCopied(null), 2000); });
  }
  /** The session as a CSV file for trackers (see trackerCsv). */
  function downloadCsv() {
    saveFile(`scrum-poker-${room.id}-${localDate()}.csv`, trackerCsv(room.history, roundLabel), 'text/csv;charset=utf-8');
  }
  /** A round's story, or "Round n" when it had none. */
  function roundLabel(r: RoundHistory, index: number): string {
    return r.item || fill(t.historyRoundN, { n: index + 1 });
  }
  const visibleHistory = room.history;
  return (
    <>
    {onKeep && !keepDismissed && room.history.length >= KEEP_HINT_ROUNDS && (
      <div className="glass rounded-xl px-4 py-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <IconBookmark size={16} className="shrink-0 text-accent-600 dark:text-accent-400" />
        <p className="flex-1 basis-48 min-w-0 text-sm text-slate-700 dark:text-slate-200">{t.keepSuggest}</p>
        <span className="flex items-center gap-2">
          <button type="button" onClick={onKeep} className={`h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN} inline-flex items-center gap-1.5`}>{t.keepRoom}</button>
          <button type="button" onClick={dismissKeep} className="h-10 sm:h-8 px-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100">{t.keepSuggestDismiss}</button>
        </span>
      </div>
    )}
    <div className="glass rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setShowHistory(h => !h)}
        aria-expanded={showHistory}
        className="w-full h-11 px-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors -outline-offset-2!"
      >
        <span className="flex items-center gap-2">
          <span className="eyebrow inline-flex items-center gap-1.5"><IconHistory size={14} />{t.historyTitle}</span>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">{visibleHistory.length}</span>
        </span>
        <IconChevronDown size={18} className={`shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
      </button>
      {showHistory && (
        <div className="border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
            {(['csv', 'md'] as const).map(format => (
              <button key={format} type="button" onClick={() => exportResults(format)}
                className={`h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN} inline-flex items-center gap-1.5`}>
                {exportCopied === format ? <IconCheck size={14} /> : <IconCopy size={14} />}
                {exportCopied === format ? t.queueCopied : format === 'csv' ? t.queueExport : t.exportMarkdown}
              </button>
            ))}
            <button type="button" onClick={downloadCsv}
              className={`h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN} inline-flex items-center gap-1.5`}>
              <IconDownload size={14} />{t.downloadCsv}
            </button>
            <button type="button" onClick={shareSummary}
              className={`h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN} inline-flex items-center gap-1.5`}>
              {exportCopied === 'summary' ? <IconCheck size={14} /> : <IconArrowRight size={14} className="-rotate-45" />}
              {exportCopied === 'summary' ? t.queueCopied : t.shareSummary}
            </button>
            <button type="button" onClick={() => { void shareImage(); }} data-share-image
              className={`h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN} inline-flex items-center gap-1.5`}>
              {exportCopied === 'image' ? <IconCheck size={14} /> : <IconDownload size={14} />}{t.shareImage}
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {[...visibleHistory].reverse().map((round, i) => {
              const result = roundResult(round);
              const label = roundLabel(round, visibleHistory.length - 1 - i);
              const votes = Object.entries(round.votes);
              // Two voters of this round whose names read alike (anonymous rounds have none).
              const alike = lookalikeIds(votes.map(([uid, v]) => [uid, v.name] as const));
              return (
                <div key={round.ts} className={`px-4 py-2.5 group/h ${i > 0 ? 'border-t border-slate-100 dark:border-slate-800' : ''}`}>
                  <div className={`flex items-center justify-between gap-3 ${votes.length ? 'mb-1.5' : ''}`}>
                    <span className={`text-sm font-semibold text-slate-900 dark:text-slate-100 ${STORY_LINE} min-w-0 flex-1 text-start`} dir="auto" title={label}>{round.item ? linkify(round.item, issueUrl) : label}</span>
                    {round.revotes ? (
                      <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 whitespace-nowrap">{plural(t.insightsRevotes, round.revotes, locale)}</span>
                    ) : null}
                    {canRun && (
                      <button type="button" onClick={() => reestimate(label)} aria-label={`${t.reestimate}: ${label}`} title={t.reestimate}
                        className={`shrink-0 w-10 h-10 -my-2.5 sm:w-7 sm:h-7 sm:-my-1 rounded-lg inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 sm:pointer-fine:opacity-0 sm:pointer-fine:group-hover/h:opacity-100 sm:pointer-fine:group-focus-within/h:opacity-100 focus-visible:opacity-100`}>
                        <IconRotate size={13} />
                      </button>
                    )}
                    {round.final ? (
                      <span className="shrink-0 inline-flex items-center gap-1.5" title={t.finalEstimate}>
                        {result && <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">Ø <CardFace card={result} /></span>}
                        <span className="pc pc-match min-w-7 h-9 px-1.5 rounded-[5px] inline-flex items-center justify-center text-sm font-bold"><CardFace card={round.final} /></span>
                      </span>
                    ) : result && <span className="text-sm font-bold text-slate-900 dark:text-slate-100 shrink-0 tabular-nums"><CardFace card={result} /></span>}
                  </div>
                  {votes.length > 0 && <div className="flex flex-wrap gap-1.5">
                    {votes.map(([uid, v]) => (
                      <span key={uid} className="inline-flex max-w-full min-w-0 items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
                        {v.name && <span className="font-medium truncate min-w-0" dir="auto" title={v.name}>{v.name}</span>}
                        {v.name && alike.has(uid) && <NameTag id={uid} />}
                        <span className="shrink-0 font-bold text-slate-900 dark:text-slate-100"><CardFace card={v.card} /></span>
                      </span>
                    ))}
                  </div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
    </>
  );
}
