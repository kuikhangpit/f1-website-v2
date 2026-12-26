/* ===== ระบบสมาชิก (Supabase + Discord/Google/Facebook) ===== */
(function () {
  const SUPABASE_URL = "https://wtmnthhsivfeuwixeroa.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_gmOSMEzVUfMV38BykJwHTw_aXsl-Qfk";
  const PRIVACY_URL = "privacy.html";

  const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  const PROVIDERS = [["discord", "Discord"], ["google", "Google"], ["facebook", "Facebook"]];
  const TEAM_LIST = [
    ["mercedes", "Mercedes"], ["ferrari", "Ferrari"], ["redbull", "Red Bull Racing"], ["mclaren", "McLaren"],
    ["astonmartin", "Aston Martin"], ["alpine", "Alpine"], ["williams", "Williams"], ["racingbulls", "Racing Bulls"],
    ["haas", "Haas F1 Team"], ["audi", "Audi"], ["cadillac", "Cadillac"]
  ];
  const DRIVER_LIST = [
    ["russell", "George Russell"], ["antonelli", "Kimi Antonelli"], ["leclerc", "Charles Leclerc"],
    ["hamilton", "Lewis Hamilton"], ["norris", "Lando Norris"], ["piastri", "Oscar Piastri"], ["verstappen", "Max Verstappen"],
    ["hadjar", "Isack Hadjar"], ["lawson", "Liam Lawson"], ["lindblad", "Arvid Lindblad"], ["gasly", "Pierre Gasly"],
    ["colapinto", "Franco Colapinto"], ["bearman", "Oliver Bearman"], ["camara", "Rafael Camara"], ["hulkenberg", "Nico Hulkenberg"],
    ["bortoleto", "Gabriel Bortoleto"], ["sainz", "Carlos Sainz"], ["albon", "Alex Albon"], ["alonso", "Fernando Alonso"],
    ["stroll", "Lance Stroll"], ["perez", "Sergio Perez"], ["bottas", "Valtteri Bottas"]
  ];
  const TIER_LABEL = { free: "สมาชิกคุยข้างพิต", supporter: "Supporter", pro: "สมาชิกพิเศษ", admin: "แอดมิน" };

  const configured = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
  let sb = null, user = null, profile = null, loadError = "", flash = "";

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    });
    kids.flat().forEach(k => k != null && el.append(k));
    return el;
  };
  const safeUrl = u => { try { const x = new URL(u); return x.protocol === "https:" ? x.href : ""; } catch (e) { return ""; } };

  document.head.insertAdjacentHTML("beforeend", `<style>
    #authBtn { display: inline-flex; align-items: center; gap: 8px; background: transparent; color: var(--text, #f2f5ff);
      border: 1px solid var(--line, #292950); border-radius: 999px; padding: 6px 14px 6px 6px; font: 600 14px "Kanit", sans-serif; cursor: pointer; }
    #authBtn:hover { border-color: var(--red, #e10600); }
    #authBtn .av { width: 28px; height: 28px; border-radius: 50%; background: #2b2c3a; object-fit: cover; display: grid; place-items: center; font-size: 14px; }
    #authModal { position: fixed; inset: 0; z-index: 10000; display: grid; place-items: center; padding: 20px; background: rgba(10, 10, 20, .8); font-family: "Kanit", sans-serif; }
    #authModal .box { width: 100%; max-width: 440px; max-height: 90vh; overflow: auto; background: #1e1e34; color: #f2f5ff; border-radius: 16px;
      border-top: 4px solid #e10600; padding: 28px 24px; box-shadow: 0 20px 60px rgba(0, 0, 0, .6); }
    #authModal h2 { font-size: 21px; margin: 0 0 6px; border: 0; padding: 0; }
    #authModal p, #authModal label { font-size: 14px; line-height: 1.6; color: #b9c4e4; }
    #authModal .sub2 { margin-bottom: 16px; }
    #authModal .row { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    #authModal .row .av { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; background: #2b2c3a; }
    #authModal .tier { display: inline-block; font-size: 12px; padding: 2px 10px; border-radius: 999px; background: #e10600; color: #fff; }
    #authModal .tier.free { background: #38385c; }
    #authModal .btn { display: block; width: 100%; margin-top: 10px; padding: 12px; border-radius: 999px; border: 0; font: 600 15px "Kanit", sans-serif; cursor: pointer; color: #fff; background: #e10600; }
    #authModal .btn.alt { background: transparent; border: 1px solid #4a4b5e; }
    #authModal .btn.danger { background: transparent; color: #ff8a85; border: 1px solid #5a2a2a; font-weight: 400; font-size: 13px; }
    #authModal .btn:hover { opacity: .85; }
    #authModal .btn[disabled] { opacity: .5; cursor: wait; }
    #authModal select { width: 100%; margin: 4px 0 12px; padding: 10px; border-radius: 8px; border: 1px solid #4a4b5e; background: #14141e; color: #f2f5ff; font: 15px "Kanit", sans-serif; }
    #authModal .msg { margin-top: 10px; font-size: 13px; color: #8be28b; min-height: 1em; }
    #authModal .msg.err { color: #ff8a85; }
    #authModal .note { margin-top: 14px; font-size: 12px; color: #93a3c9; }
    #authModal .note a { color: #93a3c9; }
    @media (max-width: 640px) { #authBtn { padding: 3px; } #authBtn .t { display: none; } }
  </style>`);

  const btn = h("button", { id: "authBtn", type: "button", "aria-haspopup": "dialog" });
  btn.addEventListener("click", openModal);

  function mountButton() {
    const slot = document.querySelector(".topbar .right");
    if (slot) slot.insertBefore(btn, slot.querySelector(".logo") || null);
    else (document.querySelector(".topbar") || document.body).appendChild(btn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountButton);
  } else {
    mountButton();
  }

  function renderButton() {
    btn.replaceChildren();
    if (user && profile) {
      const src = safeUrl(profile.avatar_url);
      btn.append(
        src ? h("img", { class: "av", src, alt: "", referrerpolicy: "no-referrer" }) : h("span", { class: "av" }, "👤"),
        h("span", { class: "t" }, (profile.display_name || "สมาชิก").slice(0, 14))
      );
    } else {
      btn.append(h("span", { class: "av" }, "👤"), h("span", { class: "t" }, "เข้าสู่ระบบ"));
    }
  }
  renderButton();

  let modal = null;
  function closeModal() { if (modal) { modal.remove(); modal = null; } btn.focus(); }
  function openModal() {
    if (modal) return;
    modal = h("div", { id: "authModal", role: "dialog", "aria-modal": "true" });
    modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
    renderModal();
    document.body.append(modal);
  }
  window.openAuthModal = openModal;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && modal) closeModal(); });

  function renderModal() {
    if (!modal) return;
    const box = h("div", { class: "box" });
    modal.replaceChildren(box);
    if (!configured) {
      box.append(
        h("h2", {}, "ระบบสมาชิกยังไม่เปิดใช้งาน"),
        h("p", {}, "Member login is not configured yet."),
        h("p", { class: "note" }, "ผู้ดูแล: ใส่ SUPABASE_URL และ SUPABASE_ANON_KEY ในไฟล์ auth.js"),
        h("button", { class: "btn alt", type: "button", onclick: closeModal }, "ปิด / Close")
      );
    } else if (!user) {
      renderLoggedOut(box);
    } else if (!profile) {
      box.append(h("h2", {}, "กำลังโหลด..."), h("p", { class: "msg err" }, loadError));
    } else {
      renderProfile(box);
    }
  }

  function renderLoggedOut(box) {
    const msg = h("p", { class: "msg err" });
    box.append(
      h("h2", {}, "เข้าสู่ระบบ / Log in"),
      h("p", { class: "sub2" }, "เข้าสู่ระบบฟรีเพื่อปลดล็อกข้อมูล Telemetry และบันทึกทีม/นักขับโปรดของคุณ · Log in free to unlock Telemetry and save your favourites.")
    );
    PROVIDERS.forEach(([id, name]) => box.append(h("button", {
      class: "btn", type: "button",
      onclick: async e => {
        e.target.disabled = true; msg.textContent = "";
        try {
          await ready();
          const { error } = await sb.auth.signInWithOAuth({ provider: id, options: { redirectTo: location.origin + location.pathname + location.search } });
          if (error) throw error;
        } catch (err) { msg.textContent = "เข้าสู่ระบบไม่สำเร็จ: " + (err.message || err); e.target.disabled = false; }
      }
    }, "เข้าสู่ระบบด้วย " + name)));
    box.append(
      msg,
      h("p", { class: "note" },
        "เราเก็บเฉพาะชื่อที่แสดง รูปโปรไฟล์ และอีเมลเพื่อยืนยันตัวตน (อีเมลเก็บโดยระบบ Supabase) ",
        PRIVACY_URL ? h("a", { href: PRIVACY_URL, target: "_blank", rel: "noopener" }, "นโยบายความเป็นส่วนตัว") : ""
      ),
      h("button", { class: "btn alt", type: "button", onclick: closeModal }, "ปิด / Close")
    );
  }

  function renderProfile(box) {
    const msg = h("p", { class: "msg" }, flash); flash = "";
    const src = safeUrl(profile.avatar_url);
    box.append(h("div", { class: "row" },
      src ? h("img", { class: "av", src, alt: "", referrerpolicy: "no-referrer" }) : h("span", { class: "av" }),
      h("div", {},
        h("h2", {}, profile.display_name || "สมาชิก"),
        h("span", { class: "tier " + profile.tier }, TIER_LABEL[profile.tier] || profile.tier)
      )
    ));

    if (profile.deleted_at) {
      const when = new Date(+new Date(profile.deleted_at) + 30 * 864e5).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
      box.append(
        h("p", {}, "บัญชีนี้อยู่ระหว่างรอลบ จะถูกลบถาวรหลังวันที่ " + when + " · This account is scheduled for deletion."),
        h("button", { class: "btn", type: "button", onclick: async () => {
          const { error } = await sb.rpc("cancel_account_deletion");
          if (error) { msg.className = "msg err"; msg.textContent = "ไม่สำเร็จ: " + error.message; return; }
          await loadProfile(); renderModal();
        } }, "ยกเลิกการลบ / Cancel deletion"),
        msg,
        h("button", { class: "btn alt", type: "button", onclick: signOut }, "ออกจากระบบ / Log out")
      );
      return;
    }

    const mkSel = (list, cur, ph) => {
      const s = h("select", {}, h("option", { value: "" }, ph));
      list.forEach(([v, n]) => { const o = h("option", { value: v }, n); if (v === cur) o.selected = true; s.append(o); });
      return s;
    };
    const selT = mkSel(TEAM_LIST, profile.favorite_team, "— ยังไม่เลือก —");
    const selD = mkSel(DRIVER_LIST, profile.favorite_driver, "— ยังไม่เลือก —");
    box.append(
      h("label", {}, "ทีมโปรด / Favourite team", selT),
      h("label", {}, "นักขับโปรด / Favourite driver", selD),
      h("button", { class: "btn", type: "button", onclick: async e => {
        e.target.disabled = true; msg.className = "msg"; msg.textContent = "";
        const { error } = await sb.from("profiles").update({ favorite_team: selT.value || null, favorite_driver: selD.value || null }).eq("id", user.id);
        e.target.disabled = false;
        if (error) { msg.className = "msg err"; msg.textContent = "บันทึกไม่สำเร็จ: " + error.message; return; }
        flash = "บันทึกแล้ว ✓"; await loadProfile();
      } }, "บันทึก / Save"),
      msg,
      h("button", { class: "btn alt", type: "button", onclick: signOut }, "ออกจากระบบ / Log out"),
      h("button", { class: "btn danger", type: "button", onclick: async () => {
        if (!confirm("ขอลบบัญชี? ระบบจะพักไว้ 30 วันก่อนลบถาวร และยกเลิกได้โดยเข้าสู่ระบบอีกครั้ง\n\nDelete your account? It is kept for 30 days before permanent deletion.")) return;
        const { error } = await sb.rpc("request_account_deletion");
        if (error) { msg.className = "msg err"; msg.textContent = "ไม่สำเร็จ: " + error.message; return; }
        await loadProfile(); renderModal();
      } }, "ขอลบบัญชี / Delete account")
    );
  }

  let libPromise = null;
  function ready() {
    if (sb) return Promise.resolve(sb);
    libPromise = libPromise || new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = LIB; s.crossOrigin = "anonymous";
      s.onload = () => {
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
        res(sb);
      };
      s.onerror = () => rej(new Error("โหลดไลบรารีไม่ได้ (ตรวจอินเทอร์เน็ต)"));
      document.head.append(s);
    });
    return libPromise;
  }

  async function loadProfile() {
    if (!user) {
      profile = null;
      window.kkpUser = null;
      window.dispatchEvent(new CustomEvent("kkp-auth-change", { detail: null }));
      renderButton();
      return;
    }
    for (let i = 0; i < 3; i++) {
      const { data, error } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (error) { loadError = "โหลดโปรไฟล์ไม่ได้: " + error.message; break; }
      if (data) { profile = data; loadError = ""; break; }
      await new Promise(r => setTimeout(r, 700));
    }
    window.kkpUser = { user, profile };
    window.dispatchEvent(new CustomEvent("kkp-auth-change", { detail: window.kkpUser }));
    renderButton(); renderModal();
  }

  async function signOut() {
    await sb.auth.signOut();
    user = null; profile = null;
    window.kkpUser = null;
    window.dispatchEvent(new CustomEvent("kkp-auth-change", { detail: null }));
    renderButton(); closeModal();
  }

  if (configured) {
    ready().then(() => {
      sb.auth.onAuthStateChange((evt, session) => {
        setTimeout(async () => {
          user = session ? session.user : null;
          if (evt === "SIGNED_IN" && /[?&](code|error)=/.test(location.search)) {
            const u = new URL(location.href); ["code", "error", "error_code", "error_description"].forEach(k => u.searchParams.delete(k));
            history.replaceState(null, "", u.pathname + u.search + u.hash);
          }
          await loadProfile();
        }, 0);
      });
    }).catch(e => { loadError = e.message; });
  }
})();
