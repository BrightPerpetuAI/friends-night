"use client";

import { useEffect, useMemo, useState } from "react";
import { CocktailPair, DrinkArt, GameArt } from "@/components/Art";
import { GateScene } from "@/components/GateScene";
import { Confetti } from "@/components/Confetti";

type Slot = { id: string; label: string; detail: string };
type Choice = { id: string; nameZh: string; nameEn: string; blurb: string; art: string };
type Rsvp = {
  status: string;
  note: string;
  customDrink: string;
  customGame: string;
  slotIds: string[];
  drinkIds: string[];
  gameIds: string[];
};
type GuestPayload = {
  guest: { name: string; inviteCode: string };
  event: {
    title: string;
    subtitle: string;
    themeLine: string;
    locationHint: string;
    dressHint: string;
    hostNote: string;
  } | null;
  slots?: Slot[];
  drinks?: Choice[];
  games?: Choice[];
  rsvp?: Rsvp;
};
const emptyRsvp: Rsvp = {
  status: "",
  note: "",
  customDrink: "",
  customGame: "",
  slotIds: [],
  drinkIds: [],
  gameIds: [],
};

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

function statusLabel(status: string): string {
  if (status === "coming") return "会来 · Coming";
  if (status === "maybe") return "看看再说 · Maybe";
  if (status === "no") return "这次来不了";
  return "还没选";
}

const SLOT_FACE: Record<string, { day: string; date: string; when: string }> = {
  slot_jan1_eve: { day: "01", date: "1月1日", when: "周五 · 晚上" },
  slot_jan3_eve: { day: "03", date: "1月3日", when: "周日 · 晚上" },
  slot_jan8_eve: { day: "08", date: "1月8日", when: "周五 · 晚上" },
  slot_jan10_eve: { day: "10", date: "1月10日", when: "周日 · 晚上" },
  slot_jan15_eve: { day: "15", date: "1月15日", when: "周五 · 晚上" },
  slot_jan17_eve: { day: "17", date: "1月17日", when: "周日 · 晚上" },
};

const SOFT_DRINK_IDS = new Set(["drink_mock", "drink_pepsi", "drink_canada", "drink_genki", "drink_c100"]);

function slotFace(slot: Slot) {
  return SLOT_FACE[slot.id] ?? { day: slot.label, date: slot.label, when: slot.detail };
}

function isSoftDrink(drink: Choice) {
  return SOFT_DRINK_IDS.has(drink.id) || drink.art === "mocktail" || drink.art === "pepsi" || drink.art === "ginger" || drink.art === "genki" || drink.art === "c100";
}

function InviteHeader() {
  return (
    <header className="invite-top">
      <span className="invite-top-spacer" aria-hidden="true" />
      <p className="invite-brand">
        <span className="invite-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M4 11.5 12 5l8 6.5V20H4z" fill="none" stroke="#fff" strokeWidth="1.8" />
            <path d="M10 20v-5h4v5" fill="none" stroke="#fff" strokeWidth="1.8" />
          </svg>
        </span>
        LMY搬家啦！
      </p>
      <p className="invite-event">
        <span aria-hidden="true" />
        EVENT 001
      </p>
    </header>
  );
}

export function GuestApp({ initialCode }: { initialCode: string }) {
  const [phase, setPhase] = useState<"boot" | "gate" | "opening" | "party" | "saved">("boot");
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<GuestPayload | null>(null);
  const [draft, setDraft] = useState<Rsvp>(emptyRsvp);
  const [confetti, setConfetti] = useState(0);

  async function loadGuest(): Promise<boolean> {
    const response = await fetch("/api/guest", { cache: "no-store" });
    if (!response.ok) return false;
    const payload = (await response.json()) as GuestPayload;
    setData(payload);
    setDraft(payload.rsvp ?? emptyRsvp);
    document.title = "LMY搬家啦！";
    return true;
  }

  async function unlock(nextCode: string, animated: boolean) {
    setBusy(true);
    setError("");
    const response = await fetch("/api/unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: nextCode }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; role?: string };
    if (!response.ok) {
      setBusy(false);
      setPhase("gate");
      setError(payload.error || "这枚钥匙对不上哦");
      return;
    }
    if (payload.role === "host") {
      window.location.assign("/admin");
      return;
    }
    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animated && !reduceMotion) {
      setPhase("opening");
      await Promise.all([loadGuest(), new Promise((resolve) => setTimeout(resolve, 650))]);
    }
    const ok = await loadGuest();
    setBusy(false);
    if (!ok) {
      setPhase("gate");
      setError("邀请函暂时打不开，请再试一次");
      return;
    }
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    const guest = await fetch("/api/guest", { cache: "no-store" }).then((res) => res.json() as Promise<GuestPayload>);
    setPhase(guest.rsvp?.status ? "saved" : "party");
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (initialCode.trim()) {
        await unlock(initialCode, true);
        return;
      }
      const ok = await loadGuest();
      if (cancelled) return;
      if (!ok) {
        setPhase("gate");
        return;
      }
      const response = await fetch("/api/guest", { cache: "no-store" });
      const payload = (await response.json()) as GuestPayload;
      setPhase(payload.rsvp?.status ? "saved" : "party");
    })();
    return () => {
      cancelled = true;
    };
    // initial unlock runs once on entry
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  const selectedSlots = useMemo(
    () => (data?.slots ?? []).filter((slot) => draft.slotIds.includes(slot.id)),
    [data, draft.slotIds],
  );
  const selectedDrinks = useMemo(
    () => (data?.drinks ?? []).filter((drink) => draft.drinkIds.includes(drink.id)),
    [data, draft.drinkIds],
  );
  const selectedGames = useMemo(
    () => (data?.games ?? []).filter((game) => draft.gameIds.includes(game.id)),
    [data, draft.gameIds],
  );
  const cocktails = useMemo(() => (data?.drinks ?? []).filter((drink) => !isSoftDrink(drink)), [data]);
  const softDrinks = useMemo(() => (data?.drinks ?? []).filter((drink) => isSoftDrink(drink)), [data]);

  async function save() {
    if (!draft.status) {
      setError("先告诉我们你来不来呀");
      return;
    }
    setBusy(true);
    setError("");
    const response = await fetch("/api/guest/rsvp", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(draft),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error || "保存失败，请再试一次");
      return;
    }
    await loadGuest();
    setConfetti((value) => value + 1);
    setPhase("saved");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (navigator.vibrate) navigator.vibrate(18);
  }

  async function leave() {
    await fetch("/api/guest", { method: "DELETE" });
    setData(null);
    setDraft(emptyRsvp);
    setCode("");
    setPhase("gate");
    document.title = "LMY搬家啦！";
  }

  if (phase === "boot" || phase === "gate" || phase === "opening" || !data) {
    const doorOpen = phase === "opening";
    return (
      <main className="invite-gate">
        <header className="invite-top">
          <span className="invite-top-spacer" aria-hidden="true" />
          <p className="invite-brand">
            <span className="invite-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M4 11.5 12 5l8 6.5V20H4z" fill="none" stroke="#fff" strokeWidth="1.8" />
                <path d="M10 20v-5h4v5" fill="none" stroke="#fff" strokeWidth="1.8" />
              </svg>
            </span>
            LMY搬家啦！
          </p>
          <p className="invite-event">
            <span aria-hidden="true" />
            EVENT 001
          </p>
        </header>

        <div className="invite-hero">
          <section className="invite-copy">
            <p className="invite-eyebrow">— YOU&apos;RE INVITED</p>
            <h1 className="invite-title">
              <span>House</span>
              <em>Warming!</em>
            </h1>
            <div className="invite-tags">
              <span className="invite-tag peach">暖房派对</span>
              <span className="invite-tag sage">鸡尾酒 & 桌游</span>
            </div>
            <p className="invite-intro">
              明义的新家刚刚安顿好，就差你们来热闹一下！
              <br />
              一起喝点好喝的，再来几局桌游。
            </p>
            <p className="house-note">别带礼物，可以带零食饮料 & 桌游</p>
            <form
              className="invite-card"
              onSubmit={(event) => {
                event.preventDefault();
                void unlock(code, true);
              }}
            >
              <p className="invite-card-label">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <circle cx="8" cy="12" r="3.2" fill="none" stroke="#a93a28" strokeWidth="1.8" />
                  <path d="M11 12h9M17 12v3M20 12v2" fill="none" stroke="#a93a28" strokeWidth="1.8" />
                </svg>
                你的专属邀请码
              </p>
              <div className="invite-row">
                <input
                  className="invite-input"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="输入邀请码"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label="邀请码"
                />
                <button className="invite-cta" type="submit" disabled={busy || doorOpen || !code.trim()}>
                  {busy || doorOpen ? "正在开门…" : "开门进来 →"}
                </button>
              </div>
              {error ? <p className="error">{error}</p> : null}
            </form>
          </section>
          <GateScene open={doorOpen} />
        </div>

        <footer className="invite-foot">
          <p>♡ Made for friends, with love.</p>
          <p>🔒 好友限定 · BY INVITE ONLY</p>
        </footer>
      </main>
    );
  }

  if (!data.event) {
    return (
      <main className="shell">
        <section className="paper hero-card">
          <h1 className="display">欢迎你，{data.guest.name}！</h1>
          <p className="muted">派对还在布置中，稍后再来看看。</p>
        </section>
      </main>
    );
  }

  if (phase === "saved") {
    return (
      <main className="rsvp-page">
        <InviteHeader />
        <div className="rsvp-shell">
        <button className="rsvp-back" type="button" onClick={() => void leave()}>
          ← 返回邀请卡
        </button>
        <Confetti fire={confetti} />
        <section className="paper hero-card pass">
          <div className="clink">
            <CocktailPair side="left" />
            <CocktailPair side="right" />
          </div>
          <p className="chip pass-kicker">
            Party Pass
          </p>
          <h1 className="display pass-title">
            <span className="guest-name">{data.guest.name}</span>
            <span className="pass-title-line">的派对通行证</span>
          </h1>
          <p className="muted pass-subtitle">{data.event.title}</p>
          <div className="chip-row" style={{ marginTop: 12 }}>
            <span className="chip">{statusLabel(draft.status)}</span>
            <span className="chip">钥匙 {data.guest.inviteCode}</span>
          </div>
          <div className="pass-block">
            <span className="pass-label">能来的时段</span>
            <div className="chip-row">
              {selectedSlots.length ? (
                selectedSlots.map((slot) => (
                  <span className="chip" key={slot.id}>
                    {slot.label} · {slot.detail}
                  </span>
                ))
              ) : (
                <span className="muted">还没选时段</span>
              )}
            </div>
          </div>
          <div className="pass-block">
            <span className="pass-label">想喝</span>
            <div className="chip-row">
              {[
                ...(data.drinks ?? []).filter((drink) => draft.drinkIds.includes(drink.id)).map((drink) => drink.nameZh),
                draft.customDrink,
              ]
                .filter(Boolean)
                .map((drink) => (
                  <span className="chip" key={drink}>
                    {drink}
                  </span>
                ))}
              {draft.drinkIds.length === 0 && !draft.customDrink ? <span className="muted">还没点酒</span> : null}
            </div>
          </div>
          <div className="pass-block">
            <span className="pass-label">想玩</span>
            <div className="chip-row">
              {[
                ...(data.games ?? []).filter((game) => draft.gameIds.includes(game.id)).map((game) => game.nameZh),
                draft.customGame,
              ]
                .filter(Boolean)
                .map((game) => (
                  <span className="chip" key={game}>
                    {game}
                  </span>
                ))}
              {draft.gameIds.length === 0 && !draft.customGame ? <span className="muted">还没选游戏</span> : null}
            </div>
          </div>
          {draft.note ? (
            <div className="pass-block">
              <span className="pass-label">留言</span>
              <p style={{ margin: 0 }}>{draft.note}</p>
            </div>
          ) : null}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <button className="btn" type="button" onClick={() => setPhase("party")}>
              修改回复
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => void leave()}>
              换一位朋友
            </button>
          </div>
        </section>
        </div>
      </main>
    );
  }

  const drinkSummary = [
    ...selectedDrinks.map((drink) => drink.nameZh),
    draft.customDrink,
  ].filter(Boolean);
  const gameSummary = [
    ...selectedGames.map((game) => game.nameZh),
    draft.customGame,
  ].filter(Boolean);

  function renderDrink(drink: Choice) {
    const on = draft.drinkIds.includes(drink.id);
    return (
      <button
        key={drink.id}
        type="button"
        className={`rsvp-choice ${on ? "on" : ""}`}
        aria-pressed={on}
        onClick={() => setDraft((current) => ({ ...current, drinkIds: toggle(current.drinkIds, drink.id) }))}
      >
        <span className="rsvp-icon peach">
          <DrinkArt kind={drink.art} />
        </span>
        <span className="rsvp-choice-copy">
          <b>{drink.nameZh}</b>
          <span>
            {drink.nameEn} · {drink.blurb}
          </span>
        </span>
        <span className="rsvp-check" aria-hidden="true">
          {on ? "✓" : ""}
        </span>
      </button>
    );
  }

  return (
    <main className="rsvp-page">
      <InviteHeader />
      <div className="rsvp-shell">
        <button className="rsvp-back" type="button" onClick={() => void leave()}>
          ← 返回邀请卡
        </button>

        <section className="rsvp-hero">
          <div className="rsvp-hero-copy">
            <p className="invite-eyebrow">— HOUSEWARMING RSVP</p>
            <h1>欢迎来新家玩！</h1>
            <p>先挑个大家都有空的晚上，再决定喝什么、玩什么。</p>
            <div className="rsvp-pills">
              <span>2027年1月</span>
              <span>鸡尾酒 & 桌游</span>
            </div>
          </div>
          <div className="rsvp-arch" aria-hidden="true">
            <GateScene open={false} />
          </div>
        </section>

        <div className="rsvp-body">
          <div className="rsvp-main">
            <section className="rsvp-card">
              <div className="rsvp-card-head">
                <div>
                  <p className="rsvp-kicker">
                    <span>01</span> AVAILABILITY
                  </p>
                  <h2>哪天方便？</h2>
                  <p>请选出所有方便的晚上。</p>
                </div>
                <span className="rsvp-count">已选 {draft.slotIds.length}</span>
              </div>
              <div className="rsvp-grid">
                {(data.slots ?? []).map((slot) => {
                  const on = draft.slotIds.includes(slot.id);
                  const face = slotFace(slot);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      className={`rsvp-choice ${on ? "on" : ""}`}
                      aria-pressed={on}
                      onClick={() => setDraft((current) => ({ ...current, slotIds: toggle(current.slotIds, slot.id) }))}
                    >
                      <span className="rsvp-date">
                        <small>JAN</small>
                        <b>{face.day}</b>
                      </span>
                      <span className="rsvp-choice-copy">
                        <b>
                          {face.date}
                          {slot.id === "slot_jan1_eve" || slot.id === "slot_jan3_eve" ? (
                            <span className="best-tag">最优</span>
                          ) : null}
                        </b>
                        <span>{face.when}</span>
                      </span>
                      <span className="rsvp-check" aria-hidden="true">
                        {on ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rsvp-card">
              <div className="rsvp-card-head">
                <div>
                  <p className="rsvp-kicker">
                    <span>02</span> DRINKS MENU
                  </p>
                  <h2>想喝哪一杯？</h2>
                  <p>可以多选，不喝酒也有特调。</p>
                </div>
                <span className="rsvp-count">已选 {draft.drinkIds.length + (draft.customDrink.trim() ? 1 : 0)}</span>
              </div>
              <h3 className="rsvp-subhead">鸡尾酒 / Cocktails</h3>
              <div className="rsvp-grid">{cocktails.map(renderDrink)}</div>
              <h3 className="rsvp-subhead">无酒精分区 / Non-Alcoholic</h3>
              <div className="rsvp-grid">{softDrinks.map(renderDrink)}</div>
              <input
                className="field"
                value={draft.customDrink}
                maxLength={40}
                placeholder="还有想喝的？"
                onChange={(event) => setDraft((current) => ({ ...current, customDrink: event.target.value }))}
              />
            </section>

            <section className="rsvp-card">
              <div className="rsvp-card-head">
                <div>
                  <p className="rsvp-kicker sage">
                    <span>03</span> 桌游 / 游戏
                  </p>
                  <h2>想玩哪一局？</h2>
                  <p>可以多选。选了「其他」可以再写一款。</p>
                </div>
                <span className="rsvp-count">已选 {draft.gameIds.length + (draft.customGame.trim() ? 1 : 0)}</span>
              </div>
              <div className="rsvp-grid">
                {(data.games ?? []).map((game) => {
                  const on = draft.gameIds.includes(game.id);
                  return (
                    <button
                      key={game.id}
                      type="button"
                      className={`rsvp-choice ${on ? "on" : ""}`}
                      aria-pressed={on}
                      onClick={() => setDraft((current) => ({ ...current, gameIds: toggle(current.gameIds, game.id) }))}
                    >
                      <span className="rsvp-icon sage">
                        <GameArt kind={game.art} />
                      </span>
                      <span className="rsvp-choice-copy">
                        <b>{game.nameZh}</b>
                        <span>{game.blurb}</span>
                      </span>
                      <span className="rsvp-check" aria-hidden="true">
                        {on ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
              {(data.games ?? []).some((game) => draft.gameIds.includes(game.id) && (game.id === "game_other" || game.nameZh === "其他")) || draft.customGame.trim() ? (
                <input
                  className="field"
                  value={draft.customGame}
                  maxLength={40}
                  placeholder="其他想玩的游戏"
                  aria-label="其他想玩的游戏"
                  onChange={(event) => setDraft((current) => ({ ...current, customGame: event.target.value }))}
                />
              ) : null}
            </section>
          </div>

          <aside className="rsvp-summary">
            <p className="rsvp-summary-kicker">
              <span aria-hidden="true">♡</span> YOUR RSVP
            </p>
            <h2>我的派对回执</h2>
            <dl>
              <div>
                <dt>有空的时间</dt>
                <dd>{selectedSlots.length ? selectedSlots.map((slot) => slotFace(slot).date).join("、") : "未选择"}</dd>
              </div>
              <div>
                <dt>想喝的饮品</dt>
                <dd>{drinkSummary.length ? drinkSummary.join("、") : "未选择"}</dd>
              </div>
              <div>
                <dt>想玩的桌游</dt>
                <dd>{gameSummary.length ? gameSummary.join("、") : "未选择"}</dd>
              </div>
            </dl>
            <div className="rsvp-status">
              {[
                ["coming", "来！"],
                ["maybe", "看看再说"],
                ["no", "这次来不了"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={draft.status === value ? "on" : ""}
                  onClick={() => setDraft((current) => ({ ...current, status: value }))}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              className="field"
              rows={2}
              maxLength={280}
              placeholder="想带什么、忌口、或者一句好玩的话"
              value={draft.note}
              onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
            />
            {error ? <p className="error">{error}</p> : null}
            <button className="rsvp-submit" type="button" disabled={busy} onClick={() => void save()}>
              {busy ? "正在收好你的回复…" : "提交我的回复 →"}
            </button>
            {draft.slotIds.length === 0 ? <p className="rsvp-summary-note">还没有选择，请先选一个日期</p> : null}
          </aside>
        </div>
      </div>
    </main>
  );
}
