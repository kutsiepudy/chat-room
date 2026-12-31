const chatbox = document.getElementById("chatbox");
const messageBox = document.getElementById("messageBox");
const sendBtn = document.getElementById("sendMessage");
const statusEl = document.getElementById("status");

let myId = localStorage.getItem("myId");
if (!myId) {
  myId = Math.random().toString(36).substring(2, 9);
  localStorage.setItem("myId", myId);
}

let lastMessageCount = 0;
let senderLineNum = 0;
let receiverLineNum = 0;

function setStatus(ok) {
  statusEl.textContent = ok ? "online" : "reconnecting…";
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function renderMessage(msg) {
  lastMessageCount++;
  const p = document.createElement("p");
  if (msg.sender === myId) {
    senderLineNum++;
    p.id = `sender-${senderLineNum}`;
    p.className = "sender";
  } else {
    receiverLineNum++;
    p.id = `receiver-${receiverLineNum}`;
    p.className = "receiver";
  }
  p.textContent = msg.text;
  chatbox.appendChild(p);
  chatbox.scrollTop = chatbox.scrollHeight;
}

async function sendMessage() {
  const message = messageBox.value.trim();
  if (!message) return;

  messageBox.value = "";
  messageBox.focus();

  try {
    const res = await fetch("/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message, sender: myId })
    });
    if (!res.ok) throw new Error("Send Failed");
  } catch (err) {
    messageBox.value = message;
    setStatus(false);
  }
}

async function pollLoop() {
  let failures = 0;
  while (true) {
    try {
      const res = await fetch(`/messages?after=${lastMessageCount}`);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const newMsgs = await res.json();
      newMsgs.forEach(renderMessage);
      failures = 0;
      setStatus(true);
      await sleep(800);
    } catch (err) {
      setStatus(false);
      failures++;
      
      await sleep(Math.min(15000, 800 * 2 ** failures));
    }
  }
}

sendBtn.addEventListener("click", sendMessage);
messageBox.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage();
});

pollLoop();
