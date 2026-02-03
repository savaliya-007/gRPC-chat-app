const sender = "Alice";
const receiver = "Bob";

function addMessage(text, type) {
  const container = document.getElementById('messages');
  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + type;
  bubble.innerHTML = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

async function send() {
  const input = document.getElementById('msg');
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, 'me');

  await fetch('/send', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      sender,
      receiver,
      message: text
    })
  });

  input.value = '';
}

async function poll() {
  const res = await fetch('/receive');
  const data = await res.json();

  if (data && data.message) {
    addMessage(data.message, 'other');
  }

  setTimeout(poll, 1000);
}

poll();