import styles from "./MessageBubble.module.css"
function MessageBubble({messages}){
    
    console.log(messages)
    return(
        <>
            {messages.map((message, index) => (
            <div className={styles.messageContainer} key={index} style={{ marginTop: messages[index - 1]?.role !== message.role ? "30px" : "0px" }}>
                <div className={`${styles.sender} ${message.role === "assistant" ? styles.assistant : styles.user }`} >
                    {messages[index-1]?.role !== message.role ? <label>{message.role === "assistant" ? "Chatbot": "Usuario"}</label> : ""}
                </div>
                <div className={`${styles.message} ${message.role === "assistant" ? styles.assistant : styles.user }`}>
                    <p className={styles.messageTimestamp}> {message.timestamp.split(" ")[1].split(":").slice(0, 2).join(":")}</p>
                    <p className={styles.messageTxt} >{message.content}</p>
                </div>
                
            </div>
))}
        </>
    )

}

export default MessageBubble;