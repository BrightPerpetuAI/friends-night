"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type EventOption = { id: string; title: string; subtitle: string; isActive: boolean };
type Slot = { id: string; label: string; detail: string; startsAt: string | null; votes?: number };
type Item = { id: string; nameZh: string; nameEn: string; blurb: string; art: string; votes?: number };
type Guest = {
  id: string;
  name: string;
  inviteCode: string;
  isDemo: boolean;
  status: string;
  note: string;
  customDrink: string;
  customGame: string;
  slotIds: string[];
  drinkIds: string[];
  gameIds: string[];
};
type Overview = {
  events: EventOption[];
  event: {
    id: string;
    title: string;
    subtitle: string;
    themeLine: string;
    locationHint: string;
    dressHint: string;
    hostNote: string;
    isActive: boolean;
  } | null;
  slots: Slot[];
  drinks: Item[];
  games: Item[];
  guests: Guest[];
  summary: {
    guestCount: number;
    respondedCount: number;
    comingCount: number;
    maybeCount: number;
    noCount: number;
  };
};

function statusText(status: string): string {
  if (status === "coming") return "会来";
  if (status === "maybe") return "待定";
  if (status === "no") return "不来";
  return "未回复";
}

export function AdminApp() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [authed, setAuthed] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"overview" | "guests" | "event">("overview");
  const [data, setData] = useState<Overview | null>(null);
  const [eventId, setEventId] = useState("");
  const [toast, setToast] = useState("");
  const [newName, setNewName] = useState("");
  const [batch, setBatch] = useState("");
  const [draftEvent, setDraftEvent] = useState<Overview | null>(null);
  const [newEventTitle, setNewEventTitle] = useState("");

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  async function copy(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    flash(`已复制${label}`);
  }

  function inviteLink(code: string): string {
    return `${window.location.origin}/?code=${encodeURIComponent(code)}`;
  }

  function wechatMessage(guest: Guest): string {
    const title = data?.event?.title ?? "暖居派对";
    return `嗨 ${guest.name}！\n明义 邀请你来参加 ${title} 🏠🍸\n主题：喝酒 & 玩桌游\n\n你的专属邀请码：${guest.inviteCode}\n点这里打开邀请函：${inviteLink(guest.inviteCode)}\n\n期待和你一起碰杯、开一局！`;
  }

  async function loadOverview(nextEventId?: string) {
    const query = nextEventId ? `?eventId=${encodeURIComponent(nextEventId)}` : "";
    const response = await fetch(`/api/admin/overview${query}`, { cache: "no-store" });
    if (response.status === 401) {
      setAuthed(false);
      return;
    }
    if (!response.ok) {
      setError("后台数据暂时读不出来");
      return;
    }
    const payload = (await response.json()) as Overview;
    setData(payload);
    setDraftEvent(payload);
    setEventId(payload.event?.id ?? "");
    setAuthed(true);
  }

  useEffect(() => {
    (async () => {
      const response = await fetch("/api/admin/login", { cache: "no-store" });
      const payload = (await response.json()) as { configured?: boolean };
      setConfigured(Boolean(payload.configured));
      await loadOverview();
    })();
  }, []);

  const rankedSlots = useMemo(
    () => [...(data?.slots ?? [])].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0)),
    [data],
  );
  const rankedDrinks = useMemo(
    () => [...(data?.drinks ?? [])].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0)),
    [data],
  );
  const rankedGames = useMemo(
    () => [...(data?.games ?? [])].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0)),
    [data],
  );

  async function login() {
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(payload.error || "口令不对");
      return;
    }
    setPasscode("");
    await loadOverview();
  }

  if (!authed) {
    return (
      <main className="gate-wrap">
        <section className="plaque">
          <p className="chip" style={{ display: "inline-block" }}>
            Host only
          </p>
          <h1 className="display" style={{ fontSize: "2.2rem", margin: "10px 0" }}>
            主办人小屋
          </h1>
          {configured === false ? (
            <p className="muted">后台还锁着。请先在应用密钥里配置 HOST_PASSCODE，配置完成前谁也进不来。</p>
          ) : (
            <>
              <p className="muted">输入主办人口令，看看谁要来喝酒、谁要来下棋。</p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void login();
                }}
              >
                <input
                  className="code-input"
                  type="password"
                  value={passcode}
                  onChange={(event) => setPasscode(event.target.value)}
                  placeholder="HOST PASSCODE"
                  aria-label="主办人口令"
                />
                <div style={{ marginTop: 16 }}>
                  <button className="btn" type="submit" disabled={!passcode}>
                    打开后台
                  </button>
                </div>
              </form>
            </>
          )}
          {error ? <p className="error">{error}</p> : null}
          <Link className="host-link" href="/">
            回到邀请函
          </Link>
        </section>
      </main>
    );
  }

  if (!data || !draftEvent) {
    return (
      <main className="shell">
        <p>正在打开后台…</p>
      </main>
    );
  }

  return (
    <main className="shell shell-wide">
      <section className="paper hero-card">
        <p className="chip" style={{ display: "inline-block" }}>
          明义&apos;s host desk
        </p>
        <h1 className="display" style={{ fontSize: "2.2rem", margin: "8px 0" }}>
          派对后台
        </h1>
        <p className="muted">永久邀请码、菜单和回复都在这里。Permanent invite codes stay with each friend.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
          <select
            className="field"
            style={{ width: "auto", marginTop: 0 }}
            value={eventId}
            onChange={(event) => {
              const next = event.target.value;
              setEventId(next);
              void loadOverview(next);
            }}
          >
            {data.events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
                {event.isActive ? " · 当前开放" : ""}
              </option>
            ))}
          </select>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              setAuthed(false);
            }}
          >
            退出
          </button>
        </div>
      </section>

      <div className="tabs">
        {[
          ["overview", "回复总览"],
          ["guests", "嘉宾与邀请码"],
          ["event", "派对设置"],
        ].map(([id, label]) => (
          <button key={id} type="button" className={`tab ${tab === id ? "on" : ""}`} onClick={() => setTab(id as typeof tab)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <>
          <div className="admin-grid stats">
            <div className="paper stat">
              <span className="muted">已回复</span>
              <b>
                {data.summary.respondedCount}/{data.summary.guestCount}
              </b>
            </div>
            <div className="paper stat">
              <span className="muted">会来</span>
              <b>{data.summary.comingCount}</b>
            </div>
            <div className="paper stat">
              <span className="muted">待定</span>
              <b>{data.summary.maybeCount}</b>
            </div>
            <div className="paper stat">
              <span className="muted">未回复</span>
              <b>{data.summary.guestCount - data.summary.respondedCount}</b>
            </div>
          </div>
          <section className="paper section">
            <h2 className="display">最合适的日子</h2>
            {rankedSlots.map((slot) => (
              <div className="vibe" key={slot.id}>
                <span>
                  {slot.label} · {slot.detail}
                </span>
                <b>{slot.votes ?? 0}</b>
              </div>
            ))}
            <h2 className="display" style={{ marginTop: 16 }}>
              最想喝
            </h2>
            {rankedDrinks.slice(0, 5).map((drink) => (
              <div className="vibe" key={drink.id}>
                <span>{drink.nameZh}</span>
                <b>{drink.votes ?? 0}</b>
              </div>
            ))}
            <h2 className="display" style={{ marginTop: 16 }}>
              最想玩
            </h2>
            {rankedGames.slice(0, 5).map((game) => (
              <div className="vibe" key={game.id}>
                <span>{game.nameZh}</span>
                <b>{game.votes ?? 0}</b>
              </div>
            ))}
          </section>
          <section className="paper section">
            <h2 className="display">每位朋友的回复</h2>
            {data.guests.map((guest) => (
              <div className="guest-row" key={guest.id}>
                <b>
                  {guest.name}
                  {guest.isDemo ? " · 演示" : ""}
                </b>
                <div className="muted">
                  {statusText(guest.status)} · <span className="mono">{guest.inviteCode}</span>
                </div>
                <div>
                  时段：
                  {guest.slotIds
                    .map((id) => data.slots.find((slot) => slot.id === id)?.label)
                    .filter(Boolean)
                    .join("、") || "—"}
                </div>
                <div>
                  喝：
                  {[
                    ...guest.drinkIds.map((id) => data.drinks.find((drink) => drink.id === id)?.nameZh),
                    guest.customDrink,
                  ]
                    .filter(Boolean)
                    .join("、") || "—"}
                </div>
                <div>
                  玩：
                  {[
                    ...guest.gameIds.map((id) => data.games.find((game) => game.id === id)?.nameZh),
                    guest.customGame,
                  ]
                    .filter(Boolean)
                    .join("、") || "—"}
                </div>
                {guest.note ? <div className="muted">留言：{guest.note}</div> : null}
              </div>
            ))}
          </section>
        </>
      ) : null}

      {tab === "guests" ? (
        <section className="paper section">
          <h2 className="display">添加朋友</h2>
          <p className="muted">每位朋友只会生成一次永久邀请码，之后不会变。</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              className="field"
              style={{ flex: 1, minWidth: 180 }}
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="朋友的名字"
            />
            <button
              className="btn"
              type="button"
              onClick={async () => {
                const response = await fetch("/api/admin/guests", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ name: newName }),
                });
                if (!response.ok) {
                  flash("添加失败");
                  return;
                }
                setNewName("");
                await loadOverview(eventId);
                flash("已生成永久邀请码");
              }}
            >
              添加
            </button>
          </div>
          <textarea
            className="field"
            rows={3}
            value={batch}
            onChange={(event) => setBatch(event.target.value)}
            placeholder="批量添加：一行一个名字"
          />
          <button
            className="btn btn-sage"
            type="button"
            style={{ marginTop: 10 }}
            onClick={async () => {
              const names = batch.split("\n").map((line) => line.trim()).filter(Boolean);
              const response = await fetch("/api/admin/guests", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ names }),
              });
              if (!response.ok) {
                flash("批量添加失败");
                return;
              }
              setBatch("");
              await loadOverview(eventId);
              flash("名单和邀请码都准备好了");
            }}
          >
            批量生成邀请码
          </button>

          {data.guests.map((guest) => (
            <div className="guest-row" key={guest.id}>
              <div style={{ display: "grid", gap: 8 }}>
                <input
                  className="field"
                  style={{ marginTop: 0 }}
                  defaultValue={guest.name}
                  onBlur={async (event) => {
                    const name = event.target.value.trim();
                    if (!name || name === guest.name) return;
                    await fetch(`/api/admin/guests/${guest.id}`, {
                      method: "PATCH",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ name }),
                    });
                    await loadOverview(eventId);
                  }}
                />
                {guest.isDemo ? <span className="chip" style={{ justifySelf: "start" }}>演示嘉宾，可删除</span> : null}
              </div>
              <p style={{ margin: "8px 0" }}>
                永久邀请码 <b className="mono">{guest.inviteCode}</b>
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button className="mini" type="button" onClick={() => void copy(guest.inviteCode, "邀请码")}>
                  复制邀请码
                </button>
                <button className="mini" type="button" onClick={() => void copy(inviteLink(guest.inviteCode), "邀请链接")}>
                  复制链接
                </button>
                <button className="mini" type="button" onClick={() => void copy(wechatMessage(guest), "微信邀请")}>
                  复制微信邀请
                </button>
                <button
                  className="mini"
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`确定移除 ${guest.name}？其他人的邀请码不会变。`)) return;
                    await fetch(`/api/admin/guests/${guest.id}`, { method: "DELETE" });
                    await loadOverview(eventId);
                  }}
                >
                  移除
                </button>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {tab === "event" && draftEvent.event ? (
        <section className="paper section">
          <h2 className="display">编辑当前查看的派对</h2>
          <input
            className="field"
            value={draftEvent.event.title}
            onChange={(event) =>
              setDraftEvent({ ...draftEvent, event: { ...draftEvent.event!, title: event.target.value } })
            }
            placeholder="标题"
          />
          <input
            className="field"
            value={draftEvent.event.subtitle}
            onChange={(event) =>
              setDraftEvent({ ...draftEvent, event: { ...draftEvent.event!, subtitle: event.target.value } })
            }
            placeholder="英文副标题"
          />
          <input
            className="field"
            value={draftEvent.event.themeLine}
            onChange={(event) =>
              setDraftEvent({ ...draftEvent, event: { ...draftEvent.event!, themeLine: event.target.value } })
            }
            placeholder="主题"
          />
          <input
            className="field"
            value={draftEvent.event.locationHint}
            onChange={(event) =>
              setDraftEvent({ ...draftEvent, event: { ...draftEvent.event!, locationHint: event.target.value } })
            }
            placeholder="地点提示"
          />
          <input
            className="field"
            value={draftEvent.event.dressHint}
            onChange={(event) =>
              setDraftEvent({ ...draftEvent, event: { ...draftEvent.event!, dressHint: event.target.value } })
            }
            placeholder="着装提示"
          />
          <textarea
            className="field"
            rows={3}
            value={draftEvent.event.hostNote}
            onChange={(event) =>
              setDraftEvent({ ...draftEvent, event: { ...draftEvent.event!, hostNote: event.target.value } })
            }
            placeholder="给朋友的话"
          />

          <h3>时段</h3>
          {draftEvent.slots.map((slot, index) => (
            <div className="edit-row" key={slot.id || index}>
              <input
                className="field"
                value={slot.label}
                onChange={(event) => {
                  const slots = draftEvent.slots.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, label: event.target.value } : item,
                  );
                  setDraftEvent({ ...draftEvent, slots });
                }}
              />
              <input
                className="field"
                value={slot.detail}
                onChange={(event) => {
                  const slots = draftEvent.slots.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, detail: event.target.value } : item,
                  );
                  setDraftEvent({ ...draftEvent, slots });
                }}
              />
              <button
                className="mini"
                type="button"
                onClick={() =>
                  setDraftEvent({ ...draftEvent, slots: draftEvent.slots.filter((_, itemIndex) => itemIndex !== index) })
                }
              >
                删除时段
              </button>
            </div>
          ))}
          <button
            className="mini"
            type="button"
            onClick={() =>
              setDraftEvent({
                ...draftEvent,
                slots: [...draftEvent.slots, { id: "", label: "新时段", detail: "", startsAt: null }],
              })
            }
          >
            加一个时段
          </button>

          <h3>酒单</h3>
          {draftEvent.drinks.map((drink, index) => (
            <div className="edit-row" key={drink.id || index}>
              <input
                className="field"
                value={drink.nameZh}
                onChange={(event) => {
                  const drinks = draftEvent.drinks.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, nameZh: event.target.value } : item,
                  );
                  setDraftEvent({ ...draftEvent, drinks });
                }}
              />
              <input
                className="field"
                value={drink.nameEn}
                onChange={(event) => {
                  const drinks = draftEvent.drinks.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, nameEn: event.target.value } : item,
                  );
                  setDraftEvent({ ...draftEvent, drinks });
                }}
              />
              <button
                className="mini"
                type="button"
                onClick={() =>
                  setDraftEvent({
                    ...draftEvent,
                    drinks: draftEvent.drinks.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
              >
                删除这杯
              </button>
            </div>
          ))}
          <button
            className="mini"
            type="button"
            onClick={() =>
              setDraftEvent({
                ...draftEvent,
                drinks: [
                  ...draftEvent.drinks,
                  { id: "", nameZh: "新特调", nameEn: "", blurb: "", art: "cocktail" },
                ],
              })
            }
          >
            加一杯
          </button>

          <h3>桌游</h3>
          {draftEvent.games.map((game, index) => (
            <div className="edit-row" key={game.id || index}>
              <input
                className="field"
                value={game.nameZh}
                onChange={(event) => {
                  const games = draftEvent.games.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, nameZh: event.target.value } : item,
                  );
                  setDraftEvent({ ...draftEvent, games });
                }}
              />
              <input
                className="field"
                value={game.nameEn}
                onChange={(event) => {
                  const games = draftEvent.games.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, nameEn: event.target.value } : item,
                  );
                  setDraftEvent({ ...draftEvent, games });
                }}
              />
              <button
                className="mini"
                type="button"
                onClick={() =>
                  setDraftEvent({
                    ...draftEvent,
                    games: draftEvent.games.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
              >
                删除这个游戏
              </button>
            </div>
          ))}
          <button
            className="mini"
            type="button"
            onClick={() =>
              setDraftEvent({
                ...draftEvent,
                games: [...draftEvent.games, { id: "", nameZh: "新游戏", nameEn: "", blurb: "", art: "cards" }],
              })
            }
          >
            加一个游戏
          </button>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
            <button
              className="btn"
              type="button"
              onClick={async () => {
                const response = await fetch(`/api/admin/events/${draftEvent.event!.id}`, {
                  method: "PATCH",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({
                    title: draftEvent.event!.title,
                    subtitle: draftEvent.event!.subtitle,
                    themeLine: draftEvent.event!.themeLine,
                    locationHint: draftEvent.event!.locationHint,
                    dressHint: draftEvent.event!.dressHint,
                    hostNote: draftEvent.event!.hostNote,
                    slots: draftEvent.slots,
                    drinks: draftEvent.drinks,
                    games: draftEvent.games,
                  }),
                });
                if (!response.ok) {
                  flash("保存失败");
                  return;
                }
                await loadOverview(draftEvent.event!.id);
                flash("派对设置已保存");
              }}
            >
              保存派对设置
            </button>
            {!draftEvent.event.isActive ? (
              <button
                className="btn btn-sage"
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/events/${draftEvent.event!.id}/activate`, { method: "POST" });
                  await loadOverview(draftEvent.event!.id);
                  flash("已切换为当前开放的派对");
                }}
              >
                设为当前派对
              </button>
            ) : null}
          </div>

          <h3 style={{ marginTop: 22 }}>再开一场</h3>
          <input
            className="field"
            value={newEventTitle}
            onChange={(event) => setNewEventTitle(event.target.value)}
            placeholder="新派对名字，比如 春日桌游夜"
          />
          <button
            className="btn btn-sage"
            type="button"
            style={{ marginTop: 10 }}
            onClick={async () => {
              const response = await fetch("/api/admin/events", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ title: newEventTitle || "新的小聚会" }),
              });
              const payload = (await response.json()) as { id?: string };
              if (!response.ok || !payload.id) {
                flash("创建失败");
                return;
              }
              setNewEventTitle("");
              await loadOverview(payload.id);
              flash("新派对已创建，朋友们的邀请码还能继续用");
            }}
          >
            创建新派对
          </button>
        </section>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </main>
  );
}
