use std::path::PathBuf;
use std::fs;
use std::io::Write;

pub struct Vault {
    pub root: PathBuf,
}

impl Vault {
    pub fn new() -> Self {
        let home_dir = dirs::home_dir().expect("Could not find home directory");
        Self {
            root: home_dir.join("Documents/Boveda-Obsidian/bovedaCortana"),
        }
    }

    pub fn project_path(&self, name: &str) -> PathBuf {
        self.root.join("Projects").join(format!("{}.md", name))
    }

    pub fn journal_path(&self, date: &str) -> PathBuf {
        self.root.join("Journal").join(format!("{}.md", date))
    }

    pub fn memory_path(&self) -> PathBuf {
        self.root.join("Memoria.md")
    }

    pub fn diet_log_path(&self) -> PathBuf {
        self.root.join("Diet").join("historial.md")
    }

    pub fn append_session(&self, project: &str, date: &str, notes: &str, tags: &[String]) -> anyhow::Result<()> {
        let path = self.project_path(project);
        let tag_line = tags.iter().map(|t| format!("#{}", t)).collect::<Vec<_>>().join(" ");
        let entry = format!("\n### {}\n{}\n{}\n", date, notes, tag_line);
        let mut file = fs::OpenOptions::new().append(true).create(true).open(&path)?;
        file.write_all(entry.as_bytes())?;
        Ok(())
    }

    pub fn read_memory(&self) -> String {
        fs::read_to_string(self.memory_path()).unwrap_or_default()
    }

    pub fn write_memory(&self, content: &str) -> anyhow::Result<()> {
        fs::write(self.memory_path(), content)?;
        Ok(())
    }

    pub fn append_health_log(&self, date: &str, energy: i32, stress: i32, note: Option<&str>, note_type: &str) -> anyhow::Result<()> {
        let path = self.journal_path(date);
        let prefix = if note_type == "idea" { "Idea" } else { "Reflexion" };
        let note_line = note.map(|n| format!("\n  {}: {}", prefix, n)).unwrap_or_default();
        let entry = format!("\n## Salud — {}\n- Energia: {}/10 | Estres: {}/10{}\n", date, energy, stress, note_line);
        let mut file = fs::OpenOptions::new().append(true).create(true).open(&path)?;
        file.write_all(entry.as_bytes())?;
        Ok(())
    }

    pub fn append_gym_log(&self, date: &str, session_name: &str, notes: &str) -> anyhow::Result<()> {
        let path = self.journal_path(date);
        let notes_line = if notes.is_empty() { String::new() } else { format!("\n  Notas: {}", notes) };
        let entry = format!("\n## Gym — {}\n- Sesion: **{}**{}\n", date, session_name, notes_line);
        let mut file = fs::OpenOptions::new().append(true).create(true).open(&path)?;
        file.write_all(entry.as_bytes())?;
        Ok(())
    }

    pub fn append_diet_event(&self, date: &str, template: &str, action: &str) -> anyhow::Result<()> {
        let path = self.diet_log_path();
        if !path.exists() {
            let header = "# Historial de Dieta\n\n| Fecha | Plantilla | Accion |\n|---|---|---|\n";
            fs::write(&path, header)?;
        }
        let entry = format!("| {} | {} | {} |\n", date, template, action);
        let mut file = fs::OpenOptions::new().append(true).open(&path)?;
        file.write_all(entry.as_bytes())?;
        Ok(())
    }
}
