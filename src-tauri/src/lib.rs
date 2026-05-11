// CortanaOS — Tauri application entry point
// Phase 1: minimal setup. Commands added per phase.

pub mod commands;
pub mod db;
pub mod utils;

use tauri::Manager;
use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "v1.1 schema",
            sql: include_str!("db/schema.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "extended project fields",
            sql: "ALTER TABLE projects ADD COLUMN description TEXT;\
                  ALTER TABLE projects ADD COLUMN deadline DATE;\
                  ALTER TABLE projects ADD COLUMN tech_stack TEXT;\
                  ALTER TABLE projects ADD COLUMN project_type TEXT NOT NULL DEFAULT 'web';\
                  ALTER TABLE projects ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium';\
                  ALTER TABLE project_features ADD COLUMN description TEXT;\
                  ALTER TABLE project_features ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium';",
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default()
            .add_migrations("sqlite:cortana.db", migrations)
            .build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            // Run custom initialization (folders, vault)
            db::init(app.handle())?;

            // Show window after setup
            let window = app.get_webview_window("main").unwrap();
            window.show().unwrap();
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::diet::parse_diet_pdf,
            commands::projects::get_git_log,
            commands::projects::write_project_log,
            commands::health::notify_medication,
            commands::cortana::chat_with_cortana,
            commands::memory::read_cortana_memory,
            commands::memory::write_health_log,
            commands::memory::write_gym_log,
            commands::memory::write_diet_event,
            commands::memory::sync_memory_snapshot
        ])
        .run(tauri::generate_context!())
        .expect("Error al iniciar CortanaOS");
}
