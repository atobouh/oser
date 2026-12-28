mod platform;
mod runner;
mod store;

use serde_json::{json, Value};
use std::path::PathBuf;
use std::time::Duration;
use store::Store;
use tauri::path::BaseDirectory;
use tauri::window::Color;
use tauri::{AppHandle, Manager, State, Theme, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;

fn text(error: impl ToString) -> String {
    error.to_string()
}

#[tauri::command]
fn load(store: State<Store>) -> Value {
    store.load()
}

#[tauri::command]
fn save_progress(store: State<Store>, data: Value) -> Result<(), String> {
    store.save_progress(&data).map_err(text)
}

#[tauri::command]
fn read_code(store: State<Store>, id: String, language: String) -> Result<Option<String>, String> {
    store.read_code(&id, &language).map_err(text)
}

#[tauri::command]
fn save_code(store: State<Store>, id: String, language: String, code: String) -> Result<(), String> {
    store.save_code(&id, &language, &code).map_err(text)
}

#[tauri::command]
fn show_code(app: AppHandle, store: State<Store>, id: String, language: String) -> Result<(), String> {
    let file = store.code_path(&id, &language).map_err(text)?;
    app.opener().reveal_item_in_dir(file).map_err(text)
}

#[tauri::command]
fn open_link(app: AppHandle, url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err("Only web links open from here".into());
    }
    app.opener().open_url(url, None::<&str>).map_err(text)
}

// Compiling and running take seconds, so they happen away from the window's thread.
#[tauri::command]
async fn run_code(source: String, language: String, cases: Vec<runner::Case>) -> Result<runner::Run, String> {
    tauri::async_runtime::spawn_blocking(move || runner::run(&source, &language, &cases).map_err(text))
        .await
        .map_err(text)?
}

#[tauri::command]
async fn trace(app: AppHandle, source: String, language: String, args: Vec<String>, stdin: String, files: runner::Files) -> Result<Value, String> {
    let tracer = app.path().resolve("tracer/tracer.py", BaseDirectory::Resource).map_err(text)?;
    tauri::async_runtime::spawn_blocking(move || match runner::trace(&tracer, &source, &language, &args, &stdin, &files) {
        Ok(trace) => json!({ "trace": trace }),
        Err(error) => json!({ "error": error }),
    })
    .await
    .map_err(text)
}

fn chosen(name: &str) -> Option<Theme> {
    match name {
        "light" => Some(Theme::Light),
        "dark" => Some(Theme::Dark),
        _ => None,
    }
}

/// The window's colour behind the page, so opening never flashes.
fn paint(window: &WebviewWindow) {
    let dark = matches!(window.theme(), Ok(Theme::Dark));
    let colour = if dark { Color(0x1f, 0x1c, 0x19, 0xff) } else { Color(0xf1, 0xed, 0xe5, 0xff) };
    let _ = window.set_background_color(Some(colour));
}

#[tauri::command]
fn set_theme(window: WebviewWindow, theme: String) -> Result<(), String> {
    window.set_theme(chosen(&theme)).map_err(text)?;
    paint(&window);
    Ok(())
}

/// Called once the first screen is drawn.
#[tauri::command]
fn ready(window: WebviewWindow) -> Result<(), String> {
    window.show().map_err(text)
}

// The same folder the earlier version used, so progress carries over.
// OSER_DATA lets tests use a throwaway one.
fn data_folder(app: &AppHandle) -> tauri::Result<PathBuf> {
    match std::env::var_os("OSER_DATA") {
        Some(folder) => Ok(folder.into()),
        None => Ok(app.path().config_dir()?.join("OSER")),
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::Builder::new().open_js_links_on_click(false).build())
        .invoke_handler(tauri::generate_handler![load, save_progress, read_code, save_code, show_code, open_link, run_code, trace, set_theme, ready])
        .setup(|app| {
            let store = Store(data_folder(app.handle())?);
            let theme = chosen(store.load()["theme"].as_str().unwrap_or("system"));
            app.manage(store);
            let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("OSER")
                .inner_size(1360.0, 860.0)
                .min_inner_size(960.0, 620.0)
                .theme(theme)
                .visible(false)
                // The app window never leaves its own page.
                .on_navigation(|url| url.scheme() == "tauri" || url.host_str() == Some("tauri.localhost"));
            #[cfg(target_os = "macos")]
            let window = window.title_bar_style(tauri::TitleBarStyle::Overlay).hidden_title(true);
            let window = window.build()?;
            paint(&window);
            // If the page never reports in, show the window anyway.
            std::thread::spawn(move || {
                std::thread::sleep(Duration::from_secs(3));
                let _ = window.show();
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("OSER could not start");
}
