use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatResponse {
    pub message: ChatMessage,
    pub done: bool,
}

pub async fn chat(messages: Vec<ChatMessage>) -> anyhow::Result<String> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()?;
    let response = client
        .post("http://localhost:11434/api/chat")
        .json(&serde_json::json!({
            "model": "llama3.2:3b",
            "messages": messages,
            "stream": false
        }))
        .send()
        .await?;

    let chat_response: ChatResponse = response.json().await?;
    Ok(chat_response.message.content)
}
