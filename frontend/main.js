const username = document.getElementById('username');
const loginBtn = document.getElementById('loginBtn');
const INP_message = document.getElementById('input-message');
const sendBtn = document.getElementById('send');
const messages = document.getElementById('messages');
const usersDiv = document.getElementById('users');
const chatWith = document.getElementById('chatWith');

const socket = io('http://localhost:3000', {
  autoConnect: false,
});

let selectedUser = '';

loginBtn.addEventListener('click', () => {
  socket.auth = {
    username: username.value,
  };

  socket.connect();
});

socket.on('connect', () => {
  console.log('connected from frontend');
});


// users list
socket.on('users', (users) => {
  usersDiv.innerHTML = '';

  users.forEach((user) => {
    if (user === username.value) return;

    const div = document.createElement('div');

    div.classList.add('user');

    div.innerText = user;

    div.addEventListener('click', () => {
      selectedUser = user;

      chatWith.innerText = user;

      document.querySelectorAll('.user').forEach((u) => {
        u.classList.remove('active-user');
      });

      div.classList.add('active-user');
    });

    usersDiv.appendChild(div);
  });
});


// send message
sendBtn.addEventListener('click', () => {
  if (!selectedUser) {
    alert('Select user first');
    return;
  }

  socket.emit('message', {
    to: selectedUser,
    message: INP_message.value,
  });

  INP_message.value = '';
});


// receive message
socket.on('message', ({ user, message }) => {
  const me = username.value === user ? 'me' : '';

  messages.innerHTML += `
    <div class="message-box ${me}">
      <div class="message-user">${user}</div>
      <div class="message">${message}</div>
    </div>
  `;
});