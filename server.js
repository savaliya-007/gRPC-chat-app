const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const packageDef = protoLoader.loadSync('proto/chat.proto');
const grpcObj = grpc.loadPackageDefinition(packageDef);
const chatPackage = grpcObj.chat;

const clients = new Map(); // username -> stream

function ChatStream(call) {
  let currentUser = null;

  call.on('data', (msg) => {
    const { sender, receiver, message } = msg;

    // Register sender if first time
    if (!currentUser) {
      currentUser = sender;
      clients.set(sender, call);
      console.log(`${sender} connected`);
    }

    const payload = {
      sender,
      receiver,
      message,
      timestamp: Date.now()
    };

    // Send to receiver if online
    const receiverStream = clients.get(receiver);
    if (receiverStream) {
      receiverStream.write(payload);
    }

    // Echo back to sender (confirmation)
    const senderStream = clients.get(sender);
    if (senderStream) {
      senderStream.write(payload);
    }
  });

  call.on('end', () => {
    if (currentUser) {
      clients.delete(currentUser);
      console.log(`${currentUser} disconnected`);
    }
    call.end();
  });

  call.on('error', () => {
    if (currentUser) clients.delete(currentUser);
  });
}

function main() {
  const server = new grpc.Server();

  server.addService(chatPackage.ChatService.service, {
    ChatStream
  });

  server.bindAsync(
    '0.0.0.0:50051',
    grpc.ServerCredentials.createInsecure(),
    () => {
      console.log('Chat gRPC running on 50051');
    }
  );
}

main();
