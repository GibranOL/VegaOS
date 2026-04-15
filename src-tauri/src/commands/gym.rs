use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Exercise {
    pub id: i32,
    pub session_id: i32,
    pub name: String,
    pub sets: Option<i32>,
    pub reps: Option<String>,
    pub position: i32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GymSession {
    pub id: i32,
    pub plan_id: i32,
    pub day_of_week: i32,
    pub session_name: String,
    pub session_type: String,
    pub start_time: Option<String>,
    pub end_time: Option<String>,
    pub is_optional: bool,
    pub cardio_note: Option<String>,
    pub exercises: Vec<Exercise>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GymPlan {
    pub id: i32,
    pub name: String,
    pub is_active: bool,
    pub notes: Option<String>,
    pub sessions: Vec<GymSession>,
}

// Store will fetch details via SQL plugin, but we can add specific commands if needed.
// For now, let's keep it minimal as spec uses mostly direct SQL.
