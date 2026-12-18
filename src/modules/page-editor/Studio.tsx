import { ImageField } from "./custom-fields";
import React, { useState, useEffect } from "react";
import Chatbot from "../../components/common/chatbot/chatbot";
import {
  defaults,
  normalize,
  Config,
} from "../../components/common/chatbot/config";
import { STRAPI_URL } from "../../services/strapiService";
import logo from "../../images/Dallas_logo_2.png";
import css from "./Studio.module.css";

const endpoint = STRAPI_URL + "/api/globals/site-settings?depth=0";
export default function Studio({
  token,
  expired,
}: {
  token: string;
  expired: () => void;
}) {
  const [draft, set] = useState(defaults);
  const [live, saved] = useState<Config>();
  const [busy, saving] = useState(false);
  const [status, report] = useState("Loading settings…");
  const [mobile, toggle] = useState(false);
  const [returning, visitor] = useState(false);
  const config = normalize(draft);
  const dirty = JSON.stringify(config) !== JSON.stringify(live);
  useEffect(() => {
    fetch(endpoint, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = normalize((await r.json()).chatbotConfig);
        saved(data);
        set(data);
        report("");
      })
      .catch(() => report("Could not load settings. Reload to retry."));
  }, []);
  useEffect(() => {
    if (!live || !dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [live, dirty]);
  async function publish() {
    saving(true);
    report("Publishing…");
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: "JWT " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ chatbotConfig: config }),
      });
      if ([401, 403].includes(r.status)) {
        expired();
        report("Sign in and publish again.");
        return;
      }
      if (!r.ok) throw Error();
      const body = await r.json();
      const stored = (body.result || body.doc || body).chatbotConfig;
      if (
        !stored ||
        JSON.stringify(normalize(stored)) !== JSON.stringify(config)
      )
        throw Error();
      saved(config);
      set(config);
      report("Published");
    } catch {
      report("Could not verify publication. Check CMS settings and retry.");
    } finally {
      saving(false);
    }
  }
  function field(key: keyof Config, label: string, type = "text") {
    const value = draft[key];
    const change = (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const v = e.target.value;
      set({
        ...draft,
        [key]:
          typeof value === "boolean"
            ? !value
            : type === "number"
              ? Number(v)
              : v,
      });
      report("");
    };
    return (
      <label>
        {label}
        {typeof value === "boolean" ? (
          <input type="checkbox" checked={value} onChange={change} />
        ) : type === "area" ? (
          <textarea rows={3} maxLength={400} value={value} onChange={change} />
        ) : (
          <input
            type={type}
            min={0}
            max={60}
            maxLength={key === "name" ? 32 : 400}
            value={value}
            onChange={change}
          />
        )}
      </label>
    );
  }
  return (
    <div className={css.studio}>
      <div className={css.bar}>
        <img alt="" src={logo} />
        <a href="/editor">Pages</a> / <strong>Chatbot Studio</strong>
        <small role="status">
          {status || (dirty ? "Unpublished edits" : "Live")}
        </small>
        <button
          disabled={!live || busy || !dirty || config.logo !== draft.logo}
          onClick={publish}
        >
          Publish live
        </button>
      </div>
      {live && (
        <div className={css.layout}>
          <fieldset className={css.panel} disabled={busy}>
            <details open>
              <summary>Messages</summary>
              {field("welcome", "Welcome message", "area")}
              {field("returning", "Returning visitor · use {name}", "area")}
              {field("placeholder", "Input placeholder")}
              {field(
                "suggestions",
                "Suggested questions · one per line, up to five",
                "area",
              )}
              {field("fallback", "Outside Dallas Trading’s scope", "area")}
            </details>
            <details>
              <summary>Chat window</summary>
              {field("name", "Assistant name")}
              <p>Assistant logo · defaults to the site logo</p>
              <ImageField
                value={draft.logo ? STRAPI_URL + draft.logo : ""}
                onChange={(url) => {
                  set({
                    ...draft,
                    logo: url ? new URL(url, STRAPI_URL).pathname : "",
                  });
                  report("");
                }}
              />
              {draft.logo !== config.logo && (
                <small>
                  Enter a CMS file path or leave blank for the site logo.
                </small>
              )}
              {field("color", "Header and replies", "color")}
              {field("accent", "Launcher and send button", "color")}
              {field("large", "Wide window")}
            </details>
            <details>
              <summary>Launcher and timing</summary>
              {field("left", "Position on left")}
              {field("logoBubble", "Use logo on launcher")}
              {field("auto", "Open automatically on desktop")}
              {draft.auto &&
                field("openDelay", "Open delay · 0–60 seconds", "number")}
              {field("tease", "Show mobile teaser")}
              {draft.tease && (
                <>
                  {field("teaser", "Teaser message")}
                  {field("delay", "Teaser delay · 0–60 seconds", "number")}
                </>
              )}
            </details>
            <button
              onClick={() => {
                set(live);
                report("");
              }}
            >
              Discard edits
            </button>
          </fieldset>
          <div className={css.stage}>
            <div className={css.controls}>
              <button aria-pressed={!mobile} onClick={() => toggle(false)}>
                Desktop
              </button>
              <button aria-pressed={mobile} onClick={() => toggle(true)}>
                Mobile
              </button>
              <button
                aria-pressed={returning}
                onClick={() => visitor(!returning)}
              >
                Returning visitor
              </button>
            </div>
            <div
              className={css.frame}
              style={{ width: mobile ? 340 : config.large ? 460 : 390 }}
            >
              <Chatbot
                key={String(returning)}
                draft={{
                  ...config,
                  welcome: returning
                    ? config.returning.replace("{name}", "Alex")
                    : config.welcome,
                }}
              />
            </div>
            <small>
              Chat preview after registration · Local replies only · Enquiries
              disabled
            </small>
          </div>
        </div>
      )}
    </div>
  );
}
