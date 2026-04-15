use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct MoodLog {
    pub id: Option<i32>,
    pub energy: i32,
    pub stress: i32,
    pub note: Option<String>,
    pub note_type: String, // 'reflection'|'idea'
    pub logged_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SleepLog {
    pub id: Option<i32>,
    pub bedtime: String,
    pub wake_time: String,
    pub duration_h: f64,
    pub logged_date: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Medication {
    pub id: Option<i32>,
    pub name: String,
    pub schedule: String,
    pub frequency: String,
    pub end_date: Option<String>,
    pub is_active: bool,
    pub use_voice: bool,
    pub notes: Option<String>,
}

// Commands will be implemented by store using Database.load('sqlite:cortana.db')
// but we need specific Rust logic for voice and alerts:

#[tauri::command]
pub async fn notify_medication(text: String) -> Result<(), String> {
    crate::utils::voice::speak(&text);
    Ok(())
}
