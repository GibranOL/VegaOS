use crate::utils::vault::Vault;

#[tauri::command]
pub async fn read_cortana_memory() -> String {
    Vault::new().read_memory()
}

#[tauri::command]
pub async fn write_health_log(
    date: String,
    energy: i32,
    stress: i32,
    note: Option<String>,
    note_type: String,
) -> Result<(), String> {
    Vault::new()
        .append_health_log(&date, energy, stress, note.as_deref(), &note_type)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn write_gym_log(
    date: String,
    session_name: String,
    notes: String,
) -> Result<(), String> {
    Vault::new()
        .append_gym_log(&date, &session_name, &notes)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn write_diet_event(
    date: String,
    template: String,
    action: String,
) -> Result<(), String> {
    Vault::new()
        .append_diet_event(&date, &template, &action)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn sync_memory_snapshot(content: String) -> Result<(), String> {
    Vault::new()
        .write_memory(&content)
        .map_err(|e| e.to_string())
}
