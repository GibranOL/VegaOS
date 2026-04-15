use std::process::Command;

pub fn speak(text: &str) {
    Command::new("say")
        .args(["-v", "Paulina", text])
        .spawn()
        .ok(); // Fire and forget
}
