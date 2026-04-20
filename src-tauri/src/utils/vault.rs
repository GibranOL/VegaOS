use std::path::PathBuf;
use std::fs;
use std::io::Write;

pub struct Vault {
    pub root: PathBuf,  // ~/BovedaCortana/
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

    pub fn append_session(&self, project: &str, date: &str, notes: &str, tags: &[String]) -> anyhow::Result<()> {
        let path = self.project_path(project);
        let tag_line = tags.iter().map(|t| format!("#{}", t)).collect::<Vec<_>>().join(" ");
        let entry = format!("\n### {}\n{}\n{}\n", date, notes, tag_line);
        let mut file = fs::OpenOptions::new().append(true).create(true).open(&path)?;
        file.write_all(entry.as_bytes())?;
        Ok(())
    }
}
