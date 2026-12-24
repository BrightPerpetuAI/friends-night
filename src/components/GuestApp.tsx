"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CocktailPair, DrinkArt, GameArt, HouseKey, SlotArt } from "@/components/Art";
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
type Vibes = {
  respondedCount: number;
  slots: { id: string; label: string; detail: string; votes: number }[];
  drinks: { id: string; nameZh: string; votes: number }[];
  games: { id: string; nameZh: string; votes: number }[];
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

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function sheen(event: React.PointerEvent<HTMLButtonElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

function CheckMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.2 8.2 6.4 11.4 12.8 4.6" />
    </svg>
  );
}

function Doorway({
  mode,
  children,
}: {
  mode: "closed" | "pulse" | "opening";
  children: React.ReactNode;
}) {
  return (
    <div className={`doorway ${mode}`} aria-hidden={mode === "opening"}>
      <div className="bloom" />
      <div className="door-row">
        <div className="door door-left" />
        <div className="door door-right" />
      </div>
      <div className="seam" />
      {children}
    </div>
  );
}

export function GuestApp({ initialCode }: { initialCode: string }) {
  const [phase, setPhase] = useState<"boot" | "gate" | "opening" | "party" | "saved">("boot");
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<GuestPayload | null>(null);
  const [draft, setDraft] = useState<Rsvp>(emptyRsvp);
  const [vibes, setVibes] = useState<Vibes | null>(null);
  const [confetti, setConfetti] = useState(0);
  const [pulsing, setPulsing] = useState(false);

  async function loadGuest(): Promise<boolean> {
    const response = await fetch("/api/guest", { cache: "no-store" });
    if (!response.ok) return false;
    const payload = (await response.json()) as GuestPayload;
    setData(payload);
    setDraft(payload.rsvp ?? emptyRsvp);
    document.title = payload.event ? `${payload.event.title} · 邀请函` : "暖居邀请函";
    return true;
  }

  async function loadVibes() {
    const response = await fetch("/api/guest/vibes", { cache: "no-store" });
    if (!response.ok) return;
    setVibes((await response.json()) as Vibes);
  }

  async function unlock(nextCode: string, animated: boolean) {
    setBusy(true);
    setError("");
    if (animated) setPulsing(true);
    const response = await fetch("/api/unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: nextCode }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setBusy(false);
      setPulsing(false);
      setPhase("gate");
      setError(payload.error || "这枚钥匙对不上哦");
      return;
    }
    setPulsing(false);
    setBusy(false);
    if (animated) setPhase("opening");
    const reveal =
      animated && !prefersReducedMotion()
        ? new Promise((resolve) => setTimeout(resolve, 1050))
        : Promise.resolve();
    const loaded = loadGuest().then(async (ok) => {
      if (ok) await loadVibes();
      return ok;
    });
    const [ok] = await Promise.all([loaded, reveal]);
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
        setPhase("boot");
        if (!prefersReducedMotion()) {
          await new Promise((resolve) => setTimeout(resolve, 420));
        }
        if (cancelled) return;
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
      if (payload.rsvp?.status) await loadVibes();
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
    await loadVibes();
    setConfetti((value) => value + 1);
    setPhase("saved");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (navigator.vibrate) navigator.vibrate(18);
  }

  async function leave() {
    await fetch("/api/guest", { method: "DELETE" });
    setData(null);
    setDraft(emptyRsvp);
    setVibes(null);
    setCode("");
    setPhase("gate");
    document.title = "暖居邀请函";
  }

  const doorwayMode = phase === "opening" ? "opening" : pulsing ? "pulse" : "closed";
  const showDoorway = phase === "boot" || phase === "gate" || phase === "opening" || !data;

  const gatePlaque = (
    <section className="plaque">
      <div className="seal">
        <HouseKey />
      </div>
      {phase === "boot" || phase === "opening" ? (
        <>
          <p className="display" style={{ fontSize: "1.8rem", margin: "8px 0" }}>
            {phase === "opening" ? "钥匙转了一下…" : "正在找你的邀请函"}
          </p>
          <p className="muted">A little key, a little party.</p>
        </>
      ) : (
        <>
          <p className="chip" style={{ display: "inline-block" }}>
            VIP House Key
          </p>
          <h1 className="display" style={{ fontSize: "2.2rem", margin: "12px 0 6px" }}>
            拆开这封邀请函
          </h1>
          <p className="muted">输入你的专属邀请码。</p>
          <p className="house-note">别带礼物，可以带零食饮料 & 桌游</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void unlock(code, true);
            }}
          >
            <input
              className="code-input"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="HOME-XXXX"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              aria-label="邀请码"
            />
            <div style={{ marginTop: 18 }}>
              <button className="btn" type="submit" disabled={busy || !code.trim()}>
                {busy ? "正在开门…" : "用钥匙开门"}
              </button>
            </div>
          </form>
          {error ? <p className="error">{error}</p> : null}
          <Link className="host-link" href="/admin">
            主办人入口
          </Link>
        </>
      )}
    </section>
  );

  if (showDoorway && (phase === "boot" || phase === "gate" || !data)) {
    return (
      <main className="gate-wrap">
        <Doorway mode={doorwayMode}>{gatePlaque}</Doorway>
      </main>
    );
  }

  if (!data?.event) {
    return (
      <main className="shell">
        <section className="paper hero-card">
          <h1 className="display">欢迎你，{data?.guest.name}！</h1>
          <p className="muted">派对还在布置中，稍后再来看看。</p>
        </section>
      </main>
    );
  }

  if (phase === "saved" || (phase === "opening" && Boolean(data.rsvp?.status))) {
    const pass = (
      <main className="shell lounge">
        <Confetti fire={confetti} />
        <section className="paper hero-card pass">
          <div className="clink">
            <CocktailPair side="left" />
            <CocktailPair side="right" />
          </div>
          <p className="chip" style={{ display: "inline-block" }}>
            Party Pass
          </p>
          <h1 className="display pass-title">
            <span className="guest-name">{data.guest.name}</span>
            <span className="pass-title-line">的派对通行证</span>
          </h1>
          <p className="muted">
            {data.event.title} · {data.event.themeLine}
          </p>
          <div className="chip-row" style={{ marginTop: 12 }}>
            <span className="chip">{statusLabel(draft.status)}</span>
            <span className="chip">
              钥匙 <span className="mono">{data.guest.inviteCode}</span>
            </span>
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

        <section className="paper section">
          <h2 className="display">大家的气氛</h2>
          <p className="muted">只显示合计，不透露其他朋友是谁。Group vibes, no names.</p>
          <p className="vibe-count">{vibes ? `${vibes.respondedCount} 位朋友已经回复` : "正在收集气氛…"}</p>
          <h3>最受欢迎的时段</h3>
          {(vibes?.slots ?? []).slice(0, 3).map((slot) => (
            <div className="vibe" key={slot.id}>
              <span>
                {slot.label} · {slot.detail}
              </span>
              <b>{slot.votes}</b>
            </div>
          ))}
          <h3>最想喝</h3>
          {(vibes?.drinks ?? [])
            .filter((drink) => drink.votes > 0)
            .slice(0, 3)
            .map((drink) => (
              <div className="vibe" key={drink.id}>
                <span>{drink.nameZh}</span>
                <b>{drink.votes}</b>
              </div>
            ))}
          <h3>最想玩</h3>
          {(vibes?.games ?? [])
            .filter((game) => game.votes > 0)
            .slice(0, 3)
            .map((game) => (
              <div className="vibe" key={game.id}>
                <span>{game.nameZh}</span>
                <b>{game.votes}</b>
              </div>
            ))}
        </section>
      </main>
    );
    if (phase === "opening") {
      return (
        <>
          {pass}
          <Doorway mode="opening">{gatePlaque}</Doorway>
        </>
      );
    }
    return pass;
  }

  const party = (
    <main className="shell lounge">
      <section className="paper hero-card">
        <p className="chip" style={{ display: "inline-block" }}>
          {data.event.subtitle || "Housewarming Party"}
        </p>
        <h1 className="display welcome-title">
          欢迎你，<span className="guest-name">{data.guest.name}</span>！
        </h1>
        <p style={{ margin: 0 }}>
          {data.event.title} · {data.event.themeLine}
        </p>
        <p className="muted">{data.event.hostNote}</p>
        <div className="chip-row">
          <span className="chip">{data.event.locationHint}</span>
          <span className="chip">{data.event.dressHint}</span>
        </div>
      </section>

      <section className="paper section">
        <h2 className="display">哪天方便？</h2>
        <p className="muted">可以多选 · Pick every slot that works</p>
        <div className="grid-cards">
          {(data.slots ?? []).map((slot) => {
            const on = draft.slotIds.includes(slot.id);
            return (
              <button
                key={slot.id}
                type="button"
                className={`pick ${on ? "on" : ""}`}
                aria-pressed={on}
                onPointerMove={sheen}
                onClick={() => setDraft((current) => ({ ...current, slotIds: toggle(current.slotIds, slot.id) }))}
              >
                <span className="art">
                  <SlotArt />
                </span>
                <span>
                  <b>{slot.label}</b>
                  {slot.id === "slot_jan1_eve" || slot.id === "slot_jan3_eve" ? (
                    <span className="best-tag">最优</span>
                  ) : null}
                  <br />
                  <span className="muted">{slot.detail}</span>
                </span>
                <span className="tick">{on ? <CheckMark /> : null}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="paper section">
        <h2 className="display">想喝哪一杯？</h2>
        <p className="muted">鸡尾酒可以多点 · Cocktails & mocktails</p>
        <div className="grid-cards">
          {(data.drinks ?? []).map((drink) => {
            const on = draft.drinkIds.includes(drink.id);
            return (
              <button
                key={drink.id}
                type="button"
                className={`pick ${on ? "on" : ""}`}
                aria-pressed={on}
                onPointerMove={sheen}
                onClick={() => setDraft((current) => ({ ...current, drinkIds: toggle(current.drinkIds, drink.id) }))}
              >
                <span className="art">
                  <DrinkArt kind={drink.art} />
                </span>
                <span>
                  <b>
                    {drink.nameZh} <span className="muted">{drink.nameEn}</span>
                  </b>
                  <br />
                  <span className="muted">{drink.blurb}</span>
                </span>
                <span className="tick">{on ? <CheckMark /> : null}</span>
              </button>
            );
          })}
        </div>
        <input
          className="field"
          value={draft.customDrink}
          maxLength={40}
          placeholder="还有想喝的？"
          onChange={(event) => setDraft((current) => ({ ...current, customDrink: event.target.value }))}
        />
      </section>

      <section className="paper section">
        <h2 className="display">今晚想玩什么？</h2>
        <p className="muted">桌游也可以多选 · Board games</p>
        <div className="grid-cards">
          {(data.games ?? []).map((game) => {
            const on = draft.gameIds.includes(game.id);
            return (
              <button
                key={game.id}
                type="button"
                className={`pick ${on ? "on" : ""}`}
                aria-pressed={on}
                onPointerMove={sheen}
                onClick={() => setDraft((current) => ({ ...current, gameIds: toggle(current.gameIds, game.id) }))}
              >
                <span className="art">
                  <GameArt kind={game.art} />
                </span>
                <span>
                  <b>
                    {game.nameZh} <span className="muted">{game.nameEn}</span>
                  </b>
                  <br />
                  <span className="muted">{game.blurb}</span>
                </span>
                <span className="tick">{on ? <CheckMark /> : null}</span>
              </button>
            );
          })}
        </div>
        <input
          className="field"
          value={draft.customGame}
          maxLength={40}
          placeholder="想带 / 想玩别的？"
          onChange={(event) => setDraft((current) => ({ ...current, customGame: event.target.value }))}
        />
      </section>

      <section className="paper section">
        <h2 className="display">来不来？</h2>
        <div className="status-row">
          {[
            ["coming", "来！"],
            ["maybe", "看看再说"],
            ["no", "这次来不了"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`status ${draft.status === value ? "on" : ""}`}
              onClick={() => setDraft((current) => ({ ...current, status: value }))}
            >
              {label}
            </button>
          ))}
        </div>
        <textarea
          className="field"
          rows={3}
          maxLength={280}
          placeholder="想带什么、忌口、或者一句好玩的话"
          value={draft.note}
          onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
        />
        {error ? <p className="error">{error}</p> : null}
        <div style={{ marginTop: 14 }}>
          <button className="btn btn-sage" type="button" disabled={busy} onClick={() => void save()}>
            {busy ? "正在收好你的回复…" : "保存我的派对回复"}
          </button>
        </div>
      </section>
    </main>
  );

  if (phase === "opening") {
    return (
      <>
        {party}
        <Doorway mode="opening">{gatePlaque}</Doorway>
      </>
    );
  }

  return party;
}
