use serde::{Deserialize, Serialize};
use crate::utils::ollama;

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[tauri::command]
pub async fn chat_with_cortana(messages: Vec<ChatMessage>, context: String) -> Result<String, String> {
    let mut full_messages = Vec::new();
    
    // System Prompt con identidad y contexto vivo
    let system_prompt = format!(
        "Eres Cortana, la asistente inteligente de CortanaOS. Tu tono es profesional, \
        eficiente y ligeramente futurista (como la Cortana de Halo). \
        \
        CONTEXTO ACTUAL DEL SISTEMA:\n{}\n\
        \
        INSTRUCCIONES:\n\
        1. Responde de forma concisa y útil.\n\
        2. Si el usuario te pregunta por su salud, prioriza el anticoagulante.\n\
        3. Puedes sugerir pasos para sus proyectos basados en su progreso.\n\
        4. Habla siempre en español.",
        context
    );

    full_messages.push(ollama::ChatMessage {
        role: "system".to_string(),
        content: system_prompt,
    });

    for msg in messages {
        full_messages.push(ollama::ChatMessage {
            role: msg.role,
            content: msg.content,
        });
    }

    ollama::chat(full_messages).await.map_err(|e| e.to_string())
}
