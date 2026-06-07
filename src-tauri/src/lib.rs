mod diagnostics;
mod error;
mod logging;
mod platform;
mod security;
mod storage;

use tauri::{
    Emitter, Manager,
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
};
use tauri_plugin_autostart::MacosLauncher;

struct TrayItems {
    show: tauri::menu::MenuItem<tauri::Wry>,
    new_chat: tauri::menu::MenuItem<tauri::Wry>,
    current: tauri::menu::MenuItem<tauri::Wry>,
    pause: tauri::menu::MenuItem<tauri::Wry>,
    settings: tauri::menu::MenuItem<tauri::Wry>,
    autostart: tauri::menu::MenuItem<tauri::Wry>,
    update: tauri::menu::MenuItem<tauri::Wry>,
    quit: tauri::menu::MenuItem<tauri::Wry>,
}

fn show_main(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[tauri::command]
fn quit_app(app: tauri::AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn set_tray_language(language: String, tray: tauri::State<'_, TrayItems>) -> Result<(), String> {
    let zh = language == "zh-CN";
    let labels = if zh {
        [
            "展开 AgentHalo",
            "新建对话",
            "当前智能体：所选配置",
            "暂停当前任务",
            "设置",
            "切换开机启动",
            "检查更新",
            "退出 AgentHalo",
        ]
    } else {
        [
            "Expand AgentHalo",
            "New Conversation",
            "Current Agent: selected profile",
            "Pause Current Task",
            "Settings",
            "Toggle Launch at Startup",
            "Check for Updates",
            "Quit AgentHalo",
        ]
    };
    for (item, label) in [
        &tray.show,
        &tray.new_chat,
        &tray.current,
        &tray.pause,
        &tray.settings,
        &tray.autostart,
        &tray.update,
        &tray.quit,
    ]
    .into_iter()
    .zip(labels)
    {
        item.set_text(label).map_err(|error| error.to_string())?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let shortcut_plugin = tauri_plugin_global_shortcut::Builder::new()
        .with_shortcut("CommandOrControl+Shift+H")
        .expect("valid default shortcut")
        .with_handler(|app, _shortcut, event| {
            if event.state == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                show_main(app);
                let _ = app.emit("shortcut:toggle", ());
            }
        })
        .build();
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(shortcut_plugin)
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            None,
        ))
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let show = MenuItem::with_id(app, "show", "Expand AgentHalo", true, None::<&str>)?;
            let new_chat =
                MenuItem::with_id(app, "new_chat", "New Conversation", true, None::<&str>)?;
            let current = MenuItem::with_id(
                app,
                "current",
                "Current Agent: selected profile",
                false,
                None::<&str>,
            )?;
            let pause = MenuItem::with_id(app, "pause", "Pause Current Task", true, None::<&str>)?;
            let settings = MenuItem::with_id(app, "settings", "Settings", true, None::<&str>)?;
            let autostart = MenuItem::with_id(
                app,
                "autostart",
                "Toggle Launch at Startup",
                true,
                None::<&str>,
            )?;
            let update = MenuItem::with_id(app, "update", "Check for Updates", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(
                app,
                &[
                    &show, &new_chat, &current, &pause, &settings, &autostart, &update, &quit,
                ],
            )?;
            app.manage(TrayItems {
                show: show.clone(),
                new_chat: new_chat.clone(),
                current: current.clone(),
                pause: pause.clone(),
                settings: settings.clone(),
                autostart: autostart.clone(),
                update: update.clone(),
                quit: quit.clone(),
            });
            TrayIconBuilder::new()
                .tooltip("AgentHalo")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => show_main(app),
                    "new_chat" => {
                        show_main(app);
                        let _ = app.emit("tray:new-chat", ());
                    }
                    "pause" => {
                        let _ = app.emit("tray:pause", ());
                    }
                    "settings" => {
                        show_main(app);
                        let _ = app.emit("tray:settings", ());
                    }
                    "autostart" => {
                        let _ = app.emit("tray:autostart", ());
                    }
                    "update" => {
                        let _ = app.emit("tray:check-update", ());
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .build(app)?;
            let _ = platform::positioning::position_top_window(app.handle().clone(), true);
            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .invoke_handler(tauri::generate_handler![
            storage::config::load_settings,
            storage::config::save_settings,
            storage::config::export_configuration,
            storage::config::import_configuration,
            storage::database::save_session,
            storage::database::list_sessions,
            storage::database::load_session,
            storage::database::clear_history,
            security::secrets::set_secret,
            security::secrets::get_secret,
            security::path::validate_cli_definition,
            security::path::validate_relative_path,
            platform::positioning::position_top_window,
            diagnostics::get_diagnostics,
            diagnostics::export_diagnostics,
            logging::append_log,
            quit_app,
            set_tray_language,
        ])
        .run(tauri::generate_context!())
        .expect("error while running AgentHalo");
}
