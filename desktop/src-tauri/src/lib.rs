use std::path::PathBuf;
use std::sync::Mutex;

use tauri::{Manager, RunEvent};
use tauri_plugin_shell::{process::CommandChild, ShellExt};

const SIDECAR_PORT: u16 = 18765;

struct SidecarHandle(Mutex<Option<CommandChild>>);

fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn resolve_config_path(app: &tauri::App) -> Result<PathBuf, String> {
    if let Ok(resource) = app.path().resource_dir() {
        let bundled = resource.join("config").join("example.yaml");
        if bundled.exists() {
            return Ok(bundled);
        }
    }
    let dev = repo_root().join("config").join("example.yaml");
    if dev.exists() {
        return Ok(dev);
    }
    Err("config/example.yaml not found (dev or bundled resources)".into())
}

fn spawn_sidecar(app: &tauri::App) -> Result<(), String> {
    let config_path = resolve_config_path(app)?;
    let config_arg = config_path.to_string_lossy().into_owned();
    let addr = format!("127.0.0.1:{SIDECAR_PORT}");

    let sidecar = app
        .shell()
        .sidecar("scroll-mama")
        .map_err(|e| format!("sidecar scroll-mama: {e}"))?;

    let (_rx, child) = sidecar
        .args(["serve", "--config", &config_arg, "--addr", &addr])
        .spawn()
        .map_err(|e| format!("failed to start scroll-mama serve: {e}"))?;

    app.manage(SidecarHandle(Mutex::new(Some(child))));
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            spawn_sidecar(app)?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("failed to build scroll-mama desktop");

    app.run(|app_handle, event| {
        if matches!(event, RunEvent::Exit) {
            if let Some(state) = app_handle.try_state::<SidecarHandle>() {
                if let Ok(mut guard) = state.0.lock() {
                    if let Some(child) = guard.take() {
                        let _ = child.kill();
                    }
                }
            }
        }
    });
}
