const express = require('express');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const packageDef = protoLoader.loadSync('proto/chat.proto');
const grpcObj = grpc.loadPackageDefinition(packageDef);
const chatPackage = grpcObj.chat;

const client = new chatPackage.ChatService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

let stream = null;

app.post('/send', (req, res) => {
  const { sender, receiver, message } = req.body;

  if (!stream) {
    stream = client.ChatStream();

    stream.on('data', (msg) => {
      latestMessage = msg;
    });
  }

  stream.write({ sender, receiver, message });
  res.json({ ok: true });
});

let latestMessage = null;

app.get('/receive', (req, res) => {
  res.json(latestMessage);
  latestMessage = null;
});

app.listen(8080, () =>
  console.log('HTTP UI running on http://localhost:8080')
);
