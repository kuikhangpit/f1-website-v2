/* ===== ประกาศตอนเปิดเว็บ + ปุ่มแจ้งปัญหาท้ายเว็บ (ใส่ครั้งเดียว ใช้ได้ทุกหน้า) ===== */
(function () {
  // ▼▼ แก้ตรงนี้ ▼▼
  const FEEDBACK_URL = "https://forms.gle/ihvQNYUxkLa2GGcu7";            // ลิงก์ที่ปุ่มจะพาไป เช่น Discord / Facebook / ฟอร์ม
  const SHOW_EVERY_TIME = false;       // false = แสดงครั้งเดียวต่อการเปิดเว็บ (ปิดแท็บแล้วเปิดใหม่จะขึ้นอีก)
  // ▲▲ แก้ตรงนี้ ▲▲

  const css = `
    #devNotice { position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center; padding: 20px;
      background: rgba(10, 10, 20, .96); font-family: "Kanit", sans-serif; }
    #devNotice .box { max-width: 560px; width: 100%; background: #1e1e34; color: #f2f5ff; border-radius: 16px;
      border-top: 4px solid #e10600; padding: 32px 28px; box-shadow: 0 20px 60px rgba(0, 0, 0, .6); }
    #devNotice h2 { font-size: 22px; margin: 0 0 12px; border: 0; padding: 0; }
    #devNotice p { font-size: 16px; line-height: 1.7; margin: 0 0 12px; }
    #devNotice .en { color: #b9c4e4; font-size: 15px; padding-top: 12px; border-top: 1px solid #38385c; }
    #devNotice button { margin-top: 12px; background: #e10600; color: #fff; border: 0; border-radius: 999px;
      padding: 12px 32px; font: 600 16px "Kanit", sans-serif; cursor: pointer; }
    #devNotice button:hover { opacity: .85; }
    .feedback-btn { display: inline-block; margin: 16px 0 0; background: #e10600; color: #fff !important; text-decoration: none;
      border-radius: 999px; padding: 10px 24px; font: 600 15px "Kanit", sans-serif; }
    .feedback-btn:hover { opacity: .85; }
  `;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

  // ---- ปุ่มท้ายเว็บ (ทุกหน้า) ----
  const btn = document.createElement("a");
  btn.className = "feedback-btn";
  btn.href = FEEDBACK_URL;
  btn.target = "_blank";
  btn.rel = "noopener";
  btn.textContent = "แจ้งปัญหา / ติชม · Feedback";
  (document.querySelector("footer") || document.body).appendChild(btn);

  // ---- ประกาศตอนเปิดเว็บ ----
  const KEY = "kkp_dev_notice_seen";
  try { if (!SHOW_EVERY_TIME && sessionStorage.getItem(KEY)) return; } catch (e) {}

  const box = document.createElement("div");
  box.id = "devNotice";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.innerHTML = `
    <div class="box">
      <h2>⚠️ เว็บอยู่ในระหว่างพัฒนา</h2>
      <p>เว็บนี้ยังอยู่ในระหว่างการพัฒนา อาจมีข้อผิดพลาดเล็กน้อย
         หากพบปัญหา หรืออยากแนะนำ ติชม แจ้งได้ที่ปุ่ม <strong>“แจ้งปัญหา / ติชม”</strong>
         ท้ายสุดของเว็บ ซึ่งมีให้ทุกหน้า เเละการล็อคอินผ่าน Facebook ยังไม่เปิดใช้งานในขณะนี้</p>
      <p class="en"><strong>This website is under development</strong> and may contain minor errors.
         Suggestions, feedback and bug reports are welcome via the <strong>“Feedback”</strong> button
         at the bottom of every page.</p>
      <button type="button">รับทราบ / Got it</button>
    </div>`;
  document.body.appendChild(box);
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  const close = () => {
    box.remove();
    document.body.style.overflow = prevOverflow;
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
  };
  box.querySelector("button").addEventListener("click", close);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box.isConnected) close(); });
  box.querySelector("button").focus();
})();
