(function () {
  if (document.getElementById("zanjani-chat-btn")) return;

  const API_URL = "https://zanjani-1.onrender.com/chat/stream";

  // 1. Inject CSS
  const style = document.createElement("style");
  style.textContent = `
    #zanjani-chat-btn {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1b4332, #2e7d32);
      color: #fff;
      border: none;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
      cursor: pointer;
      z-index: 2147483646;
      font-size: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease;
    }
    #zanjani-chat-btn:hover { transform: scale(1.08); }

    #zanjani-chat-box {
      display: none;
      position: fixed;
      bottom: 90px;
      right: 20px;
      width: 360px;
      max-width: calc(100vw - 30px);
      height: 520px;
      max-height: calc(100vh - 120px);
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.24);
      z-index: 2147483647;
      flex-direction: column;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #zanjani-chat-header {
      background: linear-gradient(135deg, #1b4332, #2e7d32);
      color: #fff;
      padding: 14px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    #zanjani-chat-header .title { font-weight: 600; font-size: 15px; }
    #zanjani-chat-header .sub { font-size: 11px; opacity: 0.9; }
    #zanjani-chat-close {
      background: transparent;
      border: none;
      color: #fff;
      font-size: 24px;
      cursor: pointer;
      line-height: 1;
      padding: 0 4px;
    }
    #zanjani-chat-messages {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      background: #f5f7f6;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .z-msg {
      max-width: 85%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 13.5px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
    .z-bot {
      align-self: flex-start;
      background: #fff;
      color: #222;
      border: 1px solid #e2e8e4;
      border-bottom-left-radius: 4px;
    }
    .z-user {
      align-self: flex-end;
      background: #1b4332;
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .z-msg a {
      color: #1b4332;
      font-weight: 600;
      text-decoration: underline;
    }
    .z-status {
      align-self: flex-start;
      font-size: 12px;
      color: #555;
      font-style: italic;
    }
    #zanjani-chat-form {
      display: flex;
      padding: 10px;
      border-top: 1px solid #e5e5e5;
      background: #fff;
      gap: 8px;
    }
    #zanjani-chat-input {
      flex: 1;
      border: 1px solid #ccc;
      border-radius: 20px;
      padding: 9px 14px;
      font-size: 13.5px;
      outline: none;
    }
    #zanjani-chat-input:focus { border-color: #1b4332; }
    #zanjani-chat-send {
      background: #1b4332;
      color: #fff;
      border: none;
      border-radius: 20px;
      padding: 0 16px;
      font-weight: 600;
      cursor: pointer;
    }
    #zanjani-chat-send:disabled { opacity: 0.6; cursor: not-allowed; }

    @media only screen and (max-width: 768px) {
      #zanjani-chat-btn {
        bottom: 70px;
        right: 16px;
        width: 54px;
        height: 54px;
        font-size: 23px;
      }
      #zanjani-chat-box {
        bottom: 132px;
        right: 12px;
        width: calc(100vw - 24px);
        height: 65vh;
      }
    }
  `;
  document.head.appendChild(style);

  // 2. Inject HTML
  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <button id="zanjani-chat-btn" aria-label="Open Zanjani AI Chat">💬</button>
    <div id="zanjani-chat-box">
      <div id="zanjani-chat-header">
        <div>
          <div class="title">Zanjani.pk AI Assistant 💎</div>
          <div class="sub">Live Support & Gemstone Guide</div>
        </div>
        <button id="zanjani-chat-close" aria-label="Close Chat">×</button>
      </div>
      <div id="zanjani-chat-messages">
        <div class="z-msg z-bot">Assalam-o-Alaikum! 👋 Main Zanjani.pk AI Assistant hoon. 💎
Aap kisi bhi Gemstone (Yaqoot, Neelam, Aqeeq), Tasbeeh, Loh ya Syed Mussawar Ali Zanjani se consultation ke baare mein pooch sakte hain.</div>
      </div>
      <form id="zanjani-chat-form">
        <input type="text" id="zanjani-chat-input" placeholder="Apna sawal likhein..." autocomplete="off" required />
        <button type="submit" id="zanjani-chat-send">Send</button>
      </form>
    </div>
  `;
  document.body.appendChild(wrapper);

  // 3. Chat Logic
  let sessionId = localStorage.getItem("zanjani_chat_session");
  if (!sessionId) {
    sessionId = "zanjani_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    localStorage.setItem("zanjani_chat_session", sessionId);
  }

  const btn = document.getElementById("zanjani-chat-btn");
  const box = document.getElementById("zanjani-chat-box");
  const closeBtn = document.getElementById("zanjani-chat-close");
  const form = document.getElementById("zanjani-chat-form");
  const input = document.getElementById("zanjani-chat-input");
  const sendBtn = document.getElementById("zanjani-chat-send");
  const messages = document.getElementById("zanjani-chat-messages");

  btn.addEventListener("click", () => {
    box.style.display = box.style.display === "flex" ? "none" : "flex";
    if (box.style.display === "flex") input.focus();
  });
  closeBtn.addEventListener("click", () => { box.style.display = "none"; });

  function escapeHtml(str) {
    return str.replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">");
  }

  function formatBotText(text) {
    let html = escapeHtml(text);
    html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    return html;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    const userDiv = document.createElement("div");
    userDiv.className = "z-msg z-user";
    userDiv.textContent = text;
    messages.appendChild(userDiv);

    input.value = "";
    sendBtn.disabled = true;
    messages.scrollTop = messages.scrollHeight;

    const statusDiv = document.createElement("div");
    statusDiv.className = "z-status";
    statusDiv.textContent = "Typing...";
    messages.appendChild(statusDiv);
    messages.scrollTop = messages.scrollHeight;

    const botDiv = document.createElement("div");
    botDiv.className = "z-msg z-bot";
    let fullText = "";

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId, chatInput: text })
      });

      if (!response.ok || !response.body) {
        throw new Error("Server response error");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = JSON.parse(line.slice(6));

          if (payload.type === "status") {
            statusDiv.textContent = payload.content;
          } else if (payload.type === "token") {
            if (statusDiv.parentNode) statusDiv.remove();
            if (!botDiv.parentNode) messages.appendChild(botDiv);
            fullText += payload.content;
            botDiv.innerHTML = formatBotText(fullText);
            messages.scrollTop = messages.scrollHeight;
          } else if (payload.type === "done") {
            if (statusDiv.parentNode) statusDiv.remove();
          }
        }
      }
    } catch (err) {
      if (statusDiv.parentNode) statusDiv.remove();
      botDiv.textContent = "Maazrat, abhi connection mein masla aa raha hai. Barah-e-karam dobara koshish karein.";
      messages.appendChild(botDiv);
    } finally {
      sendBtn.disabled = false;
      messages.scrollTop = messages.scrollHeight;
    }
  });
})();