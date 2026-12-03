
const chatbox = document.getElementById("chatbox");
const messageBox = document.getElementById("messageBox");
const sendBtn = document.getElementById("sendMessage");

let senderLineNum = 0;
let receiverLineNum = 0;

function sendMessage() {
  const message = messageBox.value.trim();

  if (message !== "") {
    senderLineNum++;

    const newSenderLine = document.createElement("p");

    newSenderLine.id = `sender-${senderLineNum}`;
    newSenderLine.className = "sender";
    newSenderLine.textContent = message;

    chatbox.appendChild(newSenderLine);
    chatbox.scrollTop = chatbox.scrollHeight;

    messageBox.value = "";
  }
}

sendBtn.addEventListener("click", sendMessage);

messageBox.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});
