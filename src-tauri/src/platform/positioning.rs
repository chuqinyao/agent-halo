use serde::Serialize;
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize};

use crate::error::AppError;

#[derive(Debug, Clone, Copy, Serialize, PartialEq)]
pub struct Rect {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

pub fn centered_top(monitor: Rect, window_width: u32, top_inset: i32) -> PhysicalPosition<i32> {
    PhysicalPosition::new(
        monitor.x + ((monitor.width.saturating_sub(window_width)) / 2) as i32,
        monitor.y + top_inset.max(0),
    )
}

#[tauri::command]
pub fn position_top_window(app: AppHandle, expanded: bool) -> Result<(), AppError> {
    let window = app
        .get_webview_window("main")
        .ok_or_else(|| AppError::Window("main window not found".into()))?;
    let monitor = window
        .current_monitor()
        .map_err(|error| AppError::Window(error.to_string()))?
        .or_else(|| window.primary_monitor().ok().flatten())
        .ok_or_else(|| AppError::Window("no active monitor found".into()))?;
    let size = if expanded {
        PhysicalSize::new(680, 760)
    } else {
        PhysicalSize::new(370, 54)
    };
    let origin = monitor.position();
    let monitor_size = monitor.size();
    let rect = Rect {
        x: origin.x,
        y: origin.y,
        width: monitor_size.width,
        height: monitor_size.height,
    };
    window
        .set_size(size)
        .map_err(|error| AppError::Window(error.to_string()))?;
    window
        .set_position(centered_top(rect, size.width, 5))
        .map_err(|error| AppError::Window(error.to_string()))?;
    if expanded {
        window
            .set_focus()
            .map_err(|error| AppError::Window(error.to_string()))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn centers_window_on_offset_monitor() {
        assert_eq!(
            centered_top(
                Rect {
                    x: 1920,
                    y: -100,
                    width: 2560,
                    height: 1440
                },
                680,
                10
            ),
            PhysicalPosition::new(2860, -90)
        );
    }
}
