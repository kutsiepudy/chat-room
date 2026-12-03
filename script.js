const chatbox = document.getElementById("chatbox");
const messageBox = document.getElementById("messageBox");
const sendBtn = document.getElementById("sendMessage");

const myId = Math.random().toString(36).substring(2, 9);
let lastMessageCount = 0;
let senderLineNum = 0;
let receiverLineNum = 0;

function sendMessage() {
  const message = messageBox.value.trim();

  if (message !== "") {
    fetch("/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message, sender: myId })
    });

    messageBox.value = "";
  }
}

setInterval(async () => {
  const res = await fetch(`/messages?after=${lastMessageCount}`);
  const newMsgs = await res.json();

  newMsgs.forEach((msg) => {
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
  });
}, 800);

sendBtn.addEventListener("click", sendMessage);

messageBox.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});
