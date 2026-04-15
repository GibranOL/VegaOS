use serde::{Deserialize, Serialize};
use crate::utils::vault::Vault;
use std::process::Command;
use std::path::Path;

#[derive(Debug, Serialize, Deserialize)]
pub struct Project {
    pub id: Option<i32>,
    pub name: String,
    pub status: String, // 'active'|'paused'|'archived'
    pub progress: i32,
    pub repo_url: Option<String>,
    pub repo_local_path: Option<String>,
    pub md_file_name: Option<String>,
    pub started_at: Option<String>,
    pub archived_at: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ProjectFeature {
    pub id: Option<i32>,
    pub project_id: i32,
    pub title: String,
    pub status: String, // 'pending'|'in_progress'|'done'
    pub start_date: Option<String>,
    pub end_date: Option<String>,
    pub position: i32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ProjectSession {
    pub id: Option<i32>,
    pub project_id: i32,
    pub notes: String,
    pub tags: Vec<String>,
    pub logged_at: String,
}

#[tauri::command]
pub async fn get_git_log(repo_path: String) -> Result<Vec<String>, String> {
    let path = Path::new(&repo_path);
    if !path.exists() {
        return Err("Ruta del repositorio no encontrada".to_string());
    }

    let output = Command::new("git")
        .args(["-C", &repo_path, "log", "--oneline", "-20"])
        .output()
        .map_err(|e| format!("Error ejecutando git log: {}", e))?;

    if !output.status.success() {
        return Err("Error al obtener log de git. ¿Es un repositorio?".to_string());
    }

    let log_str = String::from_utf8_lossy(&output.stdout);
    let logs = log_str.lines().map(|s| s.to_string()).collect();
    Ok(logs)
}

#[tauri::command]
pub async fn write_project_log(project_name: String, notes: String, tags: Vec<String>) -> Result<(), String> {
    let vault = Vault::new();
    let now = chrono::Local::now().format("%Y-%m-%d %H:%M").to_string();
    
    vault.append_session(&project_name, &now, &notes, &tags)
        .map_err(|e| format!("Error al escribir en la bóveda: {}", e))
}
