### gRPC Real-Time Chat System

This project demonstrates a simple real-time chat architecture using Node.js, gRPC (Bidirectional Streaming), and an Express.js gateway. It allows multiple clients to connect, register themselves, and exchange messages through a central gRPC server.

----------------

### 🏗️ Architecture Overview

The system consists of two primary components:gRPC Chat Server (server.js):Acts as the central hub.Maintains a Map of active connections (clients).Handles bidirectional streams, routing messages to the correct receiver, and echoing confirmations back to the sender.Express Gateway (client.js):Acts as a bridge between standard HTTP web clients and the gRPC backend.Exposes /send and /receive endpoints to simulate real-time interaction for the UI.

-------------

### 🚀 Getting Started

1. PrerequisitesEnsure you have Node.js installed and a proto/chat.proto file defined. Based on the code, your proto file should look similar to this:

```bash
            syntax = "proto3";
            package chat;

            service ChatService {
                rpc ChatStream (stream ChatMessage) returns (stream ChatMessage);
            }

            message ChatMessage {
                string sender = 1;
                string receiver = 2;
                string message = 3;
                int64 timestamp = 4;
            }
```

-----------------------

2. Installation

Bash

```bsh
        npm install @grpc/grpc-js @grpc/proto-loader express
```
-------------------------

3. Running the System with Postman

### Open terminal:
    
    Terminal :    

            ```bash
                 node server.js
            ```
        
    Postman :

    Open two tabs of gRPC request ( A & B) : 

        ->    PORT : localhost:50051
        ->    Import .proto file from this project
        ->    Select the service and Invoke 

        message  (JSON) for TAB A : 

    ```bash
        {
            "sender": "Alice",
            "receiver": "Bob",
            "message": "Hello, Bob!"
        }
    ```

        message  (JSON) for TAB B : 

    ```bash
        {
            "sender": "Bob",
            "receiver": "Alice",
            "message": "Hello, Alice!"
        }
    ```
-------------

### 📝 Logic Flow

1. Connection: When a user sends their first message via the Express client, a gRPC stream is opened.

2. Registration: The Server sees the sender name and maps their unique stream to that name in a Map().

3. Routing: When Alice sends a message to Bob, the server looks up "Bob" in the map. If he is online, the server calls receiverStream.write(payload).

4. Cleanup: When a stream ends or errors out, the server automatically removes that user from the active clients map to prevent memory leaks.

------------

### Note: The current Express implementation uses a single global stream and latestMessage variable. This works for a single-user demo but would need to be session-based or socket-based for multiple concurrent web users.