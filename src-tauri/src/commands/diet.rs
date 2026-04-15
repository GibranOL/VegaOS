use serde::{Deserialize, Serialize};
use crate::utils::ollama;

#[derive(Debug, Serialize, Deserialize)]
pub struct Ingredient {
    pub name: String,
    pub quantity: f64,
    pub unit: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Dish {
    pub name: String,
    pub ingredients: Vec<Ingredient>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Meal {
    pub meal_type: String, // "Al despertar|Desayuno|Colación|Comida|Cena"
    pub time_suggestion: String, // "07:00"
    pub dishes: Vec<Dish>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct DietPlan {
    pub meals: Vec<Meal>,
}

#[tauri::command]
pub async fn parse_diet_pdf(raw_text: String) -> Result<DietPlan, String> {
    let prompt = format!(
        "Eres un extractor de datos nutricionales. Analiza el siguiente texto de un PDF \
        de plan alimenticio y responde ÚNICAMENTE con un objeto JSON válido. \
        Sin texto adicional. Sin markdown. Solo el JSON. \
        \
        Formato requerido: \
        {{ \
          \"meals\": [ \
            {{ \
              \"type\": \"Al despertar|Desayuno|Colación|Comida|Cena\", \
              \"time_suggestion\": \"07:00\", \
              \"dishes\": [ \
                {{ \
                  \"name\": \"nombre del platillo o preparación\", \
                  \"ingredients\": [ \
                    {{ \"name\": \"ingrediente\", \"quantity\": 100, \"unit\": \"g\" }} \
                  ] \
                }} \
              ] \
            }} \
          ] \
        }} \
        \
        Texto del PDF: \
        {}",
        raw_text
    );

    let messages = vec![
        ollama::ChatMessage {
            role: "system".to_string(),
            content: "Eres un extractor de datos nutricionales experto.".to_string(),
        },
        ollama::ChatMessage {
            role: "user".to_string(),
            content: prompt,
        },
    ];

    match ollama::chat(messages).await {
        Ok(json_str) => {
            // Clean markdown if present
            let cleaned = json_str.trim()
                .trim_start_matches("```json")
                .trim_end_matches("```")
                .trim();
            
            serde_json::from_str::<DietPlan>(cleaned).map_err(|e| format!("Error parsing JSON: {}", e))
        }
        Err(e) => Err(format!("Error calling Ollama: {}", e)),
    }
}
