
import { db } from "../config/firebase.js";

import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  getDoc,
  doc
} from "firebase/firestore";

function formatMessageTime(timestamp) {
  if (!timestamp) return "";

  const date = timestamp.toDate
    ? timestamp.toDate()
    : new Date(timestamp);

  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function scrollToBottom() {
  const container = document.getElementById("messages-container");

  if (!container) return;

  container.scrollTop = container.scrollHeight;
}

export function renderMessage(message, isMyMessage) {
  const container = document.getElementById("messages-container");

  if (!container) return;

  const bubble = document.createElement("div");

  bubble.classList.add(
    isMyMessage ? "my-message" : "other-message"
  );

  const textElement = document.createElement("div");
  textElement.classList.add("message-text");
  textElement.textContent = message.text || "";

  const timeElement = document.createElement("span");
  timeElement.classList.add("message-time");
  timeElement.textContent = formatMessageTime(message.timestamp);

  bubble.append(textElement, timeElement);
  container.appendChild(bubble);

  scrollToBottom();
}

export function listenForMessages(chatId, callback) {
  const messagesRef = collection(db, "messages");

  const messagesQuery = query(
    messagesRef,
    where("chatId", "==", chatId),
    orderBy("timestamp", "asc")
  );

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map((messageDoc) => ({
        id: messageDoc.id,
        ...messageDoc.data()
      }));

      callback(messages);
    },
    (error) => {
      console.error("Ошибка загрузки сообщений:", error);
    }
  );
}

export async function renderChatList(chats, currentUserId) {
  const container = document.getElementById("chat-list");

  if (!container) return;

  container.replaceChildren();

  for (const chat of chats) {
    const otherUserId = chat.participants?.find(
      id => id !== currentUserId
    );

    if (!otherUserId) continue;

    const userSnapshot = await getDoc(
      doc(db, "users", otherUserId)
    );

    const userData = userSnapshot.exists()
      ? userSnapshot.data()
      : {};

    const chatElement = document.createElement("div");
    chatElement.classList.add("chat-item");
    chatElement.dataset.chatId = chat.id;

    const nameElement = document.createElement("div");
    nameElement.classList.add("chat-name");

    nameElement.textContent =
      userData.displayName ||
      userData.name ||
      userData.email ||
      "Пользователь";

    chatElement.appendChild(nameElement);
    container.appendChild(chatElement);
  }
}
