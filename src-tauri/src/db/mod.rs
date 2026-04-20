use std::fs;
use tauri::{AppHandle, Manager};
use std::path::PathBuf;

pub fn init(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let app_dir = app.path().app_data_dir()?;
    if !app_dir.exists() {
        fs::create_dir_all(&app_dir)?;
    }

    // Vault initialization
    let home_dir = dirs::home_dir().ok_or("Could not find home directory")?;
    let vault_dir = home_dir.join("Documents/Boveda-Obsidian/bovedaCortana");
    let subdirs = ["Projects", "Diet", "Journal"];
    
    for subdir in subdirs {
        let path = vault_dir.join(subdir);
        if !path.exists() {
            fs::create_dir_all(&path)?;
        }
    }

    Ok(())
}

pub fn get_db_path(app: &AppHandle) -> PathBuf {
    app.path().app_data_dir().unwrap().join("cortana.db")
}
