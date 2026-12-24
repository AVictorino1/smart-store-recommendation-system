import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

function ChatWindow({ messages }) {
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
    }, [messages]);

    return (
        <div className="messagesContainer">
            <MessageBubble messages={messages} />
            <div ref={messagesEndRef} />
        </div>
    );
}

export default ChatWindow;