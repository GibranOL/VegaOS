use serde::{Deserialize, Serialize};
use serde_json::Value;

const GEMINI_API_URL: &str =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct FunctionCall {
    pub name: String,
    pub args: Value,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CortanaResponse {
    pub text: String,
    pub actions: Vec<FunctionCall>,
}

fn tool_declarations() -> Value {
    serde_json::json!([{
        "function_declarations": [
            {
                "name": "add_event",
                "description": "Agrega un nuevo evento al calendario del usuario",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "date":     { "type": "string", "description": "Fecha YYYY-MM-DD" },
                        "time":     { "type": "string", "description": "Hora HH:MM (24h)" },
                        "title":    { "type": "string", "description": "Nombre del evento" },
                        "type":     { "type": "string", "enum": ["medication","meal","gym","meditation","project","sleep"], "description": "Tipo de evento" },
                        "duration": { "type": "integer", "description": "Duración en minutos" }
                    },
                    "required": ["date", "time", "title"]
                }
            },
            {
                "name": "modify_event",
                "description": "Modifica un evento existente: cambia hora o estado (skipped para cancelar)",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "date":       { "type": "string", "description": "Fecha YYYY-MM-DD del evento" },
                        "title":      { "type": "string", "description": "Título exacto del evento existente" },
                        "new_time":   { "type": "string", "description": "Nueva hora HH:MM (omitir si no cambia)" },
                        "new_status": { "type": "string", "enum": ["pending","completed","skipped"], "description": "Nuevo estado (skipped = cancelar)" }
                    },
                    "required": ["date", "title"]
                }
            },
            {
                "name": "add_reminder",
                "description": "Agrega un recordatorio",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "title":       { "type": "string", "description": "Título del recordatorio" },
                        "time":        { "type": "string", "description": "Hora HH:MM" },
                        "description": { "type": "string", "description": "Descripción opcional" }
                    },
                    "required": ["title", "time"]
                }
            }
        ]
    }])
}

pub async fn chat(
    messages: Vec<super::ollama::ChatMessage>,
    system_prompt: &str,
    api_key: &str,
) -> anyhow::Result<CortanaResponse> {
    let mut contents: Vec<Value> = Vec::new();

    for msg in &messages {
        let role = match msg.role.as_str() {
            "assistant" => "model",
            _ => "user",
        };
        contents.push(serde_json::json!({
            "role": role,
            "parts": [{ "text": msg.content }]
        }));
    }

    let body = serde_json::json!({
        "system_instruction": {
            "parts": [{ "text": system_prompt }]
        },
        "contents": contents,
        "tools": tool_declarations(),
        "tool_config": {
            "function_calling_config": { "mode": "AUTO" }
        }
    });

    let url = format!("{}?key={}", GEMINI_API_URL, api_key);

    let client = reqwest::Client::new();
    let response = client
        .post(&url)
        .json(&body)
        .send()
        .await?;

    let status = response.status();
    let resp_body: Value = response.json().await?;

    if !status.is_success() {
        let error_msg = resp_body["error"]["message"]
            .as_str()
            .unwrap_or("Error desconocido de Gemini API");
        anyhow::bail!("Gemini API error ({}): {}", status, error_msg);
    }

    let parts = &resp_body["candidates"][0]["content"]["parts"];
    let mut text_parts: Vec<String> = Vec::new();
    let mut actions: Vec<FunctionCall> = Vec::new();

    if let Some(parts_array) = parts.as_array() {
        for part in parts_array {
            if let Some(text) = part["text"].as_str() {
                text_parts.push(text.to_string());
            }
            if let Some(fc) = part.get("functionCall") {
                if let (Some(name), Some(args)) = (fc["name"].as_str(), fc.get("args")) {
                    actions.push(FunctionCall {
                        name: name.to_string(),
                        args: args.clone(),
                    });
                }
            }
        }
    }

    Ok(CortanaResponse {
        text: text_parts.join("\n").trim().to_string(),
        actions,
    })
}
