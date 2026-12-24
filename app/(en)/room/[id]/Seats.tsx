'use client';

import { useRef, useState, type Dispatch, type RefObject, type SetStateAction } from 'react';
import type { Room } from '@/lib/store';
import { cardValue } from '@/lib/deck';
import { taggedName } from '@/lib/room/names';
import { type RoundView } from '@/lib/room/stats';
import { useLanguage } from '@/app/LanguageProvider';
import { IconCoffee, IconX, IconCheck, IconArrowRight, IconUsers, IconCrown, IconBell, IconLink, IconCopy } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { fill, plural } from '@/lib/i18n';
import { Avatar, NameTag } from './people';
import { IconMoon, IconSmile } from './roomIcons';
import { Pip, CardBack, CardFace, revealChipClass } from './cards';
import { ICON_HOVER, TOUCH_REVEAL, ICON_BTN, ZH_TRACKING, OUTLINE_BTN } from './styles';
import { copyText, shareText } from './browser';
import { ReactionMenu } from './Reactions';
import { type LocalUser, asQuestion } from './shared';
import type { RoomAction } from './useRoomSession';

/** The table: how far the vote is, and a seat for everyone here with their card and what can be done to them. */
export function Seats({ room, user, view, reactionsOn, effectiveVote, effectiveVotedCount, countdown, flipStep, reactPicker, setReactPicker, setShowTimerMenu, reactRef, react, roomAction }: {
  room: Room;
  user: LocalUser;
  view: RoundView;
  reactionsOn: boolean;
  /** Our own vote as shown: the server's, or the click it hasn't answered yet. */
  effectiveVote: string | undefined;
  effectiveVotedCount: number;
  countdown: number | null;
  /** How long after the seat before it a seat's card turns over, in ms. */
  flipStep: number;
  /** Whose emoji picker is open ('room', a participant id, or none). */
  reactPicker: string | null;
  setReactPicker: Dispatch<SetStateAction<string | null>>;
  setShowTimerMenu: Dispatch<SetStateAction<boolean>>;
  reactRef: RefObject<HTMLDivElement | null>;
  react: (emoji: string, targetId: string | null) => Promise<void>;
  roomAction: RoomAction;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const { participants, voters, stats, allVoted, isConsensus, isCreator, anonymous, heroValue, outliers, lookalikes, aheadCount, aheadCards } = view;
  const [kickConfirmTarget, setKickConfirmTarget] = useState<string | null>(null);
  const kickConfirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nudgeCooldownRef = useRef<Set<string>>(new Set());
  const [nudgeSent, setNudgeSent] = useState<string | null>(null);
  const [hostConfirmTarget, setHostConfirmTarget] = useState<string | null>(null);

  async function makeHost(targetId: string) {
    await roomAction('host', { targetId });
  }
  async function kick(targetId: string) {
    await roomAction('kick', { userId: user.id, targetId });
  }

  async function nudge(targetId: string) {
    // Per-target cooldown so a double-click doesn't buzz someone twice.
    if (nudgeCooldownRef.current.has(targetId)) return;
    nudgeCooldownRef.current.add(targetId);
    setTimeout(() => nudgeCooldownRef.current.delete(targetId), 3000);
    setNudgeSent(targetId);
    setTimeout(() => setNudgeSent(prev => (prev === targetId ? null : prev)), 1200);
    await roomAction('nudge', { targetId });
  }

  // Alone at the table: the place beside ours asks for the team.
  const [inviteCopied, setInviteCopied] = useState(false);
  // On a phone the link goes to the share sheet (the chat the team is in); elsewhere to the clipboard.
  const [canShare] = useState(() => typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches);
  async function copyInvite() {
    const url = `${window.location.origin}/room/${room.id}`;
    if (await shareText({ title: t.inviteShareText, url })) return;
    copyText(url, () => { setInviteCopied(true); setTimeout(() => setInviteCopied(false), 2000); });
  }
  // A full room: smaller seats, more to a row, so the hand isn't a long way down.
  const crowded = participants.length > 12;

  return (
    <>
      {!participants.length ? (
        <div className="flex flex-col items-center py-12 gap-3 text-slate-500 dark:text-slate-400">
          <IconUsers size={32} strokeWidth={1.5} />
          <p className="text-sm">{t.noParticipants}</p>
        </div>
      ) : (
        <>
          {/* Progress bar (pre-reveal): red as the votes come in, green once everyone is in */}
          {!room.revealed && (
            <div className="flex items-center gap-3 mb-3 px-1">
              <div className="flex-1 h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden"
                role="progressbar" aria-valuemin={0} aria-valuemax={voters.length} aria-valuenow={effectiveVotedCount} aria-label={t.voteLabel}>
                <div className={`h-full rounded-full transition-[width,background-color] duration-500 ${allVoted ? 'bg-emerald-500' : 'bg-accent-500 dark:bg-accent-400'}`} style={{ width: `${voters.length ? (effectiveVotedCount / voters.length) * 100 : 0}%` }} />
              </div>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                {countdown !== null ? t.revealing : `${effectiveVotedCount}/${voters.length}`}
              </span>
            </div>
          )}

          {/* The table: a softly tinted surface, the seats on it */}
          <div className="rounded-xl p-2 sm:p-2.5 bg-slate-100/80 dark:bg-slate-950/60 ring-1 ring-inset ring-slate-200/80 dark:ring-slate-800">
          <div className={`grid ${crowded ? 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1.5' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2'}`}>
            {participants.map((p, seat) => {
              const isMe = p.id === user.id;
              // Reflect my own optimistic vote instantly (pre-reveal only).
              const voteVal = (isMe && !room.revealed) ? effectiveVote : room.votes[p.id];
              const hasVoted = Boolean(voteVal);
              const isCreatorP = p.id === room.creatorId;
              const isSpec = Boolean(p.spectator);
              const isAway = Boolean(p.away);
              const voteNum = cardValue(voteVal ?? '');
              const showOutliers = room.revealed && stats?.type === 'numeric' && !isConsensus && stats.min !== stats.max && !isNaN(voteNum);
              const isLowest = showOutliers && voteNum === stats.min;
              const isHighest = showOutliers && voteNum === stats.max;
              // Far from the rest: asked to explain (see `outliers`).
              const explains = room.revealed && !anonymous && outliers !== null && (voteVal === outliers.low || voteVal === outliers.high);
              const canKick = isCreator && !isMe && !isCreatorP;
              // Anyone can nudge a teammate who hasn't voted yet.
              const canNudge = !isMe && !isSpec && !isAway && !hasVoted && !room.revealed;
              const canReact = reactionsOn && !isMe && !isAway;
              // Their name for labels, with the tag when someone else here reads the same.
              const who = taggedName(p.name, p.id, lookalikes);
              return (
                <div
                  key={p.id}
                  data-participant-id={p.id}
                  // When this seat's card turns over at the reveal (room.css .pc-flip)
                  style={{ '--flip-delay': `${Math.round(seat * flipStep)}ms` } as React.CSSProperties}
                  className={`group relative flex min-w-0 flex-col items-center rounded-xl ${crowded ? 'gap-1.5 px-1.5 py-2.5' : 'gap-2 p-3'} bg-white dark:bg-slate-900 ring-1 ring-slate-200/80 dark:ring-slate-800 shadow-card transition-opacity ${isAway ? 'opacity-50' : ''}`}
                >
                  {/* Avatar + status badges; our own seat is ringed in the accent */}
                  <div className="relative">
                    <div className={`rounded-full ${isMe ? 'ring-2 ring-accent-500 dark:ring-accent-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''}`}>
                      <Avatar p={p} size={crowded ? 'sm' : 'md'} />
                    </div>
                    {isCreatorP && (
                      <span role="img" aria-label={rt.host} title={rt.host}
                        className="absolute -top-2 -end-2 w-5 h-5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-amber-600 dark:text-amber-400 shadow-[0_1px_2px_rgba(35,38,45,0.12)] flex items-center justify-center">
                        <IconCrown size={11} fill="currentColor" />
                      </span>
                    )}
                    {isAway && (
                      <span role="img" aria-label={rt.away} title={rt.away}
                        className="absolute -top-2 -start-2 w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-900 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                        <IconMoon size={10} />
                      </span>
                    )}
                    {isSpec && !isAway && (
                      <span role="img" aria-label={rt.spectator} title={rt.spectator}
                        className="absolute -bottom-1 -end-1 w-5 h-5 rounded-full bg-amber-200 dark:bg-amber-400 border-2 border-white dark:border-slate-900 text-amber-900 dark:text-amber-950 flex items-center justify-center">
                        <IconCoffee size={10} strokeWidth={2.5} />
                      </span>
                    )}
                  </div>

                  {/* Name, and its tag when it reads like someone else's (on our own seat too: others see it) */}
                  <span className="max-w-full min-w-0 inline-flex items-center justify-center gap-1">
                    <span dir="auto" title={isMe ? undefined : p.name} className={`text-sm truncate ${isMe ? 'font-semibold text-slate-900 dark:text-slate-50' : 'font-medium text-slate-700 dark:text-slate-200'}`}>
                      {isMe ? t.you : p.name}
                    </span>
                    {lookalikes.has(p.id) && <NameTag id={p.id} />}
                  </span>

                  {/* The seat's card (room.css): one size in every state, so nothing jumps at the reveal */}
                  {isSpec ? (
                    <span className={`h-14 inline-flex items-center text-[11px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide ${ZH_TRACKING} text-center leading-tight`}>{t.specStatus}</span>
                  ) : room.revealed && hasVoted && !anonymous ? (
                    // Turned over, a seat after the one before it; the lowest and highest get an arrow once face up.
                    <span className="relative">
                      <span className="pc-flip">
                        <span className={`pc inline-flex items-center justify-center min-w-10 h-14 px-1.5 rounded-md font-bold tabular-nums ${Array.from(voteVal!).length > 2 ? 'text-base' : 'text-xl'} ${revealChipClass(voteVal!, heroValue)}`}>
                          <CardFace card={voteVal!} />
                        </span>
                        <CardBack className="rounded-md" />
                      </span>
                      {(isLowest || isHighest) && (
                        <span title={isHighest ? t.statMax : t.statMin} aria-label={isHighest ? t.statMax : t.statMin} role="img"
                          className="pc-after-flip absolute -top-2 -end-2 w-5 h-5 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-100 shadow-[0_1px_2px_rgba(35,38,45,0.14)] flex items-center justify-center">
                          <IconArrowRight size={11} strokeWidth={3} className={isHighest ? '-rotate-90' : 'rotate-90'} />
                        </span>
                      )}
                    </span>
                  ) : hasVoted ? (
                    // Face down until the reveal (in an anonymous round, for good).
                    <CardBack className="pc-deal w-10 h-14 rounded-md" />
                  ) : (
                    // An empty place on the table, waiting for a card.
                    <span className="inline-flex items-center justify-center w-10 h-14 rounded-md border-[1.5px] border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 text-slate-300 dark:text-slate-700">
                      <Pip className="w-2 h-2.5" />
                    </span>
                  )}
                  {/* Inside the seat, under the card: it never crosses into the next row */}
                  {explains && (
                    <span title={t.outlierHint}
                      className="-mt-1 max-w-full px-1.5 min-h-5 inline-flex items-center rounded-full text-[11px] leading-tight font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-300/70 dark:border-amber-500/40 pc-after-flip">
                      {t.outlierBadge}<span className="sr-only"> ({t.outlierHint})</span>
                    </span>
                  )}

                  {/* Nudge a non-voter (anyone). Always visible on touch / small screens, on hover or focus elsewhere. */}
                  {canNudge && (
                    <button
                      type="button"
                      onClick={() => nudge(p.id)}
                      disabled={nudgeSent === p.id}
                      className={`absolute top-1 start-1 ${ICON_BTN} flex items-center justify-center transition-colors ${nudgeSent === p.id
                        ? 'text-emerald-600 dark:text-emerald-400 opacity-100'
                        : `text-slate-500 dark:text-slate-400 ${ICON_HOVER} ${TOUCH_REVEAL}`}`}
                      title={t.nudgeTitle}
                      aria-label={`${t.nudgeTitle}: ${who}`}
                    >{nudgeSent === p.id ? <IconCheck size={15} /> : <IconBell size={15} />}</button>
                  )}

                  {/* Throw an emoji at this person */}
                  {canReact && (
                    <div className="absolute bottom-1 start-1" onClick={e => e.stopPropagation()}>
                      <button type="button" onClick={() => { setShowTimerMenu(false); setReactPicker(cur => (cur === p.id ? null : p.id)); }}
                        aria-haspopup="menu" aria-expanded={reactPicker === p.id} title={fill(t.reactTo, { name: who })} aria-label={fill(t.reactTo, { name: who })}
                        className={`${ICON_BTN} flex items-center justify-center text-slate-500 dark:text-slate-400 ${ICON_HOVER} transition-colors ${reactPicker === p.id ? 'opacity-100 bg-accent-50 dark:bg-accent-500/15 text-accent-700! dark:text-accent-300!' : TOUCH_REVEAL}`}>
                        <IconSmile size={15} />
                      </button>
                    </div>
                  )}
                  {/* Centred over the seat (not hung off the corner button), so it stays on screen */}
                  {canReact && reactPicker === p.id && <ReactionMenu ref={reactRef} label={fill(t.reactTo, { name: who })} placement="bottom-12 sm:bottom-10 inset-x-0 mx-auto" onPick={emoji => react(emoji, p.id)} />}

                  {/* Hand over the host role (host), confirmed with a second click */}
                  {canKick && !p.away && (
                    hostConfirmTarget === p.id ? (
                      <button
                        type="button"
                        onClick={() => { setHostConfirmTarget(null); makeHost(p.id); }}
                        className="absolute bottom-1 end-1 px-2 h-10 sm:h-8 rounded-lg btn-primary text-white text-[11px] font-bold flex items-center gap-1"
                        aria-label={fill(t.hostFor, { name: who })}
                      ><IconCrown size={12} /> {asQuestion(t.makeHost, locale)}</button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setHostConfirmTarget(p.id); setTimeout(() => setHostConfirmTarget(cur => (cur === p.id ? null : cur)), 3000); }}
                        className={`absolute bottom-1 end-1 ${ICON_BTN} text-slate-500 dark:text-slate-400 ${ICON_HOVER} transition-colors flex items-center justify-center ${TOUCH_REVEAL}`}
                        title={t.makeHost}
                        aria-label={fill(t.hostFor, { name: who })}
                      ><IconCrown size={15} /></button>
                    )
                  )}

                  {/* Kick (host) */}
                  {canKick && (
                    kickConfirmTarget === p.id ? (
                      <button
                        type="button"
                        onClick={() => { if (kickConfirmTimerRef.current) clearTimeout(kickConfirmTimerRef.current); setKickConfirmTarget(null); kick(p.id); }}
                        className="absolute top-1 end-1 px-2 h-10 sm:h-8 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center gap-1"
                        aria-label={fill(t.kickFor, { name: who })}
                      ><IconX size={12} strokeWidth={3} /> {t.kickConfirm}</button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setKickConfirmTarget(p.id); if (kickConfirmTimerRef.current) clearTimeout(kickConfirmTimerRef.current); kickConfirmTimerRef.current = setTimeout(() => setKickConfirmTarget(null), 3000); }}
                        className={`absolute top-1 end-1 ${ICON_BTN} text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors flex items-center justify-center ${TOUCH_REVEAL}`}
                        title={rt.remove}
                        aria-label={`${rt.remove}: ${who}`}
                      ><IconX size={15} /></button>
                    )
                  )}
                </div>
              );
            })}
            {participants.length === 1 && (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl p-3 text-center border-[1.5px] border-dashed border-slate-300 dark:border-slate-700">
                <span className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center"><IconLink size={18} /></span>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 text-balance">{t.inviteTeam}</span>
                <button type="button" onClick={copyInvite}
                  className={`min-h-10 sm:min-h-9 px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${inviteCopied ? 'border-emerald-600/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : OUTLINE_BTN}`}>
                  {inviteCopied ? <IconCheck size={14} /> : <IconCopy size={14} />} {inviteCopied ? t.linkCopied : canShare ? t.shareLink : t.copyLink}
                </button>
              </div>
            )}
          </div>
          {/* Cards of people who voted before the meeting and aren't here: beside the table, never with a name */}
          {aheadCount > 0 && (
            <div data-ahead-votes className="mt-2 px-1 flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              {aheadCards.length > 0 ? (
                <>
                  <span>{t.aheadCards}</span>
                  <span className="inline-flex flex-wrap gap-1" dir="ltr">
                    {aheadCards.map((card, i) => (
                      <span key={`${i}:${card}`} className={`pc inline-flex items-center justify-center min-w-7 h-9 px-1.5 rounded-[5px] text-sm font-bold tabular-nums ${revealChipClass(card, heroValue)}`}><CardFace card={card} /></span>
                    ))}
                  </span>
                </>
              ) : (
                <>
                  <CardBack className="w-5 h-7 rounded-[4px]" />
                  <span>{plural(t.aheadCount, aheadCount, locale)}</span>
                </>
              )}
            </div>
          )}
          </div>{/* end the table */}
        </>
      )}
    </>
  );
}
