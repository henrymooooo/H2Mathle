// No console window behind the app in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{webview::NewWindowResponse, WebviewUrl, WebviewWindowBuilder};

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("H2 Mathle")
                .inner_size(1280.0, 840.0)
                .min_inner_size(400.0, 560.0)
                // The page draws its own window buttons (setupTitlebar in app.js).
                .decorations(false)
                // Let the page handle drag and drop itself.
                .disable_drag_drop_handler()
                // Outside links (Gemini, Buy me a coffee) open in the default browser.
                .on_new_window(|url, _features| {
                    if matches!(url.scheme(), "https" | "http" | "mailto") {
                        let _ = tauri_plugin_opener::open_url(url.as_str(), None::<&str>);
                    }
                    NewWindowResponse::Deny
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running H2 Mathle");
}
