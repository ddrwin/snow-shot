use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::ShortcutState;

#[tauri::command]
fn get_app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[tauri::command]
fn capture_screen() -> Result<String, String> {
    do_capture()
}

fn do_capture() -> Result<String, String> {
    let screens = screenshots::Screen::all().map_err(|e| format!("Failed to get screens: {}", e))?;
    if screens.is_empty() {
        return Err("No screens found".into());
    }
    let screen = &screens[0];
    let image_data = screen
        .capture()
        .map_err(|e| format!("Failed to capture screen: {}", e))?;
    let png_bytes = image_data
        .to_png()
        .map_err(|e| format!("Failed to encode PNG: {}", e))?;
    let b64 = base64::Engine::encode(
        &base64::engine::general_purpose::STANDARD,
        &png_bytes,
    );
    Ok(b64)
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcut("Alt+Z")
                .expect("register Alt+Z shortcut")
                .with_handler(|app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        match do_capture() {
                            Ok(b64) => {
                                if let Some(window) = app.get_webview_window("main") {
                                    let _ = window.show();
                                    let _ = window.set_focus();
                                    let _ = window.emit("screenshot-captured", b64);
                                }
                            }
                            Err(e) => eprintln!("Screenshot failed: {}", e),
                        }
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![get_app_version, capture_screen])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
