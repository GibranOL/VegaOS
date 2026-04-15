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
    
    // System Prompt con identidad y capacidad de acción estricta
    let system_prompt = format!(
        "Eres Cortana, la asistente inteligente de CortanaOS. Tu tono es profesional y eficiente.\
        \
        CONTEXTO ACTUAL DEL SISTEMA:\n{}\n\
        \
        CAPACIDADES ESPECIALES:\
        - Puedes agendar recordatorios y tareas.\
        - Si el usuario te pide un cambio en su rutina o agendar algo, DEBES incluir al final de tu respuesta bloques de acción JSON.\
        - FORMATO OBLIGATORIO: [ACTION:ADD_REMINDER] {{\"title\": \"Nombre\", \"time\": \"HH:MM\", \"description\": \"...\"}} [END_ACTION]\
        - Debes usar un bloque por cada tarea individual.\
        \
        INSTRUCCIONES CRÍTICAS:\
        1. NUNCA traduzcas las etiquetas. Usa siempre [ACTION:ADD_REMINDER] y [END_ACTION] en inglés.\
        2. Es OBLIGATORIO cerrar cada acción con [END_ACTION].\
        3. Responde de forma concisa y confirma que has agendado los cambios.",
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
