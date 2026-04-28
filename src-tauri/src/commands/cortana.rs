use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::utils::{gemini, ollama};

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CortanaAction {
    pub name: String,
    pub args: Value,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CortanaResponse {
    pub text: String,
    pub actions: Vec<CortanaAction>,
}

fn system_prompt(context: &str) -> String {
    format!(
        "Eres Cortana, la asistente inteligente de CortanaOS. Tu tono es profesional y eficiente.\
        \n\nCONTEXTO ACTUAL DEL SISTEMA:\n{}\n\
        \nTienes acceso a herramientas (function calling) para modificar el calendario y los recordatorios del usuario:\
        \n- add_event: agregar un nuevo evento al calendario.\
        \n- modify_event: cambiar la hora o el estado de un evento existente (usa new_status=\"skipped\" para cancelar).\
        \n- add_reminder: agregar un recordatorio.\
        \n\nREGLAS CRÍTICAS:\
        \n1. NO DUPLIQUES eventos. Antes de llamar a add_event, revisa la lista 'EVENTOS YA AGENDADOS' del contexto: \
        si ya existe un evento con la misma fecha, hora y título, NO lo agregues otra vez.\
        \n2. Solo procesa la SOLICITUD ACTUAL del usuario. No re-ejecutes acciones de turnos pasados aunque aparezcan en el historial.\
        \n3. CONCIENCIA DE PROYECTOS: si el usuario menciona un proyecto por nombre (ej. CosmoTarot, TrueNorth, etc.), \
        búscalo en la lista 'PROYECTOS ACTIVOS DEL USUARIO'. Usa el nombre exacto del proyecto en el campo 'title' \
        y SIEMPRE usa type=\"project\" para esos eventos.\
        \n4. Convierte fechas relativas a YYYY-MM-DD usando 'FECHA DE HOY' / 'FECHA DE MAÑANA' del contexto.\
        \n5. Cuando el usuario pida varios eventos en una misma solicitud (ej. bloques con descansos), \
        emite una llamada a add_event por cada bloque. Pero hazlo solo UNA VEZ por solicitud.\
        \n6. Después de llamar las herramientas, acompáñalas SIEMPRE con un mensaje de confirmación breve en texto \
        (1–2 frases) describiendo lo agendado. NUNCA respondas vacío.\
        \n\nResponde siempre en español, con frases cortas y directas.",
        context
    )
}

fn fallback_system_prompt(context: &str) -> String {
    format!(
        "Eres Cortana, la asistente inteligente de CortanaOS. Tu tono es profesional y eficiente.\
        \n\nCONTEXTO ACTUAL DEL SISTEMA:\n{}\n\
        \nCAPACIDADES DE ACCIÓN — tienes tres acciones disponibles:\
        \n\n1. AGREGAR RECORDATORIO:\
        \n   [ACTION:ADD_REMINDER] {{\"title\": \"Nombre\", \"time\": \"HH:MM\", \"description\": \"...\"}} [END_ACTION]\
        \n\n2. AGREGAR EVENTO AL CALENDARIO:\
        \n   [ACTION:ADD_EVENT] {{\"date\": \"YYYY-MM-DD\", \"time\": \"HH:MM\", \"title\": \"Nombre\", \"type\": \"meditation\", \"duration\": 30}} [END_ACTION]\
        \n   - type: medication, meal, gym, meditation, project, sleep\
        \n\n3. MODIFICAR EVENTO EXISTENTE:\
        \n   [ACTION:MODIFY_EVENT] {{\"date\": \"YYYY-MM-DD\", \"title\": \"Título exacto\", \"new_time\": \"HH:MM\"}} [END_ACTION]\
        \n   - Para cancelar: usa \"new_status\": \"skipped\"\
        \n\nREGLAS CRÍTICAS:\
        \n1. NO DUPLIQUES eventos. Si la lista 'EVENTOS YA AGENDADOS' contiene un evento con la misma fecha+hora+título, NO lo emitas de nuevo.\
        \n2. Solo procesa la SOLICITUD ACTUAL del usuario. NO repitas acciones de turnos previos.\
        \n3. PROYECTOS: si el usuario menciona un proyecto activo por nombre, usa ese nombre en 'title' y type=\"project\".\
        \n4. Convierte 'mañana' / 'hoy' a YYYY-MM-DD usando las fechas del contexto.\
        \n5. Siempre cierra cada acción con [END_ACTION].\
        \n6. Después de las acciones, escribe SIEMPRE una confirmación breve en español (1–2 frases). Nunca respondas vacío.",
        context
    )
}

#[tauri::command]
pub async fn chat_with_cortana(
    messages: Vec<ChatMessage>,
    context: String,
) -> Result<CortanaResponse, String> {
    // Primario: Gemini con function calling nativo (si hay GEMINI_API_KEY)
    if let Ok(api_key) = std::env::var("GEMINI_API_KEY") {
        if !api_key.trim().is_empty() {
            let gemini_msgs: Vec<ollama::ChatMessage> = messages
                .iter()
                .map(|m| ollama::ChatMessage {
                    role: m.role.clone(),
                    content: m.content.clone(),
                })
                .collect();

            match gemini::chat(gemini_msgs, &system_prompt(&context), &api_key).await {
                Ok(resp) => {
                    let actions = resp
                        .actions
                        .into_iter()
                        .map(|a| CortanaAction {
                            name: a.name,
                            args: a.args,
                        })
                        .collect();
                    return Ok(CortanaResponse {
                        text: resp.text,
                        actions,
                    });
                }
                Err(err) => {
                    eprintln!("Gemini falló, usando fallback Ollama: {err}");
                }
            }
        }
    }

    // Fallback: Ollama local con bloques [ACTION:...]
    let mut full_messages = Vec::with_capacity(messages.len() + 1);
    full_messages.push(ollama::ChatMessage {
        role: "system".to_string(),
        content: fallback_system_prompt(&context),
    });
    for msg in messages {
        full_messages.push(ollama::ChatMessage {
            role: msg.role,
            content: msg.content,
        });
    }

    let raw = ollama::chat(full_messages)
        .await
        .map_err(|e| e.to_string())?;

    // El frontend sigue sabiendo procesar bloques [ACTION:...] cuando actions está vacío.
    Ok(CortanaResponse {
        text: raw,
        actions: Vec::new(),
    })
}
