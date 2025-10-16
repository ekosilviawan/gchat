import { createClientWithAppCredentials } from "./authentication-utils.js";
import { protos } from "@google-apps/chat";
import express from "express";

const { MessageReplyOption } = protos.google.chat.v1.CreateMessageRequest;

const app = express();
const host = "172.17.0.1";
const port = 3001;

// Create a client
const chatClient = await createClientWithAppCredentials();

app.use(express.json());

app.post("/reply", async (req, res) => {
  if (!req.body.thread) {
    return res.json({
      errors: [
        {
          message: "thread required",
        },
      ],
    });
  }

  if (!req.body.message) {
    return res.json({
      errors: [
        {
          message: "message required",
        },
      ],
    });
  }

  const threadSplitted = req.body.thread.split("/");

  if (threadSplitted.length !== 4) {
    return res.json({
      errors: [
        {
          message: "invalid thread",
        },
      ],
    });
  }

  const parent = [threadSplitted[0], threadSplitted[1]].join("/");

  const request = {
    parent,
    messageReplyOption: MessageReplyOption.REPLY_MESSAGE_OR_FAIL,
    message: {
      text: req.body.message,
      thread: {
        name: req.body.thread,
      },
    },
  };

  const response = await chatClient.createMessage(request);

  res.json({
    upstream: response,
  });
});

app.listen(port, host, (err) => {
  console.log(`Example app listening on ${host} port ${port}`, err);
});
